package com.soundline.mobile.audio

import android.content.ComponentName
import android.content.Context
import android.net.Uri
import android.provider.OpenableColumns
import androidx.core.content.ContextCompat
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.PlaybackParameters
import androidx.media3.common.Player
import androidx.media3.session.MediaController
import androidx.media3.session.SessionToken
import com.soundline.mobile.core.AppSettings
import com.soundline.mobile.core.PlaybackContext
import com.soundline.mobile.core.PlaybackQueue
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.RepeatMode
import com.soundline.mobile.core.SessionStore
import com.soundline.mobile.core.Track
import com.soundline.mobile.core.Transcoding
import com.soundline.mobile.network.ResolvedStream
import com.soundline.mobile.network.SoundCloudClient
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.abs

data class PlayerUiState(
    val nowPlaying: Track? = null,
    val isPlaying: Boolean = false,
    val isBuffering: Boolean = false,
    val durationMs: Long = 0L,
    val codecLabel: String = "",
    val shuffle: Boolean = false,
    val repeatMode: RepeatMode = RepeatMode.OFF,
    val queue: List<Track> = emptyList(),
    val queueIndex: Int = -1,
    val playbackContext: PlaybackContext? = null,
    val waveform: List<Float> = emptyList(),
    val errorMessage: String? = null
)

class PlayerController(
    private val context: Context,
    private val client: SoundCloudClient,
    private val sessionStore: SessionStore,
    private val audioProcessor: SoundlineAudioProcessor
) {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private val queue = PlaybackQueue()

    private var mediaController: MediaController? = null
    private var resolveJob: Job? = null
    private var progressJob: Job? = null
    private var currentTrackGeneration = 0L
    private var streamRetryCount = 0
    private var spectrumObserverCount = 0
    private var pendingResumePosMs = 0L

    private val _state = MutableStateFlow(PlayerUiState())
    val state: StateFlow<PlayerUiState> = _state.asStateFlow()

    private val _positionFlow = MutableStateFlow(0L)
    val positionFlow: StateFlow<Long> = _positionFlow.asStateFlow()

    private val _spectrumFlow = MutableStateFlow(FloatArray(SoundlineAudioProcessor.SPECTRUM_BINS))
    val spectrumFlow: StateFlow<FloatArray> = _spectrumFlow.asStateFlow()

    var onTrackPlayed: ((Track, PlaybackContext?) -> Unit)? = null
    var onWaveNeedsMore: (() -> Unit)? = null

    @Volatile
    private var masterVolume: Float = 0.85f

    @Volatile
    private var muted: Boolean = false

    @Volatile
    private var playbackSpeed: Float = 1.0f

    @Volatile
    private var preservePitch: Boolean = true

    @Volatile
    private var crossfadeSeconds: Int = 0

    fun connect() {
        val token = SessionToken(context, ComponentName(context, PlaybackService::class.java))
        val future = MediaController.Builder(context, token).buildAsync()
        future.addListener({
            val controller = runCatching { future.get() }.getOrNull() ?: return@addListener
            mediaController = controller
            applyPlayerAudioSettings()
            controller.addListener(object : Player.Listener {
                override fun onIsPlayingChanged(isPlaying: Boolean) {
                    _state.value = _state.value.copy(isPlaying = isPlaying)
                }

                override fun onPositionDiscontinuity(
                    oldPosition: Player.PositionInfo,
                    newPosition: Player.PositionInfo,
                    reason: Int
                ) {
                    _positionFlow.value = newPosition.positionMs.coerceAtLeast(0L)
                }

                override fun onPlaybackStateChanged(playbackState: Int) {
                    when (playbackState) {
                        Player.STATE_BUFFERING -> {
                            _state.value = _state.value.copy(isBuffering = true)
                        }
                        Player.STATE_READY -> {
                            val dur = controller.duration.takeIf { it > 0 } ?: _state.value.durationMs
                            _state.value = _state.value.copy(isBuffering = false, durationMs = dur)
                        }
                        Player.STATE_ENDED -> {
                            _state.value = _state.value.copy(isBuffering = false, isPlaying = false)
                            handleTrackEnded()
                        }
                        else -> Unit
                    }
                }

                override fun onPlayerError(error: PlaybackException) {
                    val track = _state.value.nowPlaying
                    val resumeAt = maxOf(controller.currentPosition.coerceAtLeast(0L), _positionFlow.value)
                    if (track != null && !track.isLocalFile && streamRetryCount < 2) {
                        streamRetryCount++
                        _state.value = _state.value.copy(isBuffering = true, errorMessage = null)
                        scope.launch {
                            delay(600L * streamRetryCount)
                            if (track.id == _state.value.nowPlaying?.id) {
                                startTrack(track, resumePositionMs = resumeAt, isRetry = true)
                            }
                        }
                        return
                    }
                    if (track != null && queue.size() > 1) {
                        nextTrack(autoAdvance = true)
                        return
                    }
                    _state.value = _state.value.copy(
                        isBuffering = false,
                        isPlaying = false,
                        errorMessage = error.localizedMessage ?: "Playback error"
                    )
                }
            })
            startProgressLoop()
        }, ContextCompat.getMainExecutor(context))
    }

    fun setSpectrumObserved(observed: Boolean) {
        spectrumObserverCount = if (observed) {
            spectrumObserverCount + 1
        } else {
            (spectrumObserverCount - 1).coerceAtLeast(0)
        }
        if (spectrumObserverCount == 0) {
            _spectrumFlow.value = FloatArray(SoundlineAudioProcessor.SPECTRUM_BINS)
        }
    }

    fun applySettings(s: AppSettings) {
        masterVolume = s.volume.coerceIn(0f, 1f)
        muted = s.muted
        playbackSpeed = s.playbackSpeed.coerceIn(0.5f, 1.5f)
        preservePitch = s.preservePitch
        crossfadeSeconds = s.crossfadeSeconds.coerceIn(0, 8)
        applyPlayerAudioSettings()
    }

    private fun applyPlayerAudioSettings() {
        val mc = mediaController ?: return
        mc.volume = if (muted) 0f else masterVolume
        val pitch = if (preservePitch) 1f else playbackSpeed
        mc.playbackParameters = PlaybackParameters(playbackSpeed, pitch)
    }

    fun playTracks(tracks: List<Track>, startIndex: Int, contextInfo: PlaybackContext?) {
        val playable = tracks.filter { it.isPlayable || it.isLocalFile }
        if (playable.isEmpty()) return
        val target = tracks.getOrNull(startIndex)
        val mappedIdx = if (target != null) playable.indexOfFirst { it.id == target.id && it.title == target.title }.coerceAtLeast(0) else 0

        queue.setQueue(playable, mappedIdx)
        _state.value = _state.value.copy(
            playbackContext = contextInfo,
            queue = queue.orderedTracks(),
            queueIndex = queue.currentOrderIndex(),
            errorMessage = null
        )
        queue.currentTrack()?.let { startTrack(it) }
    }

    fun appendToQueue(tracks: List<Track>) {
        queue.appendTracks(tracks.filter { it.isPlayable })
        _state.value = _state.value.copy(
            queue = queue.orderedTracks(),
            queueIndex = queue.currentOrderIndex()
        )
    }

    fun enqueueNext(track: Track) {
        queue.enqueueNext(track)
        _state.value = _state.value.copy(
            queue = queue.orderedTracks(),
            queueIndex = queue.currentOrderIndex()
        )
        if (_state.value.nowPlaying == null) {
            queue.currentTrack()?.let { startTrack(it) }
        }
    }

    fun jumpToQueueIndex(orderIdx: Int) {
        val tr = queue.jumpToOrderIndex(orderIdx) ?: return
        _state.value = _state.value.copy(queueIndex = queue.currentOrderIndex())
        startTrack(tr)
    }

    fun removeFromQueue(orderIdx: Int) {
        val removedCurrent = queue.removeAt(orderIdx)
        _state.value = _state.value.copy(
            queue = queue.orderedTracks(),
            queueIndex = queue.currentOrderIndex()
        )
        if (removedCurrent) {
            val next = queue.currentTrack()
            if (next != null) startTrack(next) else stopPlayback()
        }
    }

    fun clearQueue() {
        queue.clear()
        stopPlayback()
        _state.value = _state.value.copy(
            nowPlaying = null,
            queue = emptyList(),
            queueIndex = -1,
            playbackContext = null,
            waveform = emptyList(),
            codecLabel = ""
        )
    }

    fun togglePlayPause() {
        val mc = mediaController ?: return
        if (mc.isPlaying) {
            mc.pause()
        } else if (mc.playbackState != Player.STATE_IDLE) {
            mc.play()
        } else {
            queue.currentTrack()?.let { startTrack(it) }
        }
    }

    fun nextTrack(autoAdvance: Boolean = false) {
        val next = queue.next(autoAdvance)
        _state.value = _state.value.copy(queueIndex = queue.currentOrderIndex())
        if (next != null) {
            startTrack(next)
            if (_state.value.playbackContext?.kind == "wave" && queue.size() - queue.currentOrderIndex() <= 4) {
                onWaveNeedsMore?.invoke()
            }
        } else if (_state.value.playbackContext?.kind == "wave") {
            onWaveNeedsMore?.invoke()
        }
    }

    fun previousTrack() {
        val mc = mediaController
        val curPos = maxOf(mc?.currentPosition ?: 0L, _positionFlow.value)
        if (mc != null && curPos > 4000L) {
            mc.seekTo(0L)
            _positionFlow.value = 0L
            return
        }
        val prev = queue.previous() ?: return
        _state.value = _state.value.copy(queueIndex = queue.currentOrderIndex())
        startTrack(prev)
    }

    fun seekToMs(ms: Long) {
        val clamped = ms.coerceAtLeast(0L)
        mediaController?.seekTo(clamped)
        _positionFlow.value = clamped
    }

    fun toggleShuffle() {
        queue.setShuffleEnabled(!queue.shuffle)
        _state.value = _state.value.copy(
            shuffle = queue.shuffle,
            queue = queue.orderedTracks(),
            queueIndex = queue.currentOrderIndex()
        )
    }

    fun cycleRepeat() {
        val next = queue.cycleRepeatMode()
        _state.value = _state.value.copy(repeatMode = next)
    }

    fun markTrackLiked(trackId: Long, liked: Boolean) {
        queue.markLiked(trackId, liked)
        val cur = _state.value.nowPlaying
        _state.value = _state.value.copy(
            nowPlaying = if (cur?.id == trackId) cur.copy(liked = liked) else cur,
            queue = queue.orderedTracks()
        )
    }

    fun playLocalUri(uri: Uri) {
        val displayName = resolveDisplayName(uri)
        val localTrack = Track(
            id = -abs(uri.toString().hashCode().toLong()).coerceAtMost(-1L),
            title = displayName.substringBeforeLast('.').ifEmpty { displayName },
            artistName = "Local File",
            transcodings = listOf(
                Transcoding(url = uri.toString(), protocol = "file", mimeType = "audio/*")
            )
        )
        playTracks(listOf(localTrack), 0, PlaybackContext(kind = "local", title = "Local Files"))
    }

    private fun resolveDisplayName(uri: Uri): String {
        context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { c ->
            if (c.moveToFirst()) {
                val name = c.getString(0)
                if (!name.isNullOrBlank()) return name
            }
        }
        return uri.lastPathSegment?.substringAfterLast('/') ?: "Audio"
    }

    private fun handleTrackEnded() {
        nextTrack(autoAdvance = true)
    }

    private fun stopPlayback() {
        resolveJob?.cancel()
        mediaController?.stop()
        mediaController?.clearMediaItems()
        audioProcessor.resetState()
        _positionFlow.value = 0L
        _spectrumFlow.value = FloatArray(SoundlineAudioProcessor.SPECTRUM_BINS)
    }

    private fun startTrack(track: Track, resumePositionMs: Long = 0L, isRetry: Boolean = false) {
        resolveJob?.cancel()
        val gen = ++currentTrackGeneration
        if (!isRetry) {
            streamRetryCount = 0
            audioProcessor.resetState()
            _positionFlow.value = 0L
        }
        pendingResumePosMs = resumePositionMs

        _state.value = _state.value.copy(
            nowPlaying = track,
            isBuffering = true,
            durationMs = track.durationMs,
            waveform = if (isRetry) _state.value.waveform else emptyList(),
            codecLabel = if (isRetry) _state.value.codecLabel else "",
            errorMessage = null
        )

        if (!isRetry) {
            onTrackPlayed?.invoke(track, _state.value.playbackContext)
            if (track.id > 0L) {
                sessionStore.pushLocalHistory(track)
                sessionStore.recordPlayEvent(track)
            }
        }

        resolveJob = scope.launch {
            if (!isRetry && track.waveformUrl.isNotBlank()) {
                launch {
                    val wf = client.fetchWaveform(track.waveformUrl)
                    if (gen == currentTrackGeneration && wf.isNotEmpty()) {
                        _state.value = _state.value.copy(waveform = wf)
                    }
                }
            }

            var activeTrack = track
            var resolved = if (isRetry) ResolvedStream() else client.resolveStream(activeTrack)
            if (gen != currentTrackGeneration) return@launch
            if ((resolved.url.isEmpty() || resolved.error.isNotEmpty()) && !activeTrack.isLocalFile && activeTrack.id > 0L) {
                client.fetchTrackDetail(activeTrack.id)?.let { fresh ->
                    activeTrack = fresh.copy(
                        liked = activeTrack.liked || fresh.liked,
                        reposted = activeTrack.reposted || fresh.reposted,
                        offlineCached = activeTrack.offlineCached || fresh.offlineCached
                    )
                    queue.updateTrackMetadata(activeTrack)
                    resolved = client.resolveStream(activeTrack)
                }
            }
            if (gen != currentTrackGeneration) return@launch
            if (resolved.url.isEmpty()) {
                if (queue.size() > 1 && isRetry) {
                    nextTrack(autoAdvance = true)
                    return@launch
                }
                _state.value = _state.value.copy(
                    isBuffering = false,
                    errorMessage = resolved.error.ifEmpty { "Stream unavailable" }
                )
                return@launch
            }

            val codecText = buildString {
                when {
                    resolved.protocol == "file" -> append("LOCAL")
                    resolved.mimeType.contains("mp4") -> append("AAC")
                    resolved.mimeType.contains("mpeg") -> append("MP3")
                    resolved.mimeType.contains("ogg") || resolved.mimeType.contains("opus") -> append("OPUS")
                    else -> append("AUDIO")
                }
                if (resolved.protocol == "hls") append(" · HLS")
            }

            val uri = when {
                resolved.protocol == "file" && !resolved.url.startsWith("content://") && !resolved.url.startsWith("file://") ->
                    Uri.fromFile(File(resolved.url))
                else -> Uri.parse(resolved.url)
            }

            val metadata = MediaMetadata.Builder()
                .setTitle(activeTrack.title)
                .setArtist(activeTrack.artistName)
                .setDurationMs(activeTrack.durationMs.takeIf { it > 0L })
                .setArtworkUri(activeTrack.artworkUrl.takeIf { it.isNotBlank() }?.let { Uri.parse(it) })
                .build()

            val mediaItem = MediaItem.Builder()
                .setUri(uri)
                .setMediaMetadata(metadata)
                .build()

            if (mediaController == null) {
                connect()
                repeat(15) {
                    if (mediaController != null) return@repeat
                    delay(100L)
                }
            }
            val mc = mediaController ?: return@launch
            mc.setMediaItem(mediaItem)
            if (pendingResumePosMs > 0L) {
                mc.seekTo(pendingResumePosMs)
            }
            mc.prepare()
            applyPlayerAudioSettings()
            if (crossfadeSeconds > 0 && !isRetry) {
                mc.volume = 0.05f
            }
            mc.play()

            _state.value = _state.value.copy(
                codecLabel = codecText,
                nowPlaying = activeTrack.copy(isSnipped = resolved.isSnipped)
            )

            if (crossfadeSeconds > 0 && !isRetry) {
                val targetVol = if (muted) 0f else masterVolume
                val steps = 16
                val stepMs = (crossfadeSeconds * 1000L / 2L / steps).coerceAtLeast(25L)
                for (s in 1..steps) {
                    if (gen != currentTrackGeneration) break
                    mc.volume = targetVol * (s.toFloat() / steps.toFloat())
                    delay(stepMs)
                }
            }
        }
    }

    private fun startProgressLoop() {
        progressJob?.cancel()
        progressJob = scope.launch {
            var posTick = 0
            while (true) {
                val mc = mediaController
                val curState = _state.value
                if (mc != null && curState.nowPlaying != null) {
                    val playing = mc.isPlaying
                    val dur = mc.duration.takeIf { it > 0L } ?: curState.durationMs
                    if (curState.isPlaying != playing || curState.durationMs != dur) {
                        _state.value = curState.copy(isPlaying = playing, durationMs = dur)
                    }
                    if (playing && spectrumObserverCount > 0) {
                        val bars = withContext(Dispatchers.Default) { audioProcessor.computeSpectrum() }
                        _spectrumFlow.value = bars
                    }
                    // Update position at ~5-6 Hz (or every 50ms loop step 3 = 150ms when spectrum open, 200ms otherwise)
                    if (posTick++ % 3 == 0 || !playing) {
                        val pos = mc.currentPosition.coerceAtLeast(0L)
                        if (_positionFlow.value != pos) {
                            _positionFlow.value = pos
                        }
                    }
                    delay(if (playing && spectrumObserverCount > 0) 50L else 200L)
                } else {
                    delay(300L)
                }
            }
        }
    }

    fun release() {
        progressJob?.cancel()
        resolveJob?.cancel()
        mediaController?.release()
        mediaController = null
    }
}
