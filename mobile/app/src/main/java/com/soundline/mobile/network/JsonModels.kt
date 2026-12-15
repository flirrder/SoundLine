package com.soundline.mobile.network

import com.soundline.mobile.core.Comment
import com.soundline.mobile.core.CommentCollection
import com.soundline.mobile.core.FeedCollection
import com.soundline.mobile.core.MixSection
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.Track
import com.soundline.mobile.core.Transcoding
import com.soundline.mobile.core.User
import com.soundline.mobile.core.upgradeArtworkUrl
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.longOrNull
import kotlin.math.max

object JsonModels {
    private fun JsonObject.str(key: String): String {
        val el = this[key] ?: return ""
        return (el as? JsonPrimitive)?.takeIf { it.isString }?.content ?: ""
    }

    private fun JsonObject.long(key: String, fallback: Long = 0L): Long {
        val el = this[key] as? JsonPrimitive ?: return fallback
        return el.longOrNull ?: el.doubleOrNull?.toLong() ?: fallback
    }

    private fun JsonObject.bool(key: String, fallback: Boolean = false): Boolean {
        val el = this[key] as? JsonPrimitive ?: return fallback
        return el.booleanOrNull ?: fallback
    }

    private fun JsonObject.obj(key: String): JsonObject? = this[key] as? JsonObject
    private fun JsonObject.arr(key: String): JsonArray? = this[key] as? JsonArray

    fun parseUser(j: JsonObject): User {
        val username = j.str("username").ifEmpty { j.str("full_name") }
        val banner = j.obj("visuals")?.arr("visuals")?.firstOrNull()?.let {
            (it as? JsonObject)?.str("visual_url")
        }.orEmpty()
        return User(
            id = j.long("id"),
            username = username,
            permalinkUrl = j.str("permalink_url"),
            avatarUrl = upgradeArtworkUrl(j.str("avatar_url"), "t500x500"),
            bannerUrl = banner,
            city = j.str("city"),
            country = j.str("country_code"),
            description = j.str("description"),
            followersCount = j.long("followers_count"),
            followingsCount = j.long("followings_count"),
            trackCount = j.long("track_count"),
            playlistCount = j.long("playlist_count"),
            likesCount = j.long("likes_count"),
            verified = j.bool("verified")
        )
    }

    fun parseTrack(j: JsonObject): Track {
        val userObj = j.obj("user")
        val artistId = userObj?.long("id") ?: 0L
        val artistName = userObj?.str("username").orEmpty()
        val artistAvatar = upgradeArtworkUrl(userObj?.str("avatar_url").orEmpty(), "t300x300")
        val rawArt = j.str("artwork_url").ifEmpty { artistAvatar }
        val artworkUrl = upgradeArtworkUrl(rawArt)

        val transcodings = mutableListOf<Transcoding>()
        j.obj("media")?.arr("transcodings")?.forEach { item ->
            val obj = item as? JsonObject ?: return@forEach
            val url = obj.str("url")
            if (url.isNotEmpty()) {
                val fmt = obj.obj("format")
                transcodings.add(
                    Transcoding(
                        url = url,
                        protocol = fmt?.str("protocol").orEmpty(),
                        mimeType = fmt?.str("mime_type").orEmpty(),
                        preset = obj.str("preset"),
                        quality = obj.str("quality"),
                        snipped = obj.bool("snipped")
                    )
                )
            }
        }

        val duration = j.long("duration")
        val policy = j.str("policy")
        val isSnipped = policy == "SNIP" || (transcodings.isNotEmpty() && transcodings.all { it.snipped })

        return Track(
            id = j.long("id"),
            urn = j.str("urn"),
            title = j.str("title"),
            artistName = artistName,
            artistId = artistId,
            artistAvatarUrl = artistAvatar,
            genre = j.str("genre"),
            description = j.str("description"),
            tagList = j.str("tag_list"),
            artworkUrl = artworkUrl,
            waveformUrl = j.str("waveform_url"),
            permalinkUrl = j.str("permalink_url"),
            durationMs = duration,
            fullDurationMs = j.long("full_duration", duration),
            playbackCount = j.long("playback_count"),
            likesCount = j.long("likes_count"),
            repostsCount = j.long("reposts_count"),
            commentCount = j.long("comment_count"),
            createdAt = j.str("created_at"),
            policy = policy,
            trackAuthorization = j.str("track_authorization"),
            isSnipped = isSnipped,
            transcodings = transcodings
        )
    }

    fun parseComment(j: JsonObject): Comment {
        val u = j.obj("user")
        return Comment(
            id = j.long("id"),
            body = j.str("body"),
            createdAt = j.str("created_at"),
            timestampMs = j.long("timestamp", -1L),
            userId = u?.long("id") ?: 0L,
            username = u?.str("username")?.ifEmpty { u.str("full_name") }.orEmpty(),
            avatarUrl = upgradeArtworkUrl(u?.str("avatar_url").orEmpty(), "t300x300")
        )
    }

    fun parseComments(j: JsonObject): CommentCollection {
        val nextHref = j.str("next_href")
        val list = mutableListOf<Comment>()
        j.arr("collection")?.forEach { el ->
            val obj = el as? JsonObject ?: return@forEach
            val c = parseComment(obj)
            if (c.id > 0L && c.body.isNotEmpty()) list.add(c)
        }
        return CommentCollection(comments = list, nextHref = nextHref)
    }

    fun parsePlaylist(j: JsonObject): Playlist {
        val id = j.long("id")
        val urn = j.str("urn").ifEmpty { if (id > 0) id.toString() else "" }
        val title = j.str("title").ifEmpty { j.str("short_title") }
        val desc = j.str("description").ifEmpty { j.str("short_description") }
        val userObj = j.obj("user") ?: j.obj("made_for")
        val tracks = mutableListOf<Track>()
        val stubs = mutableListOf<Long>()
        j.arr("tracks")?.forEach { el ->
            val obj = el as? JsonObject ?: return@forEach
            val tr = parseTrack(obj)
            if (tr.id <= 0L) return@forEach
            if (tr.isStub) stubs.add(tr.id)
            tracks.add(tr)
        }

        val rawArt = j.str("artwork_url").ifEmpty { j.str("calculated_artwork_url") }
        val artworkUrl = when {
            rawArt.isNotEmpty() -> upgradeArtworkUrl(rawArt)
            tracks.any { it.artworkUrl.isNotEmpty() } -> tracks.first { it.artworkUrl.isNotEmpty() }.artworkUrl
            else -> upgradeArtworkUrl(userObj?.str("avatar_url").orEmpty())
        }

        val setType = j.str("set_type")
        val kind = j.str("kind")
        val isMix = setType == "system-playlist" || kind == "system-playlist" || urn.contains("system-playlists")
        val count = j.long("track_count").toInt().let { if (it == 0) tracks.size else it }

        return Playlist(
            id = id,
            urn = urn,
            title = title,
            shortTitle = j.str("short_title"),
            description = desc,
            artworkUrl = artworkUrl,
            permalinkUrl = j.str("permalink_url"),
            creatorName = userObj?.str("username").orEmpty(),
            creatorId = userObj?.long("id") ?: 0L,
            trackingFeatureName = j.str("tracking_feature_name"),
            isAlbum = j.bool("is_album"),
            isMix = isMix,
            isPublic = j.str("sharing") != "private",
            trackCount = count,
            durationMs = j.long("duration"),
            tracks = tracks,
            stubTrackIds = stubs
        )
    }

    fun parseMixedSelections(j: JsonObject): List<MixSection> {
        val out = mutableListOf<MixSection>()
        j.arr("collection")?.forEach { entryEl ->
            val entry = entryEl as? JsonObject ?: return@forEach
            val seen = HashSet<String>()
            val items = mutableListOf<Playlist>()
            entry.obj("items")?.arr("collection")?.forEach { itemEl ->
                val item = itemEl as? JsonObject ?: return@forEach
                val kind = item.str("kind")
                if (kind == "playlist" || kind == "system-playlist" || item.containsKey("tracks") || item.containsKey("track_count")) {
                    val pl = parsePlaylist(item)
                    val key = pl.urn.ifEmpty { pl.id.toString() }
                    if (pl.title.isNotEmpty() && seen.add(key)) {
                        items.add(pl)
                    }
                }
            }
            if (items.isNotEmpty()) {
                out.add(
                    MixSection(
                        urn = entry.str("urn"),
                        title = entry.str("title"),
                        subtitle = entry.str("description"),
                        items = items
                    )
                )
            }
        }
        return out
    }

    fun parseCharts(j: JsonObject): FeedCollection {
        val tracks = mutableListOf<Track>()
        j.arr("collection")?.forEach { el ->
            val obj = el as? JsonObject ?: return@forEach
            val trackObj = obj.obj("track") ?: obj
            val tr = parseTrack(trackObj)
            if (tr.id > 0 && tr.title.isNotEmpty()) tracks.add(tr)
        }
        return FeedCollection(tracks = tracks, nextHref = j.str("next_href"))
    }

    fun parseStream(j: JsonObject): FeedCollection {
        val tracks = mutableListOf<Track>()
        val playlists = mutableListOf<Playlist>()
        j.arr("collection")?.forEach { el ->
            val obj = el as? JsonObject ?: return@forEach
            val type = obj.str("type")
            val reposter = if (type.contains("repost")) obj.obj("user")?.str("username").orEmpty() else ""
            obj.obj("track")?.let { tObj ->
                var tr = parseTrack(tObj)
                if (reposter.isNotEmpty()) tr = tr.copy(repostedBy = reposter)
                if (tr.id > 0 && tr.title.isNotEmpty()) tracks.add(tr)
            }
            obj.obj("playlist")?.let { pObj ->
                val pl = parsePlaylist(pObj)
                if (pl.title.isNotEmpty()) playlists.add(pl)
            }
        }
        return FeedCollection(tracks = tracks, playlists = playlists, nextHref = j.str("next_href"))
    }

    fun parseCollection(j: JsonObject, defaultKind: String): FeedCollection {
        val tracks = mutableListOf<Track>()
        val playlists = mutableListOf<Playlist>()
        val users = mutableListOf<User>()
        j.arr("collection")?.forEach { el ->
            val raw = el as? JsonObject ?: return@forEach

            raw.obj("track")?.let { tObj ->
                val tr = parseTrack(tObj)
                if (tr.id > 0 && tr.title.isNotEmpty()) tracks.add(tr)
                return@forEach
            }
            raw.obj("playlist")?.let { pObj ->
                val pl = parsePlaylist(pObj)
                if (pl.title.isNotEmpty()) playlists.add(pl)
                return@forEach
            }
            raw.obj("system_playlist")?.let { spObj ->
                val pl = parsePlaylist(spObj).copy(isMix = true)
                if (pl.title.isNotEmpty()) playlists.add(pl)
                return@forEach
            }

            val rawKind = raw.str("kind")
            val effKind = when {
                rawKind.isNotEmpty() -> rawKind
                raw.containsKey("media") || raw.containsKey("duration") -> "track"
                raw.containsKey("tracks") || raw.containsKey("track_count") -> "playlist"
                raw.containsKey("followers_count") -> "user"
                else -> defaultKind
            }

            when (effKind) {
                "track" -> {
                    val tr = parseTrack(raw)
                    if (tr.id > 0 && tr.title.isNotEmpty()) tracks.add(tr)
                }
                "playlist", "system-playlist" -> {
                    val pl = parsePlaylist(raw)
                    if (pl.title.isNotEmpty()) playlists.add(pl)
                }
                "user" -> {
                    val uObj = if (raw.containsKey("username")) raw else (raw.obj("user") ?: raw)
                    val u = parseUser(uObj)
                    if (u.id > 0 && u.username.isNotEmpty()) users.add(u)
                }
            }
        }
        return FeedCollection(
            tracks = tracks,
            playlists = playlists,
            users = users,
            nextHref = j.str("next_href")
        )
    }

    fun parseWaveform(j: JsonObject, targetBars: Int = 120): List<Float> {
        val raw = j.arr("samples") ?: return emptyList()
        if (raw.isEmpty()) return emptyList()
        val height = max(1.0, j.long("height", 140L).toDouble())
        val floats = raw.mapNotNull { (it as? JsonPrimitive)?.doubleOrNull?.toFloat()?.div(height.toFloat())?.coerceIn(0f, 1f) }
        if (floats.isEmpty()) return emptyList()
        val bars = targetBars.coerceAtLeast(16)
        val out = MutableList(bars) { 0f }
        val step = floats.size.toDouble() / bars.toDouble()
        for (i in 0 until bars) {
            val from = (i * step).toInt().coerceIn(0, floats.lastIndex)
            val to = ((i + 1) * step).toInt().coerceIn(from + 1, floats.size)
            var peak = 0f
            for (k in from until to) {
                if (floats[k] > peak) peak = floats[k]
            }
            out[i] = peak.coerceIn(0.06f, 1f)
        }
        return out
    }
}
