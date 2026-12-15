package com.soundline.mobile.core

import kotlinx.serialization.Serializable

@Serializable
data class Transcoding(
    val url: String = "",
    val protocol: String = "", // "progressive", "hls", or "file"
    val mimeType: String = "",
    val preset: String = "",
    val quality: String = "",
    val snipped: Boolean = false
)

@Serializable
data class User(
    val id: Long = 0L,
    val username: String = "",
    val permalinkUrl: String = "",
    val avatarUrl: String = "",
    val bannerUrl: String = "",
    val city: String = "",
    val country: String = "",
    val description: String = "",
    val followersCount: Long = 0L,
    val followingsCount: Long = 0L,
    val trackCount: Long = 0L,
    val playlistCount: Long = 0L,
    val likesCount: Long = 0L,
    val verified: Boolean = false,
    val followed: Boolean = false
)

@Serializable
data class Track(
    val id: Long = 0L,
    val urn: String = "",
    val title: String = "",
    val artistName: String = "",
    val artistId: Long = 0L,
    val artistAvatarUrl: String = "",
    val genre: String = "",
    val description: String = "",
    val tagList: String = "",
    val artworkUrl: String = "",
    val waveformUrl: String = "",
    val permalinkUrl: String = "",
    val durationMs: Long = 0L,
    val fullDurationMs: Long = 0L,
    val playbackCount: Long = 0L,
    val likesCount: Long = 0L,
    val repostsCount: Long = 0L,
    val commentCount: Long = 0L,
    val createdAt: String = "",
    val policy: String = "", // ALLOW, SNIP, MONETIZE, BLOCK
    val trackAuthorization: String = "",
    val repostedBy: String = "",
    val liked: Boolean = false,
    val reposted: Boolean = false,
    val offlineCached: Boolean = false,
    val isSnipped: Boolean = false,
    val transcodings: List<Transcoding> = emptyList()
) {
    val isStub: Boolean get() = title.isEmpty() && transcodings.isEmpty()
    val isPlayable: Boolean get() = policy != "BLOCK" && transcodings.any {
        it.url.isNotEmpty() && !it.protocol.contains("encrypted", ignoreCase = true)
    }
    val isLocalFile: Boolean get() = transcodings.size == 1 && transcodings[0].protocol == "file"
}

@Serializable
data class Comment(
    val id: Long = 0L,
    val body: String = "",
    val createdAt: String = "",
    val timestampMs: Long = -1L,
    val userId: Long = 0L,
    val username: String = "",
    val avatarUrl: String = ""
)

@Serializable
data class CommentCollection(
    val comments: List<Comment> = emptyList(),
    val nextHref: String = ""
)

@Serializable
data class Playlist(
    val id: Long = 0L,
    val urn: String = "",
    val title: String = "",
    val shortTitle: String = "",
    val description: String = "",
    val artworkUrl: String = "",
    val permalinkUrl: String = "",
    val creatorName: String = "",
    val creatorId: Long = 0L,
    val trackingFeatureName: String = "",
    val isAlbum: Boolean = false,
    val isMix: Boolean = false,
    val isPublic: Boolean = true,
    val trackCount: Int = 0,
    val durationMs: Long = 0L,
    val tracks: List<Track> = emptyList(),
    val stubTrackIds: List<Long> = emptyList()
)

@Serializable
data class MixSection(
    val urn: String = "",
    val title: String = "",
    val subtitle: String = "",
    val items: List<Playlist> = emptyList()
)

@Serializable
data class FeedCollection(
    val tracks: List<Track> = emptyList(),
    val playlists: List<Playlist> = emptyList(),
    val users: List<User> = emptyList(),
    val nextHref: String = ""
)

@Serializable
data class PlaybackContext(
    val kind: String = "",
    val id: Long = 0L,
    val urn: String = "",
    val title: String = "",
    val permalinkUrl: String = ""
)

@Serializable
data class CustomMix(
    val id: String = "",
    val title: String = "",
    val query: String = "",
    val seeds: List<Track> = emptyList(),
    val tracks: List<Track> = emptyList(),
    val createdAtSec: Long = 0L,
    val saved: Boolean = false
)

@Serializable
data class TasteProfile(
    val updatedAtSec: Long = 0L,
    val seedTrackIds: List<Long> = emptyList(),
    val artistIds: List<Long> = emptyList(),
    val artistNames: List<String> = emptyList(),
    val genres: List<String> = emptyList()
)

@Serializable
data class PlayEvent(
    val trackId: Long = 0L,
    val title: String = "",
    val artistName: String = "",
    val artistId: Long = 0L,
    val artistAvatarUrl: String = "",
    val artworkUrl: String = "",
    val durationMs: Long = 0L,
    val playedAtSec: Long = 0L,
    val track: Track? = null
)

@Serializable
data class MixPlayStat(
    val key: String = "",
    val playlist: Playlist = Playlist(),
    val playCount: Int = 0
)

@Serializable
data class OfflineTrackRecord(
    val track: Track = Track(),
    val localPath: String = "",
    val format: String = "mp3",
    val sizeBytes: Long = 0L,
    val savedAtSec: Long = 0L
)

data class StatTrackRank(
    val track: Track,
    val playCount: Int
)

data class StatArtistRank(
    val artistId: Long,
    val artistName: String,
    val avatarUrl: String,
    val playCount: Int,
    val durationMs: Long
)

data class StatsSnapshot(
    val totalPlays: Int = 0,
    val totalDurationMs: Long = 0L,
    val uniqueTracks: Int = 0,
    val uniqueArtists: Int = 0,
    val topTracks: List<StatTrackRank> = emptyList(),
    val topArtists: List<StatArtistRank> = emptyList(),
    val topMixes: List<MixPlayStat> = emptyList()
)

enum class EqPreset(val id: String) {
    DEFAULT("default"),
    VOICE("voice"),
    BASS("bass"),
    CLUB("club"),
    CUSTOM("custom");

    companion object {
        fun fromId(id: String): EqPreset = entries.firstOrNull { it.id == id } ?: DEFAULT
    }
}

enum class RepeatMode {
    OFF,
    ALL,
    ONE
}

enum class NetworkMode(val id: String) {
    AUTO("auto"),
    BYPASS("bypass"),
    DIRECT("direct"),
    CUSTOM_PROXY("custom");

    companion object {
        fun fromId(id: String): NetworkMode = entries.firstOrNull { it.id == id } ?: AUTO
    }
}

data class NetworkStatus(
    val mode: String = "auto",
    val bypassActive: Boolean = false,
    val customProxyActive: Boolean = false,
    val checked: Boolean = false,
    val soundcloudOk: Boolean = false,
    val apiOk: Boolean = false,
    val cdnOk: Boolean = false,
    val latencyMs: Int = 0,
    val summary: String = ""
)

fun upgradeArtworkUrl(url: String, sizeToken: String = "t500x500"): String {
    if (url.isEmpty()) return ""
    val idx = url.lastIndexOf("-large.")
    return if (idx >= 0) {
        url.substring(0, idx) + "-" + sizeToken + "." + url.substring(idx + 7)
    } else {
        url
    }
}
