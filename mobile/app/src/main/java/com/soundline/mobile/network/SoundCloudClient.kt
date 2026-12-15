package com.soundline.mobile.network

import com.soundline.mobile.core.Comment
import com.soundline.mobile.core.CommentCollection
import com.soundline.mobile.core.DiskCache
import com.soundline.mobile.core.FeedCollection
import com.soundline.mobile.core.MixSection
import com.soundline.mobile.core.OfflineTrackRecord
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.SessionData
import com.soundline.mobile.core.SessionStore
import com.soundline.mobile.core.TasteProfile
import com.soundline.mobile.core.Track
import com.soundline.mobile.core.Transcoding
import com.soundline.mobile.core.User
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.longOrNull
import kotlinx.serialization.json.put
import kotlinx.serialization.json.putJsonArray
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.File
import java.net.URLEncoder
import java.util.concurrent.ConcurrentHashMap
import kotlin.math.min

data class DiscoverData(
    val mixSections: List<MixSection> = emptyList(),
    val chartTracks: List<Track> = emptyList(),
    val fromCache: Boolean = false,
    val error: String = ""
)

data class UserDetailData(
    val user: User = User(),
    val tracks: List<Track> = emptyList(),
    val likes: List<Track> = emptyList(),
    val reposts: List<Track> = emptyList(),
    val playlists: List<Playlist> = emptyList(),
    val error: String = ""
)

data class UserLikesLookupResult(
    val user: User = User(),
    val tracks: List<Track> = emptyList(),
    val error: String = ""
)

data class ResolvedStream(
    val url: String = "",
    val protocol: String = "",
    val mimeType: String = "",
    val isSnipped: Boolean = false,
    val error: String = ""
)

data class WaveBatch(
    val tracks: List<Track> = emptyList(),
    val basis: String = "charts",
    val tasteArtists: List<String> = emptyList(),
    val tasteGenres: List<String> = emptyList(),
    val error: String = ""
)

data class TrackMixBuildResult(
    val seeds: List<Track> = emptyList(),
    val tracks: List<Track> = emptyList(),
    val resolvedQuery: String = "",
    val error: String = ""
)

data class TasteSourceConfig(
    val useLikes: Boolean = true,
    val useHistory: Boolean = true,
    val useStats: Boolean = true,
    val useMixes: Boolean = true
)

class SoundCloudClient(
    private val cache: DiskCache,
    private val sessionStore: SessionStore,
    private val bypassNetwork: RuBypassNetwork
) {
    companion object {
        private const val API_BASE = "https://api-v2.soundcloud.com"
        private const val TASTE_REFRESH_INTERVAL_SEC = 12L * 3600L
        private val JSON_MEDIA = "application/json; charset=utf-8".toMediaType()
    }

    private val json = Json { ignoreUnknownKeys = true }

    @Volatile
    var oauthToken: String = ""
        private set

    @Volatile
    var clientId: String = ""
        private set

    @Volatile
    var meUserId: Long = 0L
        private set

    @Volatile
    var tasteConfig: TasteSourceConfig = TasteSourceConfig()

    var onSessionExpired: (() -> Unit)? = null

    private val likedTrackIds = ConcurrentHashMap.newKeySet<Long>()
    private val followedArtistIds = ConcurrentHashMap.newKeySet<Long>()
    private val repostedTrackIds = ConcurrentHashMap.newKeySet<Long>()
    private val offlineTrackIds = ConcurrentHashMap.newKeySet<Long>()
    private val trackCache = ConcurrentHashMap<Long, Track>()
    private val playlistCache = ConcurrentHashMap<String, Playlist>()

    init {
        val saved = sessionStore.loadSession()
        oauthToken = saved.oauthToken
        clientId = saved.clientId
        refreshOfflineIds()
    }

    fun hasAuthToken(): Boolean = oauthToken.isNotBlank()

    fun setSession(token: String, cid: String = "") {
        oauthToken = token.trim()
        if (cid.isNotBlank()) clientId = cid.trim()
        sessionStore.saveSession(SessionData(oauthToken, clientId))
    }

    fun clearSession() {
        oauthToken = ""
        meUserId = 0L
        likedTrackIds.clear()
        followedArtistIds.clear()
        repostedTrackIds.clear()
        sessionStore.saveSession(SessionData("", clientId))
    }

    fun refreshOfflineIds() {
        offlineTrackIds.clear()
        sessionStore.loadOfflineTracks().forEach { rec ->
            if (rec.track.id > 0L) offlineTrackIds.add(rec.track.id)
        }
    }

    fun isTrackLikedLocal(id: Long): Boolean = likedTrackIds.contains(id)
    fun isArtistFollowedLocal(id: Long): Boolean = followedArtistIds.contains(id)
    fun isTrackRepostedLocal(id: Long): Boolean = repostedTrackIds.contains(id)
    fun isTrackOfflineLocal(id: Long): Boolean = offlineTrackIds.contains(id)

    fun applyLocalFlags(track: Track): Track {
        if (track.id <= 0L) return track
        return track.copy(
            liked = track.liked || likedTrackIds.contains(track.id),
            reposted = track.reposted || repostedTrackIds.contains(track.id),
            offlineCached = offlineTrackIds.contains(track.id)
        )
    }

    fun applyLocalFlags(tracks: List<Track>): List<Track> = tracks.map { applyLocalFlags(it) }

    suspend fun ensureClientId(forceRefresh: Boolean = false): Boolean = withContext(Dispatchers.IO) {
        if (!forceRefresh && clientId.isNotBlank()) return@withContext true
        fetchClientIdSync()
    }

    private fun fetchClientIdSync(): Boolean {
        val page = httpGet("https://soundcloud.com/discover") ?: return false
        val scriptRegex = Regex("""https://a-v2\.sndcdn\.com/assets/[^"'\s]+\.js""")
        val scripts = scriptRegex.findAll(page).map { it.value }.toList()
        if (scripts.isEmpty()) return false
        val cidRegex = Regex("""client_id\s*:\s*["']([a-zA-Z0-9]{20,40})["']""")
        val start = (scripts.size - 8).coerceAtLeast(0)
        for (i in scripts.size downTo (start + 1)) {
            val js = httpGet(scripts[i - 1]) ?: continue
            val match = cidRegex.find(js)
            if (match != null) {
                clientId = match.groupValues[1]
                sessionStore.saveSession(SessionData(oauthToken, clientId))
                return true
            }
        }
        return false
    }

    suspend fun fetchMe(): Result<User> = withContext(Dispatchers.IO) {
        if (!hasAuthToken()) return@withContext Result.failure(IllegalStateException("Not signed in"))
        var resp = apiGet("/me") ?: return@withContext Result.failure(IllegalStateException("Network error"))
        if (resp.first == 401 || resp.first == 403) {
            bypassNetwork.onNetworkChanged()
            if (fetchClientIdSync()) {
                resp = apiGet("/me") ?: return@withContext Result.failure(IllegalStateException("Network error"))
            }
        }
        if (resp.first == 401) {
            onSessionExpired?.invoke()
            return@withContext Result.failure(IllegalStateException("Session expired"))
        }
        if (resp.first !in 200..299) {
            return@withContext Result.failure(IllegalStateException("HTTP ${resp.first}"))
        }
        runCatching {
            val user = JsonModels.parseUser(json.parseToJsonElement(resp.second).jsonObject)
            meUserId = user.id
            refreshLikedIdsSync()
            refreshFollowedArtistIdsSync()
            refreshRepostedTrackIdsSync()
            user
        }
    }

    suspend fun fetchDiscover(forceRefresh: Boolean = false): DiscoverData = withContext(Dispatchers.IO) {
        val cacheKey = "discover:" + if (hasAuthToken()) "auth" else "anon"
        if (!forceRefresh) {
            cache.getText(cacheKey, 300_000L)?.let { cached ->
                runCatching {
                    val j = json.parseToJsonElement(cached).jsonObject
                    val mixes = j["mixed"]?.jsonObject?.let { JsonModels.parseMixedSelections(it) }.orEmpty()
                    val charts = j["charts"]?.jsonObject?.let { JsonModels.parseCharts(it).tracks }.orEmpty()
                    if (mixes.isNotEmpty() || charts.isNotEmpty()) {
                        cachePlaylists(mixes.flatMap { it.items })
                        cacheTracks(charts)
                        return@withContext DiscoverData(mixes, applyLocalFlags(charts), fromCache = true)
                    }
                }
            }
        }

        val mixResp = apiGet("/mixed-selections?limit=20&offset=0")
        val chartResp = apiGet("/charts?kind=trending&genre=soundcloud%3Agenres%3Aall-music&limit=25&offset=0")
        var sections = emptyList<MixSection>()
        var charts = emptyList<Track>()
        var err = ""

        val bundleMap = linkedMapOf<String, kotlinx.serialization.json.JsonElement>()
        if (mixResp != null && mixResp.first in 200..299) {
            runCatching {
                val obj = json.parseToJsonElement(mixResp.second).jsonObject
                sections = JsonModels.parseMixedSelections(obj)
                bundleMap["mixed"] = obj
                cachePlaylists(sections.flatMap { it.items })
            }.onFailure { err = it.message ?: "Parse error" }
        } else {
            err = if (mixResp == null) "Network error" else "HTTP ${mixResp.first}"
        }

        if (chartResp != null && chartResp.first in 200..299) {
            runCatching {
                val obj = json.parseToJsonElement(chartResp.second).jsonObject
                charts = applyLocalFlags(JsonModels.parseCharts(obj).tracks)
                bundleMap["charts"] = obj
                cacheTracks(charts)
            }
        }

        if (bundleMap.isNotEmpty()) {
            cache.putText(cacheKey, JsonObject(bundleMap).toString())
        }
        DiscoverData(sections, charts, fromCache = false, error = err)
    }

    suspend fun fetchStream(nextHref: String = "", forceRefresh: Boolean = false): Result<FeedCollection> =
        withContext(Dispatchers.IO) {
            if (!hasAuthToken()) return@withContext Result.failure(IllegalStateException("Auth required"))
            val ep = nextHref.ifEmpty { "/stream?limit=40" }
            var resp = apiGet(ep)
            if ((resp == null || resp.first !in 200..299) && nextHref.isEmpty() && meUserId > 0L) {
                resp = apiGet("/stream/users/$meUserId?limit=40")
            }
            if (resp == null || resp.first !in 200..299) {
                return@withContext Result.failure(IllegalStateException("HTTP ${resp?.first ?: 0}"))
            }
            runCatching {
                val fc = JsonModels.parseStream(json.parseToJsonElement(resp.second).jsonObject)
                val tracks = fc.tracks.toMutableList()
                val seen = tracks.map { it.id }.toHashSet()
                if (nextHref.isEmpty() && (forceRefresh || tracks.size < 25)) {
                    followedArtistIds.shuffled().take(3).forEach { aid ->
                        val ar = apiGet("/users/$aid/tracks?limit=8")
                        if (ar != null && ar.first in 200..299) {
                            runCatching {
                                val afc = JsonModels.parseCollection(json.parseToJsonElement(ar.second).jsonObject, "track")
                                afc.tracks.shuffled().forEach { t ->
                                    if (t.id > 0 && t.isPlayable && seen.add(t.id)) tracks.add(t)
                                }
                            }
                        }
                    }
                }
                val flagged = applyLocalFlags(tracks)
                cacheTracks(flagged)
                cachePlaylists(fc.playlists)
                fc.copy(tracks = flagged)
            }
        }

    suspend fun fetchLikes(nextHref: String = ""): Result<FeedCollection> = withContext(Dispatchers.IO) {
        if (!hasAuthToken()) return@withContext Result.failure(IllegalStateException("Auth required"))
        if (meUserId <= 0L) fetchMe()
        val uid = meUserId
        if (uid <= 0L) return@withContext Result.failure(IllegalStateException("Missing user"))
        val ep = nextHref.ifEmpty { "/users/$uid/track_likes?limit=50" }
        val resp = apiGet(ep) ?: return@withContext Result.failure(IllegalStateException("Network error"))
        if (resp.first !in 200..299) return@withContext Result.failure(IllegalStateException("HTTP ${resp.first}"))
        runCatching {
            val fc = JsonModels.parseCollection(json.parseToJsonElement(resp.second).jsonObject, "track")
            if (nextHref.isEmpty()) refreshLikedIdsSync()
            val flagged = fc.tracks.map {
                likedTrackIds.add(it.id)
                applyLocalFlags(it.copy(liked = true))
            }
            cacheTracks(flagged)
            fc.copy(tracks = flagged)
        }
    }

    suspend fun fetchLibraryPlaylists(): Result<List<Playlist>> = withContext(Dispatchers.IO) {
        if (!hasAuthToken()) return@withContext Result.failure(IllegalStateException("Auth required"))
        var resp = apiGet("/me/library/all?limit=50")
        if (resp == null || resp.first !in 200..299) {
            resp = apiGet("/me/playlists?limit=50")
        }
        if (resp == null || resp.first !in 200..299) {
            return@withContext Result.failure(IllegalStateException("HTTP ${resp?.first ?: 0}"))
        }
        runCatching {
            val fc = JsonModels.parseCollection(json.parseToJsonElement(resp.second).jsonObject, "playlist")
            cachePlaylists(fc.playlists)
            fc.playlists
        }
    }

    suspend fun fetchPlayHistory(): List<Track> = withContext(Dispatchers.IO) {
        val merged = mutableListOf<Track>()
        val seen = HashSet<Long>()
        for (t in sessionStore.loadLocalHistory()) {
            if (t.id > 0L && t.title.isNotEmpty() && seen.add(t.id)) merged.add(t)
        }
        if (hasAuthToken()) {
            val resp = apiGet("/me/play-history/tracks?limit=40")
            if (resp != null && resp.first in 200..299) {
                runCatching {
                    val fc = JsonModels.parseCollection(json.parseToJsonElement(resp.second).jsonObject, "track")
                    for (t in fc.tracks) {
                        if (t.id > 0L && t.title.isNotEmpty() && seen.add(t.id)) merged.add(t)
                    }
                }
            }
        }
        applyLocalFlags(merged)
    }

    suspend fun fetchRecentMixes(): List<Playlist> = withContext(Dispatchers.IO) {
        fun isStation(pl: Playlist) =
            pl.trackingFeatureName == "personalized-tracks" || pl.title.startsWith("Related tracks:")
        val merged = mutableListOf<Playlist>()
        val seen = HashSet<String>()
        for (pl in sessionStore.loadLocalMixes()) {
            if (pl.title.isEmpty() || isStation(pl)) continue
            val key = pl.urn.ifEmpty { pl.id.toString() }
            if (seen.add(key)) merged.add(pl)
        }
        if (hasAuthToken()) {
            val resp = apiGet("/me/play-history/contexts?limit=25")
            if (resp != null && resp.first in 200..299) {
                runCatching {
                    val arr = json.parseToJsonElement(resp.second).jsonObject["collection"]?.jsonArray
                    arr?.forEach { el ->
                        val entry = el.jsonObject
                        val kind = entry["kind"]?.jsonPrimitive?.content.orEmpty()
                        if (kind == "station" || kind == "user") return@forEach
                        val plObj = (entry["system_playlist"] ?: entry["playlist"]) as? JsonObject ?: return@forEach
                        var pl = JsonModels.parsePlaylist(plObj)
                        if (entry["system_playlist"] != null) pl = pl.copy(isMix = true)
                        if (pl.title.isEmpty() || isStation(pl)) return@forEach
                        if (pl.urn.isEmpty()) {
                            pl = pl.copy(urn = entry["context_urn"]?.jsonPrimitive?.content.orEmpty())
                        }
                        val key = pl.urn.ifEmpty { pl.id.toString() }
                        if (seen.add(key)) merged.add(pl)
                    }
                }
            }
        }
        cachePlaylists(merged)
        merged
    }

    suspend fun fetchPlaylistDetail(
        playlistId: Long,
        urn: String = "",
        permalinkHint: String = ""
    ): Result<Playlist> = withContext(Dispatchers.IO) {
        val isSys = urn.contains("system-playlists")
        val endpoint = when {
            isSys -> "/system-playlists/${urlEncode(urn)}"
            playlistId > 0L -> "/playlists/$playlistId?representation=full"
            urn.isNotEmpty() -> "/playlists/${urlEncode(urn)}"
            permalinkHint.isNotEmpty() -> "/resolve?url=${urlEncode(permalinkHint)}"
            else -> return@withContext Result.failure(IllegalArgumentException("Invalid playlist"))
        }
        var resp = apiGet(endpoint)
        if ((resp == null || resp.first !in 200..299) && isSys) {
            resp = apiGet("/system-playlists/$urn")
            if ((resp == null || resp.first !in 200..299) && playlistId > 0L) {
                resp = apiGet("/playlists/$playlistId?representation=full")
            }
        }
        if ((resp == null || resp.first !in 200..299) && (permalinkHint.isNotEmpty() || isSys)) {
            val hint = permalinkHint.ifEmpty {
                val suffix = urn.removePrefix("soundcloud:system-playlists:")
                "https://soundcloud.com/discover/sets/$suffix"
            }
            resp = apiGet("/resolve?url=${urlEncode(hint)}")
        }
        if (resp == null || resp.first !in 200..299) {
            val cached = getCachedPlaylist(playlistId, urn)
            if (cached != null && cached.tracks.isNotEmpty()) return@withContext Result.success(cached)
            return@withContext Result.failure(IllegalStateException("HTTP ${resp?.first ?: 0}"))
        }
        runCatching {
            var pl = JsonModels.parsePlaylist(json.parseToJsonElement(resp.second).jsonObject)
            if (pl.stubTrackIds.isNotEmpty()) {
                val hydrated = hydrateTrackIds(pl.stubTrackIds).associateBy { it.id }
                val mergedTracks = pl.tracks.mapNotNull { existing ->
                    if (existing.isStub) hydrated[existing.id] else existing
                }
                pl = pl.copy(tracks = mergedTracks, stubTrackIds = emptyList())
            }
            pl = pl.copy(tracks = applyLocalFlags(pl.tracks))
            cachePlaylist(pl)
            pl
        }
    }

    suspend fun fetchUserDetail(userId: Long): UserDetailData = withContext(Dispatchers.IO) {
        val isSelf = hasAuthToken() && meUserId > 0L && userId == meUserId
        var userResp = if (isSelf) apiGet("/me") else apiGet("/users/$userId")
        if ((userResp == null || userResp.first !in 200..299) && isSelf) {
            userResp = apiGet("/users/$userId")
        }
        if (userResp == null || userResp.first !in 200..299) {
            return@withContext UserDetailData(error = "HTTP ${userResp?.first ?: 0}")
        }
        runCatching {
            var user = JsonModels.parseUser(json.parseToJsonElement(userResp.second).jsonObject)
            user = user.copy(followed = followedArtistIds.contains(user.id))
            val tracks = fetchUserCollection("/users/$userId/tracks?limit=40", "track").tracks
            val likes = fetchUserCollection("/users/$userId/track_likes?limit=40", "track").tracks
            val reposts = fetchUserCollection("/users/$userId/reposts?limit=40", "track").tracks
            val playlists = fetchUserCollection("/users/$userId/playlists_without_albums?limit=30", "playlist").playlists
            UserDetailData(
                user = user,
                tracks = applyLocalFlags(tracks),
                likes = applyLocalFlags(likes),
                reposts = applyLocalFlags(reposts),
                playlists = playlists
            )
        }.getOrElse {
            UserDetailData(error = it.message ?: "Error")
        }
    }

    suspend fun fetchUserLikesByQuery(target: String, maxTracks: Int = 300): UserLikesLookupResult =
        withContext(Dispatchers.IO) {
            val clean = target.trim()
            if (clean.isEmpty()) return@withContext UserLikesLookupResult(error = "Empty target")
            val resolveUrl = if (clean.startsWith("http")) clean
            else "https://soundcloud.com/${clean.trimStart('@', '/')}"
            val resResp = apiGet("/resolve?url=${urlEncode(resolveUrl)}")
                ?: return@withContext UserLikesLookupResult(error = "Network error")
            if (resResp.first !in 200..299) {
                return@withContext UserLikesLookupResult(error = "User not found (HTTP ${resResp.first})")
            }
            runCatching {
                val user = JsonModels.parseUser(json.parseToJsonElement(resResp.second).jsonObject)
                if (user.id <= 0L) return@withContext UserLikesLookupResult(error = "User not found")
                val tracks = mutableListOf<Track>()
                var nextHref = "/users/${user.id}/track_likes?limit=100"
                while (nextHref.isNotEmpty() && tracks.size < maxTracks) {
                    val r = apiGet(nextHref) ?: break
                    if (r.first !in 200..299) break
                    val fc = JsonModels.parseCollection(json.parseToJsonElement(r.second).jsonObject, "track")
                    tracks.addAll(applyLocalFlags(fc.tracks))
                    nextHref = fc.nextHref
                }
                UserLikesLookupResult(user = user, tracks = tracks.take(maxTracks))
            }.getOrElse {
                UserLikesLookupResult(error = it.message ?: "Failed")
            }
        }

    suspend fun search(query: String, category: String, nextHref: String = ""): Result<FeedCollection> =
        withContext(Dispatchers.IO) {
            val ep = if (nextHref.isNotEmpty()) nextHref else {
                val path = when (category) {
                    "playlists" -> "/search/playlists_without_albums"
                    "albums" -> "/search/albums"
                    "users" -> "/search/users"
                    else -> "/search/tracks"
                }
                "$path?q=${urlEncode(query)}&limit=30"
            }
            val resp = apiGet(ep) ?: return@withContext Result.failure(IllegalStateException("Network error"))
            if (resp.first !in 200..299) return@withContext Result.failure(IllegalStateException("HTTP ${resp.first}"))
            runCatching {
                val defaultKind = when (category) {
                    "playlists", "albums" -> "playlist"
                    "users" -> "user"
                    else -> "track"
                }
                val fc = JsonModels.parseCollection(json.parseToJsonElement(resp.second).jsonObject, defaultKind)
                val flaggedTracks = applyLocalFlags(fc.tracks)
                cacheTracks(flaggedTracks)
                cachePlaylists(fc.playlists)
                fc.copy(tracks = flaggedTracks)
            }
        }

    suspend fun fetchRelatedTracks(trackId: Long): List<Track> = withContext(Dispatchers.IO) {
        if (trackId <= 0L) return@withContext emptyList()
        val resp = apiGet("/tracks/$trackId/related?limit=30") ?: return@withContext emptyList()
        if (resp.first !in 200..299) return@withContext emptyList()
        runCatching {
            val fc = JsonModels.parseCollection(json.parseToJsonElement(resp.second).jsonObject, "track")
            val flagged = applyLocalFlags(fc.tracks.filter { it.isPlayable })
            cacheTracks(flagged)
            flagged
        }.getOrElse { emptyList() }
    }

    suspend fun fetchTrackComments(trackId: Long, nextHref: String = ""): Result<CommentCollection> =
        withContext(Dispatchers.IO) {
            val ep = nextHref.ifEmpty { "/tracks/$trackId/comments?threaded=0&limit=40" }
            val resp = apiGet(ep) ?: return@withContext Result.failure(IllegalStateException("Network error"))
            if (resp.first !in 200..299) return@withContext Result.failure(IllegalStateException("HTTP ${resp.first}"))
            runCatching {
                JsonModels.parseComments(json.parseToJsonElement(resp.second).jsonObject)
            }
        }

    suspend fun postTrackComment(trackId: Long, body: String, timestampMs: Long): Result<Comment> =
        withContext(Dispatchers.IO) {
            if (!hasAuthToken()) return@withContext Result.failure(IllegalStateException("Auth required"))
            val payload = buildJsonObject {
                put("comment", buildJsonObject {
                    put("body", body)
                    put("timestamp", timestampMs.coerceAtLeast(0L))
                })
            }.toString()
            val resp = apiWrite("POST", "/tracks/$trackId/comments", payload)
                ?: return@withContext Result.failure(IllegalStateException("Network error"))
            if (resp.first !in 200..299) return@withContext Result.failure(IllegalStateException("HTTP ${resp.first}"))
            runCatching {
                JsonModels.parseComment(json.parseToJsonElement(resp.second).jsonObject)
            }
        }

    suspend fun deleteTrackComment(commentId: Long): Boolean = withContext(Dispatchers.IO) {
        if (!hasAuthToken()) return@withContext false
        val resp = apiWrite("DELETE", "/comments/$commentId", "")
        resp != null && resp.first in 200..299
    }

    suspend fun setTrackLike(trackId: Long, like: Boolean): Boolean = withContext(Dispatchers.IO) {
        if (!hasAuthToken() || trackId <= 0L) return@withContext false
        if (meUserId <= 0L) fetchMe()
        val uid = meUserId
        if (uid <= 0L) return@withContext false
        val resp = apiWrite(if (like) "PUT" else "DELETE", "/users/$uid/track_likes/$trackId", if (like) "{}" else "")
        if (resp != null && resp.first in 200..299) {
            if (like) likedTrackIds.add(trackId) else likedTrackIds.remove(trackId)
            true
        } else false
    }

    suspend fun setArtistFollowed(artistId: Long, follow: Boolean): Boolean = withContext(Dispatchers.IO) {
        if (!hasAuthToken() || artistId <= 0L) return@withContext false
        val resp = apiWrite(if (follow) "PUT" else "DELETE", "/me/followings/$artistId", if (follow) "{}" else "")
        if (resp != null && resp.first in 200..299) {
            if (follow) followedArtistIds.add(artistId) else followedArtistIds.remove(artistId)
            true
        } else false
    }

    suspend fun setTrackReposted(trackId: Long, repost: Boolean): Boolean = withContext(Dispatchers.IO) {
        if (!hasAuthToken() || trackId <= 0L) return@withContext false
        val resp = apiWrite(if (repost) "PUT" else "DELETE", "/me/track_reposts/$trackId", if (repost) "{}" else "")
        if (resp != null && resp.first in 200..299) {
            if (repost) repostedTrackIds.add(trackId) else repostedTrackIds.remove(trackId)
            true
        } else false
    }

    suspend fun createPlaylist(title: String, isPublic: Boolean, trackIds: List<Long> = emptyList()): Result<Playlist> =
        withContext(Dispatchers.IO) {
            if (!hasAuthToken()) return@withContext Result.failure(IllegalStateException("Auth required"))
            val body = buildJsonObject {
                put("playlist", buildJsonObject {
                    put("title", title)
                    put("sharing", if (isPublic) "public" else "private")
                    putJsonArray("tracks") { trackIds.forEach { add(JsonPrimitive(it)) } }
                })
            }.toString()
            val resp = apiWrite("POST", "/playlists", body)
                ?: return@withContext Result.failure(IllegalStateException("Network error"))
            if (resp.first !in 200..299) return@withContext Result.failure(IllegalStateException("HTTP ${resp.first}"))
            runCatching {
                val pl = JsonModels.parsePlaylist(json.parseToJsonElement(resp.second).jsonObject)
                cachePlaylist(pl)
                pl
            }
        }

    suspend fun updatePlaylistTracks(playlistId: Long, trackIds: List<Long>): Result<Playlist> =
        withContext(Dispatchers.IO) {
            if (!hasAuthToken()) return@withContext Result.failure(IllegalStateException("Auth required"))
            val body = buildJsonObject {
                put("playlist", buildJsonObject {
                    putJsonArray("tracks") { trackIds.forEach { add(JsonPrimitive(it)) } }
                })
            }.toString()
            val resp = apiWrite("PUT", "/playlists/$playlistId", body)
                ?: return@withContext Result.failure(IllegalStateException("Network error"))
            if (resp.first !in 200..299) return@withContext Result.failure(IllegalStateException("HTTP ${resp.first}"))
            runCatching {
                val pl = JsonModels.parsePlaylist(json.parseToJsonElement(resp.second).jsonObject)
                cachePlaylist(pl)
                pl
            }
        }

    suspend fun deletePlaylist(playlistId: Long): Boolean = withContext(Dispatchers.IO) {
        if (!hasAuthToken() || playlistId <= 0L) return@withContext false
        val resp = apiWrite("DELETE", "/playlists/$playlistId", "")
        resp != null && resp.first in 200..299
    }

    suspend fun refreshTasteProfile(forceRefresh: Boolean = false): TasteProfile = withContext(Dispatchers.IO) {
        val nowSec = System.currentTimeMillis() / 1000L
        val existing = sessionStore.loadTasteProfile()
        if (!forceRefresh && existing.updatedAtSec > 0L && (nowSec - existing.updatedAtSec) < TASTE_REFRESH_INTERVAL_SEC) {
            return@withContext existing
        }

        val cfg = tasteConfig
        val seedScores = linkedMapOf<Long, Int>()
        val artistScores = linkedMapOf<Long, Pair<String, Int>>()
        val genreScores = linkedMapOf<String, Int>()

        fun bumpTrack(tr: Track, weight: Int) {
            if (tr.id > 0L) seedScores[tr.id] = (seedScores[tr.id] ?: 0) + weight
            if (tr.artistId > 0L && tr.artistName.isNotEmpty()) {
                val prev = artistScores[tr.artistId]?.second ?: 0
                artistScores[tr.artistId] = tr.artistName to (prev + weight)
            }
            if (tr.genre.isNotBlank()) {
                genreScores[tr.genre.trim()] = (genreScores[tr.genre.trim()] ?: 0) + weight
            }
        }

        if (cfg.useStats) {
            val stats = sessionStore.loadStats()
            stats.topTracks.take(12).forEach { bumpTrack(it.track, min(it.playCount, 8) * 3) }
        }
        if (cfg.useHistory) {
            sessionStore.loadLocalHistory().take(15).forEachIndexed { idx, t -> bumpTrack(t, (15 - idx).coerceAtLeast(1)) }
        }
        if (cfg.useLikes && hasAuthToken()) {
            fetchLikes().getOrNull()?.tracks?.take(25)?.forEach { bumpTrack(it, 6) }
        }
        if (cfg.useMixes) {
            sessionStore.loadLocalMixes().take(4).forEach { pl ->
                pl.tracks.take(6).forEach { bumpTrack(it, 2) }
            }
        }

        val rankedSeeds = seedScores.entries.sortedByDescending { it.value }.take(20).map { it.key }
        val rankedArtists = artistScores.entries.sortedByDescending { it.value.second }.take(6)
        val rankedGenres = genreScores.entries.sortedByDescending { it.value }.take(4).map { it.key }

        val profile = TasteProfile(
            updatedAtSec = nowSec,
            seedTrackIds = rankedSeeds,
            artistIds = rankedArtists.map { it.key },
            artistNames = rankedArtists.map { it.value.first },
            genres = rankedGenres
        )
        sessionStore.saveTasteProfile(profile)
        profile
    }

    suspend fun fetchWaveBatch(
        excludeIds: List<Long>,
        seedTrackId: Long = 0L,
        forceRefresh: Boolean = false
    ): WaveBatch = withContext(Dispatchers.IO) {
        val excluded = excludeIds.toHashSet().apply {
            addAll(sessionStore.loadDislikedTrackIds())
        }
        val taste = refreshTasteProfile(forceRefresh)
        val seeds = mutableListOf<Long>()
        val seenSeeds = HashSet<Long>()
        fun addSeed(id: Long) {
            if (id > 0L && !excluded.contains(id) && seenSeeds.add(id)) seeds.add(id)
        }
        if (seedTrackId > 0L) addSeed(seedTrackId)
        taste.seedTrackIds.shuffled().forEach { if (seeds.size < 5) addSeed(it) }

        var basis = if (seeds.isNotEmpty()) "likes_history" else ""
        val buckets = mutableListOf<List<Track>>()
        val bonus = mutableListOf<Track>()

        if (taste.artistIds.isNotEmpty()) {
            taste.artistIds.shuffled().take(3).forEach { aid ->
                val list = fetchUserCollection("/users/$aid/tracks?limit=15", "track").tracks
                    .filter { it.isPlayable && !excluded.contains(it.id) }
                    .shuffled()
                if (list.isNotEmpty()) {
                    buckets.add(list)
                    if (basis.isEmpty()) basis = "following"
                }
            }
        }

        if (taste.genres.isNotEmpty()) {
            val g = taste.genres.random()
            val gRes = search(g, "tracks").getOrNull()?.tracks.orEmpty()
                .filter { it.isPlayable && !excluded.contains(it.id) }
                .shuffled()
            if (gRes.isNotEmpty()) buckets.add(gRes)
        }

        if (seeds.size < 2) {
            val disc = fetchDiscover(false)
            if (disc.chartTracks.isNotEmpty()) {
                val pool = disc.chartTracks.filter { it.isPlayable && !excluded.contains(it.id) }.shuffled()
                pool.take(3).forEach { addSeed(it.id) }
                bonus.addAll(pool)
                if (basis.isEmpty()) basis = "charts"
            }
        }

        if (basis.isEmpty()) basis = "likes_history"

        for (sid in seeds.take(6)) {
            val rel = fetchRelatedTracks(sid).filter { !excluded.contains(it.id) }.shuffled()
            if (rel.isNotEmpty()) buckets.add(rel)
        }
        if (bonus.isNotEmpty()) buckets.add(bonus.shuffled())

        val picked = excluded.toHashSet()
        var result = interleaveDiverseTracks(buckets, picked, 25, maxPerArtist = 2)
        if (result.isEmpty()) {
            val disc = fetchDiscover(false)
            val fallback = disc.chartTracks.filter { it.isPlayable && !excluded.contains(it.id) }.shuffled()
            if (fallback.isNotEmpty()) {
                result = interleaveDiverseTracks(listOf(fallback), picked, 25, maxPerArtist = 2)
                if (basis.isEmpty()) basis = "charts"
            }
        }
        cacheTracks(result)
        WaveBatch(
            tracks = applyLocalFlags(result),
            basis = basis,
            tasteArtists = taste.artistNames.take(3),
            tasteGenres = taste.genres.take(2)
        )
    }

    suspend fun buildTrackStyleMix(
        seedTrackIds: List<Long>,
        query: String,
        targetCount: Int = 28,
        excludeTrackIds: List<Long> = emptyList(),
        shuffleOrder: Boolean = false
    ): TrackMixBuildResult = withContext(Dispatchers.IO) {
        val cleanQuery = query.trim()
        val seeds = mutableListOf<Track>()
        val seenSeeds = HashSet<Long>()
        fun pushSeed(tr: Track) {
            if (tr.id > 0L && tr.isPlayable && seenSeeds.add(tr.id)) seeds.add(tr)
        }

        for (sid in seedTrackIds) {
            if (seeds.size >= 12) break
            val cached = trackCache[sid] ?: fetchTrackDetail(sid)
            if (cached != null) pushSeed(cached)
        }

        val searchBucket = mutableListOf<Track>()
        if (cleanQuery.isNotEmpty()) {
            search(cleanQuery, "tracks").getOrNull()?.tracks?.forEach {
                if (it.id > 0L && it.isPlayable) searchBucket.add(it)
            }
            if (seeds.isEmpty() && searchBucket.isNotEmpty()) {
                val best = searchBucket.take(6).maxByOrNull { it.playbackCount }
                if (best != null) pushSeed(best)
            }
        }

        if (seeds.isEmpty() && searchBucket.isEmpty()) {
            return@withContext TrackMixBuildResult(
                resolvedQuery = cleanQuery,
                error = "No matching seed track found"
            )
        }

        val picked = sessionStore.loadDislikedTrackIds().toHashSet()
        for (eid in excludeTrackIds) {
            if (eid > 0L && !seenSeeds.contains(eid)) picked.add(eid)
        }

        val resultTracks = mutableListOf<Track>()
        for (s in seeds) {
            if (picked.add(s.id)) resultTracks.add(s)
        }

        val buckets = mutableListOf<List<Track>>()
        for (s in seeds) {
            val rel = fetchRelatedTracks(s.id).let { if (shuffleOrder) it.shuffled() else it }
            if (rel.isNotEmpty()) buckets.add(rel)
        }

        val totalRelated = buckets.sumOf { it.size }
        if (buckets.isNotEmpty() && (totalRelated < targetCount || shuffleOrder || seeds.size == 1)) {
            val hopCandidates = buckets.flatten().mapNotNull { t ->
                t.id.takeIf { it > 0L && !seenSeeds.contains(it) }
            }.distinct().let { if (shuffleOrder) it.shuffled() else it }.take(4)
            for (hid in hopCandidates) {
                val hop2 = fetchRelatedTracks(hid).let { if (shuffleOrder) it.shuffled() else it }
                if (hop2.isNotEmpty()) buckets.add(hop2)
            }
        }

        if (searchBucket.isNotEmpty() && (totalRelated < targetCount || shuffleOrder)) {
            buckets.add(if (shuffleOrder) searchBucket.shuffled() else searchBucket)
        }

        val mixed = interleaveDiverseTracks(buckets, picked, targetCount.coerceIn(8, 50), maxPerArtist = 2)
        resultTracks.addAll(mixed)
        val flaggedSeeds = applyLocalFlags(seeds)
        val flaggedTracks = applyLocalFlags(resultTracks)
        cacheTracks(flaggedTracks)
        TrackMixBuildResult(
            seeds = flaggedSeeds,
            tracks = flaggedTracks,
            resolvedQuery = cleanQuery
        )
    }

    suspend fun resolveStream(track: Track, allowLocalOffline: Boolean = true): ResolvedStream =
        withContext(Dispatchers.IO) {
            if (track.isLocalFile) {
                return@withContext ResolvedStream(
                    url = track.transcodings[0].url,
                    protocol = "file",
                    mimeType = track.transcodings[0].mimeType
                )
            }
            if (allowLocalOffline && track.id > 0L) {
                sessionStore.findOfflineTrack(track.id)?.let { off ->
                    return@withContext ResolvedStream(
                        url = off.localPath,
                        protocol = "file",
                        mimeType = if (off.format == "m4a") "audio/mp4" else "audio/mpeg"
                    )
                }
            }
            if (track.policy == "BLOCK" || track.transcodings.isEmpty()) {
                return@withContext ResolvedStream(error = "Track is unavailable for playback")
            }

            fun score(tc: Transcoding): Int {
                if (tc.protocol.contains("encrypted", ignoreCase = true)) return 0
                val isMp3 = tc.mimeType.contains("audio/mpeg") && !tc.mimeType.contains("mpegurl")
                val isMp4 = tc.mimeType.contains("audio/mp4")
                val isOgg = tc.mimeType.contains("audio/ogg")
                var s = when {
                    tc.protocol == "progressive" && isMp3 -> 100
                    tc.protocol == "hls" && isMp3 -> 90
                    tc.protocol == "hls" && isMp4 -> 85
                    tc.protocol == "hls" && isOgg -> 75
                    tc.protocol == "progressive" -> 65
                    tc.protocol == "hls" -> 50
                    else -> 25
                }
                if (tc.preset == "abr_sq") s -= 30
                if (tc.snipped) s -= 5
                return s
            }

            val candidates = track.transcodings
                .map { score(it) to it }
                .filter { it.first >= 1 && it.second.url.isNotEmpty() }
                .sortedByDescending { it.first }
                .map { it.second }

            if (candidates.isEmpty()) {
                return@withContext ResolvedStream(error = "No compatible MP3 or AAC stream available")
            }

            var lastErr = ""
            for (tc in candidates) {
                val reqUrl = buildString {
                    append(tc.url)
                    if (track.trackAuthorization.isNotEmpty()) {
                        append(if (tc.url.contains('?')) '&' else '?')
                        append("track_authorization=")
                        append(urlEncode(track.trackAuthorization))
                    }
                }
                val resp = apiGet(reqUrl)
                if (resp == null || resp.first !in 200..299) {
                    lastErr = "HTTP ${resp?.first ?: 0}"
                    continue
                }
                val url = runCatching {
                    json.parseToJsonElement(resp.second).jsonObject["url"]?.jsonPrimitive?.content.orEmpty()
                }.getOrDefault("")
                if (url.isNotEmpty()) {
                    return@withContext ResolvedStream(
                        url = url,
                        protocol = tc.protocol,
                        mimeType = tc.mimeType,
                        isSnipped = tc.snipped
                    )
                }
            }
            ResolvedStream(error = lastErr.ifEmpty { "Failed to resolve stream" })
        }

    suspend fun fetchWaveform(waveformUrl: String): List<Float> = withContext(Dispatchers.IO) {
        if (waveformUrl.isBlank()) return@withContext emptyList()
        val key = "wave:$waveformUrl"
        cache.getText(key, 7L * 24L * 3600L * 1000L)?.let { cached ->
            runCatching {
                return@withContext JsonModels.parseWaveform(json.parseToJsonElement(cached).jsonObject, 96)
            }
        }
        val body = httpGet(waveformUrl) ?: return@withContext emptyList()
        runCatching {
            val obj = json.parseToJsonElement(body).jsonObject
            cache.putText(key, body)
            JsonModels.parseWaveform(obj, 96)
        }.getOrElse { emptyList() }
    }

    suspend fun downloadTrackToOffline(track: Track): Result<OfflineTrackRecord> = withContext(Dispatchers.IO) {
        if (track.id <= 0L) return@withContext Result.failure(IllegalArgumentException("Invalid track"))
        val full = fetchTrackDetail(track.id) ?: track
        val progressiveMp3 = full.transcodings.firstOrNull {
            it.protocol == "progressive" && it.mimeType.contains("audio/mpeg")
        }
        val stream = resolveStream(
            if (progressiveMp3 != null) full.copy(transcodings = listOf(progressiveMp3)) else full,
            allowLocalOffline = false
        )
        if (stream.url.isEmpty()) {
            return@withContext Result.failure(IllegalStateException(stream.error.ifEmpty { "Stream unavailable" }))
        }
        val ext = if (stream.mimeType.contains("mp4")) "m4a" else "mp3"
        val outFile = File(sessionStore.offlineDir, "track_${full.id}.$ext")
        return@withContext runCatching {
            if (stream.protocol == "hls") {
                val m3u8 = httpGet(stream.url) ?: error("Failed to fetch HLS playlist")
                val segUrls = m3u8.lines().map { it.trim() }.filter { it.isNotEmpty() && !it.startsWith("#") }
                if (segUrls.isEmpty()) error("Empty HLS playlist")
                val baseUrl = stream.url.substringBeforeLast('/') + "/"
                outFile.outputStream().use { fos ->
                    m3u8.lines().firstOrNull { it.startsWith("#EXT-X-MAP:URI=") }?.let { mapLine ->
                        val uri = mapLine.substringAfter("URI=\"").substringBefore("\"")
                        val abs = if (uri.startsWith("http")) uri else baseUrl + uri
                        httpGetBytes(abs)?.let { fos.write(it) }
                    }
                    for (seg in segUrls) {
                        val abs = if (seg.startsWith("http")) seg else baseUrl + seg
                        val bytes = httpGetBytes(abs) ?: error("Failed downloading segment")
                        fos.write(bytes)
                    }
                }
            } else {
                val req = Request.Builder().url(stream.url).build()
                bypassNetwork.httpClient.newCall(req).execute().use { resp ->
                    if (!resp.isSuccessful) error("HTTP ${resp.code}")
                    val body = resp.body ?: error("Empty body")
                    outFile.outputStream().use { fos -> body.byteStream().copyTo(fos) }
                }
            }
            val rec = OfflineTrackRecord(
                track = full.copy(offlineCached = true),
                localPath = outFile.absolutePath,
                format = ext,
                sizeBytes = outFile.length(),
                savedAtSec = System.currentTimeMillis() / 1000L
            )
            sessionStore.upsertOfflineTrack(rec)
            offlineTrackIds.add(full.id)
            rec
        }.onFailure {
            outFile.delete()
        }
    }

    suspend fun fetchTrackDetail(trackId: Long): Track? = withContext(Dispatchers.IO) {
        val resp = apiGet("/tracks/$trackId") ?: return@withContext null
        if (resp.first !in 200..299) return@withContext null
        runCatching {
            val tr = applyLocalFlags(JsonModels.parseTrack(json.parseToJsonElement(resp.second).jsonObject))
            trackCache[tr.id] = tr
            tr
        }.getOrNull()
    }

    private fun fetchUserCollection(endpoint: String, defaultKind: String): FeedCollection {
        val resp = apiGet(endpoint) ?: return FeedCollection()
        if (resp.first !in 200..299) return FeedCollection()
        return runCatching {
            JsonModels.parseCollection(json.parseToJsonElement(resp.second).jsonObject, defaultKind)
        }.getOrElse { FeedCollection() }
    }

    private fun hydrateTrackIds(ids: List<Long>): List<Track> {
        val out = mutableListOf<Track>()
        ids.chunked(50).forEach { chunk ->
            val resp = apiGet("/tracks?ids=${chunk.joinToString(",")}")
            if (resp != null && resp.first in 200..299) {
                runCatching {
                    val arr = json.parseToJsonElement(resp.second).jsonArray
                    arr.forEach { el ->
                        val t = JsonModels.parseTrack(el.jsonObject)
                        if (t.id > 0L && t.title.isNotEmpty()) out.add(t)
                    }
                }
            }
        }
        return out
    }

    private fun refreshLikedIdsSync() {
        val uid = meUserId
        if (!hasAuthToken() || uid <= 0L) return
        val resp = apiGet("/users/$uid/track_likes/ids?limit=5000") ?: return
        if (resp.first !in 200..299) return
        runCatching {
            val arr = json.parseToJsonElement(resp.second).jsonObject["collection"]?.jsonArray ?: return
            likedTrackIds.clear()
            arr.forEach { el -> el.jsonPrimitive.longOrNull?.let { likedTrackIds.add(it) } }
        }
    }

    private fun refreshFollowedArtistIdsSync() {
        val uid = meUserId
        if (!hasAuthToken() || uid <= 0L) return
        val resp = apiGet("/users/$uid/followings/ids?limit=2000") ?: return
        if (resp.first !in 200..299) return
        runCatching {
            val arr = json.parseToJsonElement(resp.second).jsonObject["collection"]?.jsonArray ?: return
            followedArtistIds.clear()
            arr.forEach { el -> el.jsonPrimitive.longOrNull?.let { followedArtistIds.add(it) } }
        }
    }

    private fun refreshRepostedTrackIdsSync() {
        if (!hasAuthToken()) return
        val resp = apiGet("/me/track_reposts/ids?limit=2000") ?: return
        if (resp.first !in 200..299) return
        runCatching {
            val arr = json.parseToJsonElement(resp.second).jsonObject["collection"]?.jsonArray ?: return
            repostedTrackIds.clear()
            arr.forEach { el -> el.jsonPrimitive.longOrNull?.let { repostedTrackIds.add(it) } }
        }
    }

    private fun interleaveDiverseTracks(
        buckets: List<List<Track>>,
        pickedIds: MutableSet<Long>,
        targetTotal: Int,
        maxPerArtist: Int
    ): List<Track> {
        val out = mutableListOf<Track>()
        val artistCounts = HashMap<String, Int>()
        val indices = IntArray(buckets.size)
        var progressed = true
        while (out.size < targetTotal && progressed) {
            progressed = false
            for (bIdx in buckets.indices) {
                val bucket = buckets[bIdx]
                while (indices[bIdx] < bucket.size) {
                    val tr = bucket[indices[bIdx]++]
                    if (tr.id <= 0L || !tr.isPlayable || pickedIds.contains(tr.id)) continue
                    val ak = tr.artistName.trim().lowercase()
                    if (ak.isNotEmpty() && (artistCounts[ak] ?: 0) >= maxPerArtist) continue
                    pickedIds.add(tr.id)
                    if (ak.isNotEmpty()) artistCounts[ak] = (artistCounts[ak] ?: 0) + 1
                    out.add(tr)
                    progressed = true
                    break
                }
                if (out.size >= targetTotal) break
            }
        }
        return out
    }

    private fun apiGet(endpoint: String): Pair<Int, String>? {
        if (clientId.isBlank()) {
            fetchClientIdSync()
        }
        val url = appendClientId(endpoint)
        var res = executeRequest("GET", url, includeAuth = true, jsonBody = null)
        if (res == null) {
            // Brief backoff retry for Wi-Fi <-> cellular handover socket reset
            runCatching { Thread.sleep(250L) }
            res = executeRequest("GET", url, includeAuth = true, jsonBody = null)
        }
        if (res != null && (res.first == 401 || res.first == 403) && !endpoint.startsWith("/me")) {
            if (fetchClientIdSync()) {
                return executeRequest("GET", appendClientId(endpoint), includeAuth = true, jsonBody = null)
            }
        }
        return res
    }

    private fun apiWrite(method: String, endpoint: String, jsonBody: String): Pair<Int, String>? {
        val url = appendClientId(endpoint)
        return executeRequest(method, url, includeAuth = true, jsonBody = jsonBody)
    }

    private fun executeRequest(
        method: String,
        url: String,
        includeAuth: Boolean,
        jsonBody: String?
    ): Pair<Int, String>? {
        val builder = Request.Builder()
            .url(url)
            .header("Accept", "application/json")
            .header("Origin", "https://soundcloud.com")
            .header("Referer", "https://soundcloud.com/")
        if (includeAuth && oauthToken.isNotBlank()) {
            builder.header("Authorization", "OAuth $oauthToken")
        }
        when (method) {
            "GET" -> builder.get()
            "DELETE" -> builder.delete(jsonBody?.takeIf { it.isNotEmpty() }?.toRequestBody(JSON_MEDIA))
            "PUT" -> builder.put((jsonBody ?: "{}").toRequestBody(JSON_MEDIA))
            "POST" -> builder.post((jsonBody ?: "{}").toRequestBody(JSON_MEDIA))
        }
        return try {
            bypassNetwork.httpClient.newCall(builder.build()).execute().use { resp ->
                resp.code to (resp.body?.string().orEmpty())
            }
        } catch (_: Throwable) {
            bypassNetwork.notifyDirectFailure("api-v2.soundcloud.com")
            null
        }
    }

    private fun httpGet(url: String): String? {
        return try {
            val req = Request.Builder().url(url).get().build()
            bypassNetwork.httpClient.newCall(req).execute().use { resp ->
                if (resp.isSuccessful) resp.body?.string() else null
            }
        } catch (_: Throwable) {
            null
        }
    }

    private fun httpGetBytes(url: String): ByteArray? {
        return try {
            val req = Request.Builder().url(url).get().build()
            bypassNetwork.httpClient.newCall(req).execute().use { resp ->
                if (resp.isSuccessful) resp.body?.bytes() else null
            }
        } catch (_: Throwable) {
            null
        }
    }

    private fun appendClientId(urlOrPath: String): String {
        val base = if (urlOrPath.startsWith("http")) urlOrPath else "$API_BASE$urlOrPath"
        if (clientId.isBlank() || base.contains("client_id=")) return base
        val sep = if (base.contains('?')) '&' else '?'
        return "$base${sep}client_id=${urlEncode(clientId)}"
    }

    private fun urlEncode(v: String): String = URLEncoder.encode(v, "UTF-8")

    private fun cacheTracks(list: List<Track>) {
        list.forEach { if (it.id > 0L) trackCache[it.id] = it }
    }

    private fun cachePlaylists(list: List<Playlist>) {
        list.forEach { cachePlaylist(it) }
    }

    private fun cachePlaylist(pl: Playlist) {
        if (pl.id > 0L) playlistCache["id:${pl.id}"] = pl
        if (pl.urn.isNotEmpty()) playlistCache["urn:${pl.urn}"] = pl
    }

    private fun getCachedPlaylist(id: Long, urn: String): Playlist? {
        if (urn.isNotEmpty()) playlistCache["urn:$urn"]?.let { return it }
        if (id > 0L) playlistCache["id:$id"]?.let { return it }
        return null
    }
}
