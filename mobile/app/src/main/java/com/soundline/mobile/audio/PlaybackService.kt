package com.soundline.mobile.audio

import android.app.PendingIntent
import android.content.Intent
import androidx.annotation.OptIn
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.DeviceInfo
import androidx.media3.common.ForwardingPlayer
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Metadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.PlaybackParameters
import androidx.media3.common.Player
import androidx.media3.common.Timeline
import androidx.media3.common.TrackSelectionParameters
import androidx.media3.common.Tracks
import androidx.media3.common.util.UnstableApi
import androidx.media3.datasource.DefaultDataSource
import androidx.media3.datasource.okhttp.OkHttpDataSource
import androidx.media3.exoplayer.DefaultLoadControl
import androidx.media3.exoplayer.DefaultRenderersFactory
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.audio.AudioSink
import androidx.media3.exoplayer.audio.DefaultAudioSink
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.extractor.DefaultExtractorsFactory
import androidx.media3.session.DefaultMediaNotificationProvider
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import com.soundline.mobile.MainActivity
import com.soundline.mobile.R
import com.soundline.mobile.SoundlineApp

@OptIn(UnstableApi::class)
class PlaybackService : MediaSessionService() {

    private var mediaSession: MediaSession? = null
    private var player: ExoPlayer? = null

    override fun onCreate() {
        super.onCreate()
        val app = application as SoundlineApp

        setMediaNotificationProvider(
            DefaultMediaNotificationProvider(this).apply {
                setSmallIcon(R.drawable.ic_stat_soundline)
            }
        )

        val renderersFactory = object : DefaultRenderersFactory(this) {
            override fun buildAudioSink(
                context: android.content.Context,
                enableFloatOutput: Boolean,
                enableAudioTrackPlaybackParams: Boolean
            ): AudioSink {
                return DefaultAudioSink.Builder(context)
                    .setEnableFloatOutput(false)
                    .setEnableAudioTrackPlaybackParams(enableAudioTrackPlaybackParams)
                    .setAudioProcessors(arrayOf(app.audioProcessor))
                    .build()
            }
        }

        val okHttpFactory = OkHttpDataSource.Factory(
            okhttp3.Call.Factory { req -> app.bypassNetwork.httpClient.newCall(req) }
        )
        val dataSourceFactory = DefaultDataSource.Factory(this, okHttpFactory)
        val extractorsFactory = DefaultExtractorsFactory()
            .setConstantBitrateSeekingEnabled(true)
        val mediaSourceFactory = DefaultMediaSourceFactory(dataSourceFactory, extractorsFactory)
        val loadControl = DefaultLoadControl.Builder()
            .setBufferDurationsMs(20_000, 60_000, 2_500, 5_000)
            .build()

        val exo = ExoPlayer.Builder(this, renderersFactory)
            .setMediaSourceFactory(mediaSourceFactory)
            .setLoadControl(loadControl)
            .setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(C.USAGE_MEDIA)
                    .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
                    .build(),
                true
            )
            .setHandleAudioBecomingNoisy(true)
            .setWakeMode(C.WAKE_MODE_NETWORK)
            .build()

        exo.repeatMode = Player.REPEAT_MODE_OFF
        player = exo

        val sessionPlayer = object : ForwardingPlayer(exo) {
            private val wrappedListeners = mutableMapOf<Player.Listener, Player.Listener>()

            private fun augmentCommands(base: Player.Commands): Player.Commands {
                return base.buildUpon()
                    .addAll(
                        Player.COMMAND_SEEK_TO_PREVIOUS,
                        Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM,
                        Player.COMMAND_SEEK_TO_NEXT,
                        Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM
                    )
                    .build()
            }

            override fun getAvailableCommands(): Player.Commands =
                augmentCommands(super.getAvailableCommands())

            override fun isCommandAvailable(command: Int): Boolean {
                return when (command) {
                    Player.COMMAND_SEEK_TO_PREVIOUS,
                    Player.COMMAND_SEEK_TO_PREVIOUS_MEDIA_ITEM,
                    Player.COMMAND_SEEK_TO_NEXT,
                    Player.COMMAND_SEEK_TO_NEXT_MEDIA_ITEM -> true
                    else -> super.isCommandAvailable(command)
                }
            }

            override fun hasPreviousMediaItem(): Boolean = true
            override fun hasNextMediaItem(): Boolean = true

            override fun seekToPrevious() {
                app.playerController.previousTrack()
            }

            override fun seekToPreviousMediaItem() {
                app.playerController.previousTrack()
            }

            override fun seekToNext() {
                app.playerController.nextTrack(autoAdvance = false)
            }

            override fun seekToNextMediaItem() {
                app.playerController.nextTrack(autoAdvance = false)
            }

            override fun addListener(listener: Player.Listener) {
                val proxy = object : Player.Listener {
                    override fun onEvents(player: Player, events: Player.Events) =
                        listener.onEvents(player, events)
                    override fun onTimelineChanged(timeline: Timeline, reason: Int) =
                        listener.onTimelineChanged(timeline, reason)
                    override fun onMediaItemTransition(mediaItem: MediaItem?, reason: Int) =
                        listener.onMediaItemTransition(mediaItem, reason)
                    override fun onTracksChanged(tracks: Tracks) =
                        listener.onTracksChanged(tracks)
                    override fun onMediaMetadataChanged(mediaMetadata: MediaMetadata) =
                        listener.onMediaMetadataChanged(mediaMetadata)
                    override fun onPlaylistMetadataChanged(mediaMetadata: MediaMetadata) =
                        listener.onPlaylistMetadataChanged(mediaMetadata)
                    override fun onIsLoadingChanged(isLoading: Boolean) =
                        listener.onIsLoadingChanged(isLoading)
                    override fun onAvailableCommandsChanged(availableCommands: Player.Commands) =
                        listener.onAvailableCommandsChanged(augmentCommands(availableCommands))
                    override fun onTrackSelectionParametersChanged(parameters: TrackSelectionParameters) =
                        listener.onTrackSelectionParametersChanged(parameters)
                    override fun onPlaybackStateChanged(playbackState: Int) =
                        listener.onPlaybackStateChanged(playbackState)
                    override fun onPlayWhenReadyChanged(playWhenReady: Boolean, reason: Int) =
                        listener.onPlayWhenReadyChanged(playWhenReady, reason)
                    override fun onPlaybackSuppressionReasonChanged(playbackSuppressionReason: Int) =
                        listener.onPlaybackSuppressionReasonChanged(playbackSuppressionReason)
                    override fun onIsPlayingChanged(isPlaying: Boolean) =
                        listener.onIsPlayingChanged(isPlaying)
                    override fun onRepeatModeChanged(repeatMode: Int) =
                        listener.onRepeatModeChanged(repeatMode)
                    override fun onShuffleModeEnabledChanged(shuffleModeEnabled: Boolean) =
                        listener.onShuffleModeEnabledChanged(shuffleModeEnabled)
                    override fun onPlayerError(error: PlaybackException) =
                        listener.onPlayerError(error)
                    override fun onPlayerErrorChanged(error: PlaybackException?) =
                        listener.onPlayerErrorChanged(error)
                    override fun onPositionDiscontinuity(
                        oldPosition: Player.PositionInfo,
                        newPosition: Player.PositionInfo,
                        reason: Int
                    ) = listener.onPositionDiscontinuity(oldPosition, newPosition, reason)
                    override fun onPlaybackParametersChanged(playbackParameters: PlaybackParameters) =
                        listener.onPlaybackParametersChanged(playbackParameters)
                    override fun onSeekBackIncrementChanged(seekBackIncrementMs: Long) =
                        listener.onSeekBackIncrementChanged(seekBackIncrementMs)
                    override fun onSeekForwardIncrementChanged(seekForwardIncrementMs: Long) =
                        listener.onSeekForwardIncrementChanged(seekForwardIncrementMs)
                    override fun onMaxSeekToPreviousPositionChanged(maxSeekToPreviousPositionMs: Long) =
                        listener.onMaxSeekToPreviousPositionChanged(maxSeekToPreviousPositionMs)
                    override fun onAudioSessionIdChanged(audioSessionId: Int) =
                        listener.onAudioSessionIdChanged(audioSessionId)
                    override fun onAudioAttributesChanged(audioAttributes: AudioAttributes) =
                        listener.onAudioAttributesChanged(audioAttributes)
                    override fun onVolumeChanged(volume: Float) =
                        listener.onVolumeChanged(volume)
                    override fun onSkipSilenceEnabledChanged(skipSilenceEnabled: Boolean) =
                        listener.onSkipSilenceEnabledChanged(skipSilenceEnabled)
                    override fun onDeviceInfoChanged(deviceInfo: DeviceInfo) =
                        listener.onDeviceInfoChanged(deviceInfo)
                    override fun onDeviceVolumeChanged(volume: Int, muted: Boolean) =
                        listener.onDeviceVolumeChanged(volume, muted)
                    override fun onMetadata(metadata: Metadata) =
                        listener.onMetadata(metadata)
                }
                wrappedListeners[listener] = proxy
                super.addListener(proxy)
            }

            override fun removeListener(listener: Player.Listener) {
                val proxy = wrappedListeners.remove(listener) ?: listener
                super.removeListener(proxy)
            }
        }

        val openAppIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_SINGLE_TOP
            },
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        mediaSession = MediaSession.Builder(this, sessionPlayer)
            .setSessionActivity(openAppIntent)
            .build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? = mediaSession

    override fun onTaskRemoved(rootIntent: Intent?) {
        val exo = player
        if (exo == null || (!exo.playWhenReady && exo.mediaItemCount == 0)) {
            stopSelf()
        }
    }

    override fun onDestroy() {
        mediaSession?.run {
            player.release()
            release()
            mediaSession = null
        }
        player = null
        super.onDestroy()
    }
}
