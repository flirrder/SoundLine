package com.soundline.mobile.ui

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.soundline.mobile.SoundlineApp
import com.soundline.mobile.audio.PlayerUiState
import com.soundline.mobile.audio.SoundlineAudioProcessor
import com.soundline.mobile.core.AppSettings
import com.soundline.mobile.core.Comment
import com.soundline.mobile.core.CustomMix
import com.soundline.mobile.core.EqPreset
import com.soundline.mobile.core.MixSection
import com.soundline.mobile.core.NetworkMode
import com.soundline.mobile.core.NetworkStatus
import com.soundline.mobile.core.OfflineTrackRecord
import com.soundline.mobile.core.PlaybackContext
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.StatsSnapshot
import com.soundline.mobile.core.Strings
import com.soundline.mobile.core.TasteProfile
import com.soundline.mobile.core.Track
import com.soundline.mobile.core.User
import com.soundline.mobile.network.TasteSourceConfig
import com.soundline.mobile.network.UserDetailData
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.UUID

enum class NavView {
    DISCOVER,
    MIXES,
    STREAM,
    MIXLAB,
    COLLECTION,
    LIKES,
    LIBRARY,
    HISTORY,
    OFFLINE,
    STATS,
    SEARCH,
    PLAYLIST,
    ARTIST,
    SETTINGS,
    ABOUT
}

data class CopyLikesUiState(
    val open: Boolean = false,
    val targetInput: String = "",
    val loading: Boolean = false,
    val error: String = "",
    val user: User? = null,
    val tracks: List<Track> = emptyList(),
    val pasting: Boolean = false,
    val pasteDone: Int = 0,
    val pasteTotal: Int = 0,
    val pasteAdded: Int = 0
)

data class MixLabUiState(
    val query: String = "",
    val seeds: List<Track> = emptyList(),
    val candidates: List<Track> = emptyList(),
    val candidatesLoading: Boolean = false,
    val loading: Boolean = false,
    val activeMix: CustomMix? = null,
    val savedMixes: List<CustomMix> = emptyList(),
    val mixHistory: List<CustomMix> = emptyList(),
    val railTab: String = "saved" // "saved" or "history"
)

data class SoundlineUiState(
    val currentView: NavView = NavView.DISCOVER,
    val canGoBack: Boolean = false,
    val settings: AppSettings = AppSettings(),
    val user: User? = null,
    val discoverLoading: Boolean = true,
    val mixSections: List<MixSection> = emptyList(),
    val chartTracks: List<Track> = emptyList(),
    val recentMixes: List<Playlist> = emptyList(),
    val streamTab: String = "wave", // "wave" or "following"
    val waveLoading: Boolean = false,
    val waveTracks: List<Track> = emptyList(),
    val waveBasis: String = "charts",
    val waveTasteArtists: List<String> = emptyList(),
    val waveTasteGenres: List<String> = emptyList(),
    val waveError: String = "",
    val tasteProfile: TasteProfile = TasteProfile(),
    val streamLoading: Boolean = false,
    val streamTracks: List<Track> = emptyList(),
    val streamPlaylists: List<Playlist> = emptyList(),
    val streamNextHref: String = "",
    val streamError: String = "",
    val mixLab: MixLabUiState = MixLabUiState(),
    val likesLoading: Boolean = false,
    val likesTracks: List<Track> = emptyList(),
    val likesNextHref: String = "",
    val likesFilter: String = "",
    val copyLikes: CopyLikesUiState = CopyLikesUiState(),
    val libraryLoading: Boolean = false,
    val libraryPlaylists: List<Playlist> = emptyList(),
    val pinnedPlaylists: List<Playlist> = emptyList(),
    val historyTracks: List<Track> = emptyList(),
    val historyFilter: String = "",
    val offlineRecords: List<OfflineTrackRecord> = emptyList(),
    val offlineFilter: String = "",
    val stats: StatsSnapshot = StatsSnapshot(),
    val artistPeriod: String = "all", // "all", "day", "week", "month"
    val searchQuery: String = "",
    val searchCategory: String = "tracks", // "tracks", "playlists", "albums", "users"
    val searchLoading: Boolean = false,
    val searchTracks: List<Track> = emptyList(),
    val searchPlaylists: List<Playlist> = emptyList(),
    val searchUsers: List<User> = emptyList(),
    val searchNextHref: String = "",
    val playlistDetailLoading: Boolean = false,
    val playlistDetail: Playlist? = null,
    val artistDetailLoading: Boolean = false,
    val artistDetail: UserDetailData? = null,
    val nowCommentsTrackId: Long = 0L,
    val nowComments: List<Comment> = emptyList(),
    val nowCommentsLoading: Boolean = false,
    val nowRelatedTrackId: Long = 0L,
    val nowRelatedTracks: List<Track> = emptyList(),
    val dislikedCount: Int = 0,
    val cacheBytes: Long = 0L,
    val networkStatus: NetworkStatus = NetworkStatus(),
    val nowPlayingOpen: Boolean = false,
    val dspSheetOpen: Boolean = false,
    val queueSheetOpen: Boolean = false,
    val authWebViewOpen: Boolean = false,
    val tokenDialogOpen: Boolean = false,
    val playlistModalTrack: Track? = null,
    val createPlaylistModalOpen: Boolean = false,
    val toastMessage: String? = null
)

class SoundlineViewModel(application: Application) : AndroidViewModel(application) {
    private val app = application as SoundlineApp
    private val client = app.soundCloudClient
    private val settingsStore = app.settingsStore
    private val sessionStore = app.sessionStore
    private val diskCache = app.diskCache
    private val audioProcessor = app.audioProcessor
    val playerController = app.playerController

    private val navStack = ArrayDeque<NavView>()
    private var pasteLikesJob: Job? = null

    private val _ui = MutableStateFlow(
        SoundlineUiState(
            settings = settingsStore.load(),
            pinnedPlaylists = sessionStore.loadPinnedPlaylists(),
            historyTracks = sessionStore.loadLocalHistory(),
            offlineRecords = sessionStore.loadOfflineTracks(),
            stats = sessionStore.loadStats(),
            dislikedCount = sessionStore.loadDislikedTrackIds().size,
            cacheBytes = diskCache.totalBytes(),
            tasteProfile = sessionStore.loadTasteProfile(),
            mixLab = MixLabUiState(
                savedMixes = sessionStore.loadSavedCustomMixes(),
                mixHistory = sessionStore.loadCustomMixHistory()
            )
        )
    )
    val ui: StateFlow<SoundlineUiState> = _ui.asStateFlow()
    val playerState: StateFlow<PlayerUiState> = playerController.state
    val positionFlow: StateFlow<Long> = playerController.positionFlow
    val spectrumFlow: StateFlow<FloatArray> = playerController.spectrumFlow

    init {
        playerController.onTrackPlayed = { track, ctx ->
            if (ctx != null && ctx.title.isNotEmpty() && (ctx.kind == "playlist" || ctx.kind == "mix" || ctx.kind == "album")) {
                val pl = Playlist(
                    id = ctx.id,
                    urn = ctx.urn,
                    title = ctx.title,
                    permalinkUrl = ctx.permalinkUrl,
                    artworkUrl = track.artworkUrl,
                    isMix = ctx.kind == "mix"
                )
                sessionStore.pushLocalMix(pl)
                sessionStore.recordMixStat(pl)
            }
            viewModelScope.launch {
                refreshLocalSnapshots()
                loadNowTrackExtras(track)
            }
        }
        playerController.onWaveNeedsMore = {
            loadWave(append = true)
        }

        viewModelScope.launch {
            app.bypassNetwork.status.collect { net ->
                _ui.value = _ui.value.copy(networkStatus = net)
            }
        }

        client.onSessionExpired = {
            viewModelScope.launch(Dispatchers.Main) {
                client.clearSession()
                clearWebViewOAuthCookies()
                _ui.value = _ui.value.copy(
                    user = null,
                    likesTracks = emptyList(),
                    libraryPlaylists = emptyList(),
                    streamTracks = emptyList(),
                    streamPlaylists = emptyList()
                )
            }
        }

        bootstrap()
    }

    private fun clearWebViewOAuthCookies() {
        runCatching {
            val cm = android.webkit.CookieManager.getInstance()
            val domains = listOf(
                "https://soundcloud.com",
                "https://m.soundcloud.com",
                "https://secure.soundcloud.com"
            )
            for (d in domains) {
                cm.setCookie(d, "oauth_token=; Max-Age=0; path=/; domain=.soundcloud.com")
                cm.setCookie(d, "oauth_token=; Max-Age=0; path=/")
            }
            cm.flush()
        }
    }

    private fun bootstrap() {
        viewModelScope.launch {
            // Pre-probe CDN & API in background so RU Auto-Bypass engages before parallel artwork loads time out
            launch(Dispatchers.IO) {
                app.bypassNetwork.runConnectivityCheck()
            }
            if (client.hasAuthToken()) {
                client.fetchMe().onSuccess { u ->
                    _ui.value = _ui.value.copy(user = u)
                    loadLikes()
                    loadLibraryPlaylists()
                }
            }
            loadDiscover()
            loadRecentMixes()
            loadHistory()
            loadWave(append = false)
        }
    }

    fun t(key: String): String = Strings.t(_ui.value.settings.language, key)

    fun showToast(msg: String) {
        _ui.value = _ui.value.copy(toastMessage = msg)
        viewModelScope.launch {
            delay(2600L)
            if (_ui.value.toastMessage == msg) {
                _ui.value = _ui.value.copy(toastMessage = null)
            }
        }
    }

    fun navigateTo(view: NavView, resetStack: Boolean = false) {
        val cur = _ui.value.currentView
        if (resetStack) {
            navStack.clear()
        } else if (cur != view) {
            navStack.addLast(cur)
        }
        _ui.value = _ui.value.copy(
            currentView = view,
            canGoBack = navStack.isNotEmpty(),
            nowPlayingOpen = false
        )
        when (view) {
            NavView.DISCOVER, NavView.MIXES -> if (_ui.value.mixSections.isEmpty()) loadDiscover()
            NavView.STREAM -> {
                if (_ui.value.streamTab == "wave" && _ui.value.waveTracks.isEmpty()) loadWave(false)
                if (_ui.value.streamTab == "following" && _ui.value.streamTracks.isEmpty()) loadStream(false)
            }
            NavView.LIKES -> if (_ui.value.user != null && _ui.value.likesTracks.isEmpty()) loadLikes()
            NavView.LIBRARY -> if (_ui.value.user != null && _ui.value.libraryPlaylists.isEmpty()) loadLibraryPlaylists()
            NavView.HISTORY -> loadHistory()
            NavView.OFFLINE -> refreshLocalSnapshots()
            NavView.STATS -> refreshLocalSnapshots()
            else -> Unit
        }
    }

    fun navigateBack(): Boolean {
        if (_ui.value.nowPlayingOpen) {
            _ui.value = _ui.value.copy(nowPlayingOpen = false)
            return true
        }
        val prev = navStack.removeLastOrNull() ?: return false
        _ui.value = _ui.value.copy(currentView = prev, canGoBack = navStack.isNotEmpty())
        return true
    }

    fun setNowPlayingOpen(open: Boolean) {
        _ui.value = _ui.value.copy(nowPlayingOpen = open)
        if (open) {
            playerState.value.nowPlaying?.let { tr ->
                viewModelScope.launch { loadNowTrackExtras(tr) }
            }
        }
    }

    fun setDspSheetOpen(open: Boolean) {
        _ui.value = _ui.value.copy(dspSheetOpen = open)
    }

    fun setQueueSheetOpen(open: Boolean) {
        _ui.value = _ui.value.copy(queueSheetOpen = open)
    }

    fun setAuthWebViewOpen(open: Boolean) {
        _ui.value = _ui.value.copy(authWebViewOpen = open)
    }

    fun setTokenDialogOpen(open: Boolean) {
        _ui.value = _ui.value.copy(tokenDialogOpen = open)
    }

    fun openAddToPlaylistModal(track: Track) {
        if (_ui.value.user != null && _ui.value.libraryPlaylists.isEmpty()) {
            loadLibraryPlaylists()
        }
        _ui.value = _ui.value.copy(playlistModalTrack = track)
    }

    fun closePlaylistModal() {
        _ui.value = _ui.value.copy(playlistModalTrack = null, createPlaylistModalOpen = false)
    }

    fun openCreatePlaylistModal() {
        _ui.value = _ui.value.copy(createPlaylistModalOpen = true)
    }

    fun signInWithToken(token: String) {
        val clean = token.trim().removePrefix("OAuth ").trim()
        if (clean.isEmpty()) return
        client.setSession(clean)
        viewModelScope.launch {
            client.fetchMe().onSuccess { u ->
                _ui.value = _ui.value.copy(
                    user = u,
                    tokenDialogOpen = false,
                    authWebViewOpen = false
                )
                loadDiscover(forceRefresh = true)
                loadLikes()
                loadLibraryPlaylists()
                loadWave(append = false, forceRefresh = true)
            }.onFailure { err ->
                if (err.message == "Session expired") {
                    client.clearSession()
                    clearWebViewOAuthCookies()
                }
                showToast(err.message ?: "Auth error")
            }
        }
    }

    fun signOut() {
        client.clearSession()
        clearWebViewOAuthCookies()
        _ui.value = _ui.value.copy(
            user = null,
            likesTracks = emptyList(),
            libraryPlaylists = emptyList(),
            streamTracks = emptyList(),
            streamPlaylists = emptyList()
        )
        loadDiscover(forceRefresh = true)
    }

    fun loadDiscover(forceRefresh: Boolean = false) {
        viewModelScope.launch {
            _ui.value = _ui.value.copy(discoverLoading = _ui.value.mixSections.isEmpty() || forceRefresh)
            val res = client.fetchDiscover(forceRefresh)
            _ui.value = _ui.value.copy(
                discoverLoading = false,
                mixSections = res.mixSections,
                chartTracks = res.chartTracks,
                cacheBytes = diskCache.totalBytes()
            )
            loadRecentMixes()
        }
    }

    fun loadRecentMixes() {
        viewModelScope.launch {
            val mixes = client.fetchRecentMixes()
            _ui.value = _ui.value.copy(recentMixes = mixes)
        }
    }

    fun switchStreamTab(tab: String) {
        _ui.value = _ui.value.copy(streamTab = tab)
        if (tab == "wave" && _ui.value.waveTracks.isEmpty()) loadWave(false)
        if (tab == "following" && _ui.value.user != null && _ui.value.streamTracks.isEmpty()) loadStream(false)
    }

    fun loadWave(append: Boolean = false, forceRefresh: Boolean = false, seedTrackId: Long = 0L) {
        viewModelScope.launch {
            _ui.value = _ui.value.copy(waveLoading = true, waveError = "")
            val exclude = if (append) _ui.value.waveTracks.map { it.id } else emptyList()
            val seed = if (seedTrackId > 0L) seedTrackId else (playerState.value.nowPlaying?.id ?: 0L)
            val batch = client.fetchWaveBatch(exclude, seed, forceRefresh)
            val nextTracks = if (append) {
                (_ui.value.waveTracks + batch.tracks).distinctBy { it.id }
            } else {
                batch.tracks
            }
            if (append && playerState.value.playbackContext?.kind == "wave") {
                playerController.appendToQueue(batch.tracks)
            }
            _ui.value = _ui.value.copy(
                waveLoading = false,
                waveTracks = nextTracks,
                waveBasis = batch.basis,
                waveTasteArtists = batch.tasteArtists,
                waveTasteGenres = batch.tasteGenres,
                waveError = batch.error,
                tasteProfile = sessionStore.loadTasteProfile()
            )
        }
    }

    fun startOrToggleWave() {
        val ctx = playerState.value.playbackContext
        if (ctx?.kind == "wave") {
            playerController.togglePlayPause()
        } else if (_ui.value.waveTracks.isNotEmpty()) {
            playerController.playTracks(
                _ui.value.waveTracks,
                0,
                PlaybackContext(kind = "wave", title = t("waveTitle"))
            )
        } else {
            viewModelScope.launch {
                _ui.value = _ui.value.copy(waveLoading = true)
                val batch = client.fetchWaveBatch(emptyList(), playerState.value.nowPlaying?.id ?: 0L, forceRefresh = true)
                _ui.value = _ui.value.copy(
                    waveLoading = false,
                    waveTracks = batch.tracks,
                    waveBasis = batch.basis,
                    waveTasteArtists = batch.tasteArtists,
                    waveTasteGenres = batch.tasteGenres
                )
                if (batch.tracks.isNotEmpty()) {
                    playerController.playTracks(batch.tracks, 0, PlaybackContext(kind = "wave", title = t("waveTitle")))
                }
            }
        }
    }

    fun loadStream(forceRefresh: Boolean = false, nextHref: String = "") {
        if (_ui.value.user == null) return
        viewModelScope.launch {
            _ui.value = _ui.value.copy(streamLoading = true, streamError = "")
            client.fetchStream(nextHref, forceRefresh).onSuccess { fc ->
                val tracks = if (nextHref.isEmpty()) fc.tracks else (_ui.value.streamTracks + fc.tracks).distinctBy { it.id }
                val playlists = if (nextHref.isEmpty()) fc.playlists else (_ui.value.streamPlaylists + fc.playlists)
                _ui.value = _ui.value.copy(
                    streamLoading = false,
                    streamTracks = tracks,
                    streamPlaylists = playlists,
                    streamNextHref = fc.nextHref
                )
            }.onFailure { err ->
                _ui.value = _ui.value.copy(streamLoading = false, streamError = err.message ?: "Error")
            }
        }
    }

    fun loadLikes(nextHref: String = "") {
        if (_ui.value.user == null) return
        viewModelScope.launch {
            _ui.value = _ui.value.copy(likesLoading = true)
            client.fetchLikes(nextHref).onSuccess { fc ->
                val list = if (nextHref.isEmpty()) fc.tracks else (_ui.value.likesTracks + fc.tracks).distinctBy { it.id }
                _ui.value = _ui.value.copy(likesLoading = false, likesTracks = list, likesNextHref = fc.nextHref)
            }.onFailure {
                _ui.value = _ui.value.copy(likesLoading = false)
            }
        }
    }

    fun toggleCopyLikesOpen() {
        val cur = _ui.value.copyLikes
        _ui.value = _ui.value.copy(copyLikes = cur.copy(open = !cur.open))
    }

    fun updateCopyLikesTarget(target: String) {
        _ui.value = _ui.value.copy(copyLikes = _ui.value.copyLikes.copy(targetInput = target))
    }

    fun fetchCopyLikes(targetOverride: String? = null) {
        val target = (targetOverride ?: _ui.value.copyLikes.targetInput).trim()
        if (target.isEmpty()) return
        if (targetOverride != null) {
            navigateTo(NavView.LIKES)
        }
        viewModelScope.launch {
            _ui.value = _ui.value.copy(
                copyLikes = _ui.value.copyLikes.copy(open = true, targetInput = target, loading = true, error = "")
            )
            val res = client.fetchUserLikesByQuery(target)
            _ui.value = _ui.value.copy(
                copyLikes = _ui.value.copyLikes.copy(
                    loading = false,
                    user = res.user.takeIf { it.id > 0L },
                    tracks = res.tracks,
                    error = res.error
                )
            )
        }
    }

    fun pasteCopiedLikes() {
        val fresh = _ui.value.copyLikes.tracks.filter { !it.liked }
        if (fresh.isEmpty()) return
        pasteLikesJob?.cancel()
        pasteLikesJob = viewModelScope.launch {
            var done = 0
            var added = 0
            val total = fresh.size
            _ui.value = _ui.value.copy(
                copyLikes = _ui.value.copyLikes.copy(pasting = true, pasteDone = 0, pasteTotal = total, pasteAdded = 0)
            )
            for (tr in fresh) {
                if (client.setTrackLike(tr.id, true)) added++
                done++
                val updatedList = _ui.value.copyLikes.tracks.map { if (it.id == tr.id) it.copy(liked = true) else it }
                _ui.value = _ui.value.copy(
                    copyLikes = _ui.value.copyLikes.copy(
                        tracks = updatedList,
                        pasteDone = done,
                        pasteAdded = added
                    )
                )
                delay(180L)
            }
            _ui.value = _ui.value.copy(copyLikes = _ui.value.copyLikes.copy(pasting = false))
            loadLikes()
        }
    }

    fun cancelPasteCopiedLikes() {
        pasteLikesJob?.cancel()
        _ui.value = _ui.value.copy(copyLikes = _ui.value.copyLikes.copy(pasting = false))
    }

    fun clearCopyLikes() {
        _ui.value = _ui.value.copy(
            copyLikes = _ui.value.copyLikes.copy(user = null, tracks = emptyList(), error = "", pasteDone = 0, pasteTotal = 0, pasteAdded = 0)
        )
    }

    fun loadLibraryPlaylists() {
        if (_ui.value.user == null) return
        viewModelScope.launch {
            _ui.value = _ui.value.copy(libraryLoading = true)
            client.fetchLibraryPlaylists().onSuccess { pls ->
                _ui.value = _ui.value.copy(libraryLoading = false, libraryPlaylists = pls)
            }.onFailure {
                _ui.value = _ui.value.copy(libraryLoading = false)
            }
        }
    }

    fun loadHistory() {
        viewModelScope.launch {
            val tracks = client.fetchPlayHistory()
            _ui.value = _ui.value.copy(historyTracks = tracks)
        }
    }

    fun clearHistory() {
        sessionStore.clearLocalHistory()
        _ui.value = _ui.value.copy(historyTracks = emptyList())
    }

    fun setLikesFilter(q: String) { _ui.value = _ui.value.copy(likesFilter = q) }
    fun setHistoryFilter(q: String) { _ui.value = _ui.value.copy(historyFilter = q) }
    fun setOfflineFilter(q: String) { _ui.value = _ui.value.copy(offlineFilter = q) }

    fun togglePinPlaylist(pl: Playlist) {
        sessionStore.togglePinnedPlaylist(pl)
        _ui.value = _ui.value.copy(pinnedPlaylists = sessionStore.loadPinnedPlaylists())
    }

    fun isPlaylistPinned(pl: Playlist): Boolean = sessionStore.isPlaylistPinned(pl.id, pl.urn)

    fun openPlaylist(pl: Playlist) {
        navigateTo(NavView.PLAYLIST)
        if (pl.urn.startsWith("local:custom_mix:")) {
            val found = (_ui.value.mixLab.savedMixes + _ui.value.mixLab.mixHistory + listOfNotNull(_ui.value.mixLab.activeMix))
                .firstOrNull { "local:custom_mix:${it.id}" == pl.urn }
            if (found != null) {
                _ui.value = _ui.value.copy(
                    playlistDetailLoading = false,
                    playlistDetail = pl.copy(tracks = found.tracks, trackCount = found.tracks.size)
                )
                return
            }
        }
        viewModelScope.launch {
            _ui.value = _ui.value.copy(playlistDetailLoading = true, playlistDetail = pl)
            client.fetchPlaylistDetail(pl.id, pl.urn, pl.permalinkUrl).onSuccess { full ->
                _ui.value = _ui.value.copy(playlistDetailLoading = false, playlistDetail = full)
            }.onFailure {
                _ui.value = _ui.value.copy(playlistDetailLoading = false)
            }
        }
    }

    fun playPlaylistNow(pl: Playlist, shuffle: Boolean = false) {
        val ctxKind = if (pl.isMix) "mix" else if (pl.isAlbum) "album" else "playlist"
        val ctx = PlaybackContext(kind = ctxKind, id = pl.id, urn = pl.urn, title = pl.title, permalinkUrl = pl.permalinkUrl)
        if (pl.tracks.isNotEmpty() && pl.stubTrackIds.isEmpty()) {
            val list = if (shuffle) pl.tracks.shuffled() else pl.tracks
            playerController.playTracks(list, 0, ctx)
            return
        }
        viewModelScope.launch {
            client.fetchPlaylistDetail(pl.id, pl.urn, pl.permalinkUrl).onSuccess { full ->
                if (full.tracks.isNotEmpty()) {
                    val list = if (shuffle) full.tracks.shuffled() else full.tracks
                    playerController.playTracks(list, 0, ctx)
                }
            }
        }
    }

    fun openArtist(userId: Long) {
        if (userId <= 0L) return
        navigateTo(NavView.ARTIST)
        viewModelScope.launch {
            _ui.value = _ui.value.copy(artistDetailLoading = true, artistDetail = null)
            val data = client.fetchUserDetail(userId)
            _ui.value = _ui.value.copy(artistDetailLoading = false, artistDetail = data)
        }
    }

    fun setArtistPeriod(period: String) {
        _ui.value = _ui.value.copy(artistPeriod = period)
    }

    fun getSelfPeriodStats(period: String): StatsSnapshot {
        val nowSec = System.currentTimeMillis() / 1000L
        val since = when (period) {
            "day" -> nowSec - 86400L
            "week" -> nowSec - 7L * 86400L
            "month" -> nowSec - 30L * 86400L
            else -> 0L
        }
        return sessionStore.loadStats(since)
    }

    fun performSearch(query: String, category: String = _ui.value.searchCategory) {
        val clean = query.trim()
        _ui.value = _ui.value.copy(searchQuery = clean, searchCategory = category)
        if (clean.isEmpty()) {
            _ui.value = _ui.value.copy(searchTracks = emptyList(), searchPlaylists = emptyList(), searchUsers = emptyList(), searchNextHref = "")
            return
        }
        viewModelScope.launch {
            _ui.value = _ui.value.copy(searchLoading = true)
            client.search(clean, category).onSuccess { fc ->
                _ui.value = _ui.value.copy(
                    searchLoading = false,
                    searchTracks = fc.tracks,
                    searchPlaylists = fc.playlists,
                    searchUsers = fc.users,
                    searchNextHref = fc.nextHref
                )
            }.onFailure {
                _ui.value = _ui.value.copy(searchLoading = false)
            }
        }
    }

    // MixLab
    fun setMixLabQuery(q: String) {
        _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(query = q))
    }

    fun setMixLabRailTab(tab: String) {
        _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(railTab = tab))
    }

    fun findMixLabCandidates() {
        val q = _ui.value.mixLab.query.trim()
        if (q.isEmpty()) return
        viewModelScope.launch {
            _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(candidatesLoading = true))
            val tracks = client.search(q, "tracks").getOrNull()?.tracks.orEmpty().filter { it.isPlayable }.take(8)
            _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(candidatesLoading = false, candidates = tracks))
        }
    }

    fun toggleMixLabSeed(track: Track) {
        val cur = _ui.value.mixLab.seeds
        val next = if (cur.any { it.id == track.id }) {
            cur.filterNot { it.id == track.id }
        } else {
            (cur + track).take(12)
        }
        _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(seeds = next))
    }

    fun buildMixLab(shuffleOrder: Boolean = false, overrideSeed: Track? = null) {
        if (overrideSeed != null) {
            _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(seeds = listOf(overrideSeed), query = overrideSeed.title))
        }
        val ml = _ui.value.mixLab
        val seedIds = ml.seeds.map { it.id }
        val q = ml.query.trim()
        if (seedIds.isEmpty() && q.isEmpty()) return
        viewModelScope.launch {
            _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(loading = true, candidates = emptyList()))
            val excludeIds = if (shuffleOrder) ml.activeMix?.tracks?.map { it.id }.orEmpty() else emptyList()
            val res = client.buildTrackStyleMix(seedIds, q, 28, excludeIds, shuffleOrder)
            if (res.tracks.isEmpty()) {
                _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(loading = false))
                showToast(res.error.ifEmpty { t("noResults") })
                return@launch
            }
            val title = when {
                res.seeds.size == 1 -> "${res.seeds[0].title} · Mix"
                res.seeds.size > 1 -> "${res.seeds[0].title} + ${res.seeds.size - 1} · Mix"
                else -> "${res.resolvedQuery} · Mix"
            }
            val mix = CustomMix(
                id = UUID.randomUUID().toString(),
                title = title,
                query = res.resolvedQuery,
                seeds = res.seeds,
                tracks = res.tracks,
                createdAtSec = System.currentTimeMillis() / 1000L,
                saved = false
            )
            sessionStore.pushCustomMixHistory(mix)
            _ui.value = _ui.value.copy(
                mixLab = _ui.value.mixLab.copy(
                    loading = false,
                    seeds = res.seeds,
                    activeMix = mix,
                    mixHistory = sessionStore.loadCustomMixHistory()
                )
            )
        }
    }

    fun openCustomMix(mix: CustomMix) {
        _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(activeMix = mix, seeds = mix.seeds))
    }

    fun playCustomMix(mix: CustomMix, startIndex: Int = 0, shuffle: Boolean = false) {
        val list = if (shuffle) mix.tracks.shuffled() else mix.tracks
        playerController.playTracks(
            list,
            startIndex,
            PlaybackContext(kind = "mix", urn = "local:custom_mix:${mix.id}", title = mix.title)
        )
    }

    fun toggleSaveCustomMix(mix: CustomMix) {
        val isSaved = _ui.value.mixLab.savedMixes.any { it.id == mix.id }
        if (isSaved) {
            sessionStore.deleteSavedCustomMix(mix.id)
        } else {
            sessionStore.saveCustomMix(mix)
        }
        val saved = sessionStore.loadSavedCustomMixes()
        val active = _ui.value.mixLab.activeMix?.let { cur ->
            if (cur.id == mix.id) cur.copy(saved = !isSaved) else cur
        }
        _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(savedMixes = saved, activeMix = active))
    }

    fun deleteCustomMixHistory(id: String) {
        sessionStore.deleteCustomMixHistory(id)
        _ui.value = _ui.value.copy(mixLab = _ui.value.mixLab.copy(mixHistory = sessionStore.loadCustomMixHistory()))
    }

    // Track actions
    fun toggleTrackLike(track: Track) {
        if (_ui.value.user == null) {
            setAuthWebViewOpen(true)
            return
        }
        val next = !track.liked
        viewModelScope.launch {
            if (client.setTrackLike(track.id, next)) {
                playerController.markTrackLiked(track.id, next)
                fun patch(list: List<Track>) = list.map { if (it.id == track.id) it.copy(liked = next) else it }
                _ui.value = _ui.value.copy(
                    chartTracks = patch(_ui.value.chartTracks),
                    waveTracks = patch(_ui.value.waveTracks),
                    streamTracks = patch(_ui.value.streamTracks),
                    historyTracks = patch(_ui.value.historyTracks),
                    searchTracks = patch(_ui.value.searchTracks),
                    nowRelatedTracks = patch(_ui.value.nowRelatedTracks),
                    likesTracks = if (next) _ui.value.likesTracks else _ui.value.likesTracks.filterNot { it.id == track.id }
                )
            }
        }
    }

    fun dislikeTrack(track: Track) {
        if (track.id <= 0L) return
        sessionStore.setTrackDisliked(track.id, true)
        _ui.value = _ui.value.copy(
            waveTracks = _ui.value.waveTracks.filterNot { it.id == track.id },
            dislikedCount = sessionStore.loadDislikedTrackIds().size
        )
        if (playerState.value.nowPlaying?.id == track.id) {
            playerController.nextTrack(autoAdvance = false)
        }
    }

    fun toggleArtistFollow(artistId: Long) {
        if (_ui.value.user == null || artistId <= 0L) {
            if (_ui.value.user == null) setAuthWebViewOpen(true)
            return
        }
        val next = !client.isArtistFollowedLocal(artistId)
        viewModelScope.launch {
            if (client.setArtistFollowed(artistId, next)) {
                val curArtist = _ui.value.artistDetail
                if (curArtist != null && curArtist.user.id == artistId) {
                    _ui.value = _ui.value.copy(
                        artistDetail = curArtist.copy(user = curArtist.user.copy(followed = next))
                    )
                }
            }
        }
    }

    fun toggleTrackRepost(track: Track) {
        if (_ui.value.user == null || track.id <= 0L) {
            if (_ui.value.user == null) setAuthWebViewOpen(true)
            return
        }
        val next = !track.reposted
        viewModelScope.launch {
            if (client.setTrackReposted(track.id, next)) {
                showToast(if (next) t("repostedBtn") else t("repostBtn"))
            }
        }
    }

    fun toggleOfflineTrack(track: Track) {
        if (track.id <= 0L) return
        viewModelScope.launch {
            if (track.offlineCached || client.isTrackOfflineLocal(track.id)) {
                sessionStore.removeOfflineTrack(track.id)
                client.refreshOfflineIds()
                showToast(t("removeOfflineBtn"))
            } else {
                showToast(t("offlineSaveBtn") + "...")
                client.downloadTrackToOffline(track).onSuccess {
                    showToast(t("offlineSavedBtn"))
                }.onFailure {
                    showToast(it.message ?: "Download failed")
                }
            }
            refreshLocalSnapshots()
        }
    }

    fun startTrackStation(track: Track) {
        if (track.id <= 0L) return
        viewModelScope.launch {
            val related = client.fetchRelatedTracks(track.id)
            val list = listOf(track) + related.filter { it.id != track.id }
            playerController.playTracks(
                list,
                0,
                PlaybackContext(kind = "mix", title = "${t("stationMixLabel")}: ${track.title}")
            )
        }
    }

    fun addTrackToPlaylist(pl: Playlist, track: Track) {
        viewModelScope.launch {
            val detail = client.fetchPlaylistDetail(pl.id, pl.urn, pl.permalinkUrl).getOrNull() ?: pl
            val ids = (detail.tracks.map { it.id } + track.id).distinct()
            client.updatePlaylistTracks(detail.id, ids).onSuccess {
                loadLibraryPlaylists()
                closePlaylistModal()
                showToast("${track.title} → ${pl.title}")
            }
        }
    }

    fun removeTrackFromPlaylist(pl: Playlist, trackId: Long) {
        viewModelScope.launch {
            val ids = pl.tracks.map { it.id }.filter { it != trackId }
            client.updatePlaylistTracks(pl.id, ids).onSuccess { updated ->
                _ui.value = _ui.value.copy(playlistDetail = updated)
                loadLibraryPlaylists()
            }
        }
    }

    fun createPlaylist(title: String, isPublic: Boolean, initialTrack: Track? = null) {
        val clean = title.trim()
        if (clean.isEmpty()) return
        viewModelScope.launch {
            val ids = if (initialTrack != null && initialTrack.id > 0L) listOf(initialTrack.id) else emptyList()
            client.createPlaylist(clean, isPublic, ids).onSuccess {
                loadLibraryPlaylists()
                closePlaylistModal()
                showToast(clean)
            }
        }
    }

    fun deletePlaylist(pl: Playlist) {
        viewModelScope.launch {
            if (client.deletePlaylist(pl.id)) {
                loadLibraryPlaylists()
                navigateBack()
            }
        }
    }

    fun postComment(trackId: Long, body: String, timestampMs: Long) {
        val clean = body.trim()
        if (clean.isEmpty()) return
        viewModelScope.launch {
            client.postTrackComment(trackId, clean, timestampMs).onSuccess { created ->
                _ui.value = _ui.value.copy(nowComments = listOf(created) + _ui.value.nowComments)
            }
        }
    }

    fun deleteComment(commentId: Long) {
        viewModelScope.launch {
            if (client.deleteTrackComment(commentId)) {
                _ui.value = _ui.value.copy(nowComments = _ui.value.nowComments.filterNot { it.id == commentId })
            }
        }
    }

    private suspend fun loadNowTrackExtras(track: Track) {
        if (track.id <= 0L) return
        if (_ui.value.nowCommentsTrackId != track.id) {
            _ui.value = _ui.value.copy(nowCommentsTrackId = track.id, nowCommentsLoading = true, nowComments = emptyList())
            val cc = client.fetchTrackComments(track.id).getOrNull()
            _ui.value = _ui.value.copy(nowCommentsLoading = false, nowComments = cc?.comments.orEmpty())
        }
        if (_ui.value.nowRelatedTrackId != track.id) {
            val rel = client.fetchRelatedTracks(track.id)
            _ui.value = _ui.value.copy(nowRelatedTrackId = track.id, nowRelatedTracks = rel)
        }
    }

    // Settings & DSP
    fun updateSettings(transform: (AppSettings) -> AppSettings) {
        val prev = _ui.value.settings
        val next = transform(prev)
        settingsStore.save(next)
        _ui.value = _ui.value.copy(settings = next)

        if (prev.volume != next.volume || prev.muted != next.muted ||
            prev.playbackSpeed != next.playbackSpeed || prev.preservePitch != next.preservePitch ||
            prev.crossfadeSeconds != next.crossfadeSeconds
        ) {
            playerController.applySettings(next)
        }
        if (prev.boostPercent != next.boostPercent) audioProcessor.setBoostPercent(next.boostPercent)
        if (prev.reverbPercent != next.reverbPercent) audioProcessor.setReverbPercent(next.reverbPercent)
        if (prev.normalizeVolume != next.normalizeVolume) audioProcessor.setNormalizeEnabled(next.normalizeVolume)
        if (prev.eqPreset != next.eqPreset) audioProcessor.setPreset(EqPreset.fromId(next.eqPreset))
        if (prev.eqBandsDb != next.eqBandsDb && next.eqPreset == "custom") {
            audioProcessor.setBandsDb(next.eqBandsDb, markCustom = false)
        }
        if (prev.networkMode != next.networkMode || prev.customProxy != next.customProxy) {
            app.bypassNetwork.configure(NetworkMode.fromId(next.networkMode), next.customProxy)
        }
        if (prev.tasteUseLikes != next.tasteUseLikes || prev.tasteUseHistory != next.tasteUseHistory ||
            prev.tasteUseStats != next.tasteUseStats || prev.tasteUseMixes != next.tasteUseMixes
        ) {
            client.tasteConfig = TasteSourceConfig(
                useLikes = next.tasteUseLikes,
                useHistory = next.tasteUseHistory,
                useStats = next.tasteUseStats,
                useMixes = next.tasteUseMixes
            )
        }
    }

    fun selectEqPreset(preset: EqPreset) {
        val bands = if (preset == EqPreset.CUSTOM) _ui.value.settings.eqBandsDb else SoundlineAudioProcessor.presetBands(preset).toList()
        updateSettings { it.copy(eqPreset = preset.id, eqBandsDb = bands) }
        audioProcessor.setPreset(preset)
    }

    fun setEqBandDb(index: Int, db: Float) {
        val bands = _ui.value.settings.eqBandsDb.toMutableList()
        if (index in bands.indices) {
            bands[index] = db.coerceIn(-12f, 12f)
            updateSettings { it.copy(eqPreset = "custom", eqBandsDb = bands) }
            audioProcessor.setBandsDb(bands, markCustom = true)
        }
    }

    fun resetDsp() {
        val flat = List(10) { 0f }
        updateSettings {
            it.copy(
                eqPreset = "default",
                eqBandsDb = flat,
                boostPercent = 100,
                reverbPercent = 0,
                playbackSpeed = 1.0f,
                preservePitch = true,
                crossfadeSeconds = 0,
                normalizeVolume = false
            )
        }
        audioProcessor.setPreset(EqPreset.DEFAULT)
    }

    fun getDspChainSummary(): String {
        val s = _ui.value.settings
        val presetName = when (s.eqPreset) {
            "voice" -> t("eqVoice")
            "bass" -> t("eqBass")
            "club" -> t("eqClub")
            "custom" -> t("eqCustom")
            else -> t("eqDefault")
        }
        val speedStr = String.format(java.util.Locale.US, "%.2fx", s.playbackSpeed)
        return "$presetName · $speedStr · ${s.boostPercent}%"
    }

    fun checkNetwork() {
        viewModelScope.launch(Dispatchers.IO) {
            app.bypassNetwork.runConnectivityCheck()
        }
    }

    fun clearCache() {
        viewModelScope.launch(Dispatchers.IO) {
            diskCache.clear()
            withContext(Dispatchers.Main) {
                _ui.value = _ui.value.copy(cacheBytes = 0L)
            }
        }
    }

    fun clearDisliked() {
        sessionStore.clearDislikedTracks()
        _ui.value = _ui.value.copy(dislikedCount = 0)
    }

    fun clearStats() {
        sessionStore.clearStats()
        _ui.value = _ui.value.copy(stats = StatsSnapshot())
    }

    fun openLocalAudioFile(uri: Uri) {
        playerController.playLocalUri(uri)
    }

    private fun refreshLocalSnapshots() {
        _ui.value = _ui.value.copy(
            historyTracks = sessionStore.loadLocalHistory(),
            offlineRecords = sessionStore.loadOfflineTracks(),
            stats = sessionStore.loadStats(),
            dislikedCount = sessionStore.loadDislikedTrackIds().size,
            cacheBytes = diskCache.totalBytes(),
            pinnedPlaylists = sessionStore.loadPinnedPlaylists()
        )
    }
}
