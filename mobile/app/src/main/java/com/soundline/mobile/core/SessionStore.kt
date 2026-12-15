package com.soundline.mobile.core

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File

@Serializable
data class SessionData(
    val oauthToken: String = "",
    val clientId: String = ""
)

@Serializable
private data class PersistedLibraryState(
    val localHistory: List<Track> = emptyList(),
    val localMixes: List<Playlist> = emptyList(),
    val pinnedPlaylists: List<Playlist> = emptyList(),
    val dislikedIds: List<Long> = emptyList(),
    val playEvents: List<PlayEvent> = emptyList(),
    val mixPlayStats: List<MixPlayStat> = emptyList(),
    val offlineTracks: List<OfflineTrackRecord> = emptyList(),
    val savedCustomMixes: List<CustomMix> = emptyList(),
    val customMixHistory: List<CustomMix> = emptyList(),
    val tasteProfile: TasteProfile = TasteProfile()
)

class SessionStore(private val context: Context) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
    }

    private val lock = Any()
    private val sessionFile get() = File(context.filesDir, "soundline_session.json")
    private val stateFile get() = File(context.filesDir, "soundline_user_state.json")
    val offlineDir: File get() = File(context.filesDir, "offline_audio").apply { if (!exists()) mkdirs() }

    private var cachedState: PersistedLibraryState? = null

    fun loadSession(): SessionData {
        synchronized(lock) {
            return try {
                if (!sessionFile.exists()) SessionData()
                else json.decodeFromString<SessionData>(sessionFile.readText())
            } catch (_: Throwable) {
                SessionData()
            }
        }
    }

    fun saveSession(session: SessionData) {
        synchronized(lock) {
            try {
                sessionFile.writeText(json.encodeToString(session))
            } catch (_: Throwable) {
            }
        }
    }

    fun clearSession() {
        synchronized(lock) {
            try {
                if (sessionFile.exists()) sessionFile.delete()
            } catch (_: Throwable) {
            }
        }
    }

    private fun readState(): PersistedLibraryState {
        cachedState?.let { return it }
        val loaded = try {
            if (!stateFile.exists()) PersistedLibraryState()
            else json.decodeFromString<PersistedLibraryState>(stateFile.readText())
        } catch (_: Throwable) {
            PersistedLibraryState()
        }
        cachedState = loaded
        return loaded
    }

    private fun writeState(state: PersistedLibraryState) {
        cachedState = state
        try {
            stateFile.writeText(json.encodeToString(state))
        } catch (_: Throwable) {
        }
    }

    fun loadLocalHistory(): List<Track> = synchronized(lock) { readState().localHistory }

    fun pushLocalHistory(track: Track) {
        if (track.id <= 0L || track.title.isEmpty()) return
        synchronized(lock) {
            val st = readState()
            val updated = (listOf(track) + st.localHistory.filter { it.id != track.id }).take(120)
            writeState(st.copy(localHistory = updated))
        }
    }

    fun clearLocalHistory() {
        synchronized(lock) {
            writeState(readState().copy(localHistory = emptyList()))
        }
    }

    fun loadLocalMixes(): List<Playlist> = synchronized(lock) { readState().localMixes }

    fun pushLocalMix(mix: Playlist) {
        if (mix.title.isEmpty()) return
        val key = mix.urn.ifEmpty { mix.id.toString() }
        synchronized(lock) {
            val st = readState()
            val filtered = st.localMixes.filter { it.urn.ifEmpty { it.id.toString() } != key }
            writeState(st.copy(localMixes = (listOf(mix) + filtered).take(40)))
        }
    }

    fun loadPinnedPlaylists(): List<Playlist> = synchronized(lock) { readState().pinnedPlaylists }

    fun isPlaylistPinned(playlistId: Long, urn: String): Boolean {
        synchronized(lock) {
            return readState().pinnedPlaylists.any {
                (playlistId > 0 && it.id == playlistId) || (urn.isNotEmpty() && it.urn == urn)
            }
        }
    }

    fun togglePinnedPlaylist(playlist: Playlist): Boolean {
        synchronized(lock) {
            val st = readState()
            val exists = st.pinnedPlaylists.any {
                (playlist.id > 0 && it.id == playlist.id) || (playlist.urn.isNotEmpty() && it.urn == playlist.urn)
            }
            val next = if (exists) {
                st.pinnedPlaylists.filterNot {
                    (playlist.id > 0 && it.id == playlist.id) || (playlist.urn.isNotEmpty() && it.urn == playlist.urn)
                }
            } else {
                listOf(playlist) + st.pinnedPlaylists
            }
            writeState(st.copy(pinnedPlaylists = next))
            return !exists
        }
    }

    fun loadDislikedTrackIds(): Set<Long> = synchronized(lock) { readState().dislikedIds.toSet() }

    fun setTrackDisliked(trackId: Long, disliked: Boolean) {
        if (trackId <= 0L) return
        synchronized(lock) {
            val st = readState()
            val next = st.dislikedIds.toMutableSet()
            if (disliked) next.add(trackId) else next.remove(trackId)
            writeState(st.copy(dislikedIds = next.toList()))
        }
    }

    fun clearDislikedTracks() {
        synchronized(lock) {
            writeState(readState().copy(dislikedIds = emptyList()))
        }
    }

    fun recordPlayEvent(track: Track) {
        if (track.title.isEmpty()) return
        synchronized(lock) {
            val st = readState()
            val evt = PlayEvent(
                trackId = track.id,
                title = track.title,
                artistName = track.artistName,
                artistId = track.artistId,
                artistAvatarUrl = track.artistAvatarUrl,
                artworkUrl = track.artworkUrl,
                durationMs = track.durationMs,
                playedAtSec = System.currentTimeMillis() / 1000L,
                track = track
            )
            writeState(st.copy(playEvents = (listOf(evt) + st.playEvents).take(1200)))
        }
    }

    fun recordMixStat(playlist: Playlist) {
        if (playlist.title.isEmpty()) return
        val key = playlist.urn.ifEmpty { playlist.id.toString() }
        synchronized(lock) {
            val st = readState()
            val existing = st.mixPlayStats.firstOrNull { it.key == key }
            val updated = if (existing != null) {
                st.mixPlayStats.map {
                    if (it.key == key) it.copy(playlist = playlist, playCount = it.playCount + 1) else it
                }
            } else {
                st.mixPlayStats + MixPlayStat(key = key, playlist = playlist, playCount = 1)
            }
            writeState(st.copy(mixPlayStats = updated))
        }
    }

    fun clearStats() {
        synchronized(lock) {
            writeState(readState().copy(playEvents = emptyList(), mixPlayStats = emptyList()))
        }
    }

    fun loadStats(sinceSec: Long = 0L): StatsSnapshot {
        synchronized(lock) {
            val st = readState()
            val events = if (sinceSec > 0L) st.playEvents.filter { it.playedAtSec >= sinceSec } else st.playEvents
            if (events.isEmpty() && st.mixPlayStats.isEmpty()) return StatsSnapshot()

            val trackMap = linkedMapOf<Long, Pair<Track, Int>>()
            val artistMap = linkedMapOf<String, StatArtistRank>()
            var totalDur = 0L
            for (e in events) {
                totalDur += e.durationMs.coerceAtLeast(0L)
                if (e.trackId > 0L) {
                    val prev = trackMap[e.trackId]
                    val tr = e.track ?: prev?.first ?: Track(
                        id = e.trackId,
                        title = e.title,
                        artistName = e.artistName,
                        artistId = e.artistId,
                        artistAvatarUrl = e.artistAvatarUrl,
                        artworkUrl = e.artworkUrl,
                        durationMs = e.durationMs
                    )
                    trackMap[e.trackId] = tr to ((prev?.second ?: 0) + 1)
                }
                val aKey = if (e.artistId > 0L) "id:${e.artistId}" else "name:${e.artistName.lowercase()}"
                if (e.artistName.isNotEmpty()) {
                    val prevA = artistMap[aKey]
                    artistMap[aKey] = StatArtistRank(
                        artistId = e.artistId.takeIf { it > 0L } ?: prevA?.artistId ?: 0L,
                        artistName = e.artistName,
                        avatarUrl = e.artistAvatarUrl.ifEmpty { e.artworkUrl.ifEmpty { prevA?.avatarUrl ?: "" } },
                        playCount = (prevA?.playCount ?: 0) + 1,
                        durationMs = (prevA?.durationMs ?: 0L) + e.durationMs.coerceAtLeast(0L)
                    )
                }
            }

            val topTracks = trackMap.values
                .sortedByDescending { it.second }
                .take(20)
                .map { StatTrackRank(it.first, it.second) }

            val topArtists = artistMap.values
                .sortedByDescending { it.playCount }
                .take(15)

            val topMixes = st.mixPlayStats
                .sortedByDescending { it.playCount }
                .take(12)

            return StatsSnapshot(
                totalPlays = events.size,
                totalDurationMs = totalDur,
                uniqueTracks = trackMap.size,
                uniqueArtists = artistMap.size,
                topTracks = topTracks,
                topArtists = topArtists,
                topMixes = topMixes
            )
        }
    }

    fun loadOfflineTracks(): List<OfflineTrackRecord> = synchronized(lock) {
        readState().offlineTracks.filter { File(it.localPath).exists() }
    }

    fun findOfflineTrack(trackId: Long): OfflineTrackRecord? = synchronized(lock) {
        readState().offlineTracks.firstOrNull { it.track.id == trackId && File(it.localPath).exists() }
    }

    fun upsertOfflineTrack(record: OfflineTrackRecord) {
        synchronized(lock) {
            val st = readState()
            val updated = listOf(record.copy(track = record.track.copy(offlineCached = true))) +
                st.offlineTracks.filter { it.track.id != record.track.id }
            writeState(st.copy(offlineTracks = updated))
        }
    }

    fun removeOfflineTrack(trackId: Long) {
        synchronized(lock) {
            val st = readState()
            st.offlineTracks.filter { it.track.id == trackId }.forEach {
                try { File(it.localPath).delete() } catch (_: Throwable) {}
            }
            writeState(st.copy(offlineTracks = st.offlineTracks.filter { it.track.id != trackId }))
        }
    }

    fun loadSavedCustomMixes(): List<CustomMix> = synchronized(lock) { readState().savedCustomMixes }

    fun loadCustomMixHistory(): List<CustomMix> = synchronized(lock) { readState().customMixHistory }

    fun pushCustomMixHistory(mix: CustomMix) {
        synchronized(lock) {
            val st = readState()
            val updated = (listOf(mix) + st.customMixHistory.filter { it.id != mix.id }).take(25)
            writeState(st.copy(customMixHistory = updated))
        }
    }

    fun saveCustomMix(mix: CustomMix) {
        synchronized(lock) {
            val st = readState()
            val savedMix = mix.copy(saved = true)
            val updated = (listOf(savedMix) + st.savedCustomMixes.filter { it.id != mix.id }).take(40)
            writeState(st.copy(savedCustomMixes = updated))
        }
    }

    fun deleteSavedCustomMix(id: String) {
        synchronized(lock) {
            val st = readState()
            writeState(st.copy(savedCustomMixes = st.savedCustomMixes.filter { it.id != id }))
        }
    }

    fun deleteCustomMixHistory(id: String) {
        synchronized(lock) {
            val st = readState()
            writeState(st.copy(customMixHistory = st.customMixHistory.filter { it.id != id }))
        }
    }

    fun loadTasteProfile(): TasteProfile = synchronized(lock) { readState().tasteProfile }

    fun saveTasteProfile(profile: TasteProfile) {
        synchronized(lock) {
            writeState(readState().copy(tasteProfile = profile))
        }
    }
}
