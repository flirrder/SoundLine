package com.soundline.mobile.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.os.Build
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.Download
import androidx.compose.material.icons.outlined.DownloadDone
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.HeartBroken
import androidx.compose.material.icons.outlined.KeyboardArrowDown
import androidx.compose.material.icons.outlined.PlaylistAdd
import androidx.compose.material.icons.outlined.QueueMusic
import androidx.compose.material.icons.outlined.Radio
import androidx.compose.material.icons.outlined.Repeat
import androidx.compose.material.icons.outlined.RepeatOne
import androidx.compose.material.icons.outlined.Shuffle
import androidx.compose.material.icons.outlined.Tune
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Repeat
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.SkipPrevious
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil3.compose.AsyncImage
import com.soundline.mobile.audio.PlayerController
import com.soundline.mobile.audio.PlayerUiState
import com.soundline.mobile.core.PlaybackContext
import com.soundline.mobile.core.RepeatMode
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.NavView
import com.soundline.mobile.ui.SoundlineUiState
import com.soundline.mobile.ui.SoundlineViewModel
import com.soundline.mobile.ui.components.SpectrumVisualizer
import com.soundline.mobile.ui.components.StudioArtwork
import com.soundline.mobile.ui.components.TrackRow
import com.soundline.mobile.ui.components.WaveformScrubber
import com.soundline.mobile.ui.theme.LocalSoundlinePalette
import kotlinx.coroutines.flow.StateFlow

@Composable
fun NowPlayingScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val tr = player.nowPlaying ?: return
    val ctx = LocalContext.current

    var activeTab by remember { mutableStateOf("related") }
    var commentDraft by remember { mutableStateOf("") }
    var descExpanded by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bgPage)
    ) {
        NowPlayingBlurredBackdrop(artworkUrl = tr.artworkUrl)
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        listOf(
                            p.bgShell.copy(alpha = 0.65f),
                            p.bgPage.copy(alpha = 0.90f),
                            p.bgPage
                        )
                    )
                )
        )

        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .navigationBarsPadding(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Top Header
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = { vm.setNowPlayingOpen(false) }) {
                        Icon(Icons.Outlined.KeyboardArrowDown, null, tint = p.textPrimary, modifier = Modifier.size(28.dp))
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.weight(1f)) {
                        Text(
                            text = player.playbackContext?.title?.takeIf { it.isNotBlank() } ?: Strings.t(lang, "nowPlayingNav"),
                            color = p.textSecondary,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    Row {
                        IconButton(onClick = { vm.setDspSheetOpen(true) }) {
                            Icon(Icons.Outlined.Tune, Strings.t(lang, "dspTitle"), tint = p.accent)
                        }
                        IconButton(onClick = { vm.setQueueSheetOpen(true) }) {
                            Icon(Icons.Outlined.QueueMusic, Strings.t(lang, "queue"), tint = p.textPrimary)
                        }
                    }
                }
            }

            // Artwork with translucent live audio spectrum overlay
            item {
                Box(
                    modifier = Modifier.fillMaxWidth(),
                    contentAlignment = Alignment.Center
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(0.84f)
                            .aspectRatio(1f)
                            .clip(RoundedCornerShape(18.dp))
                    ) {
                        StudioArtwork(
                            url = tr.artworkUrl,
                            modifier = Modifier.fillMaxSize(),
                            cornerRadius = 18.dp
                        )
                        Box(
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .fillMaxWidth()
                                .height(116.dp)
                                .background(
                                    Brush.verticalGradient(
                                        listOf(
                                            Color.Transparent,
                                            Color.Black.copy(alpha = 0.62f)
                                        )
                                    )
                                )
                        )
                        NowPlayingSpectrumOverlay(
                            spectrumFlow = vm.spectrumFlow,
                            playerController = vm.playerController,
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .fillMaxWidth()
                                .height(88.dp)
                                .padding(horizontal = 12.dp, vertical = 10.dp)
                        )
                    }
                }
            }

            // Title & Artist & Stats
            item {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = tr.title,
                        color = p.textPrimary,
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = tr.artistName.ifEmpty { "SoundCloud" },
                            color = p.accent,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.clickable(enabled = tr.artistId > 0L) {
                                vm.setNowPlayingOpen(false)
                                vm.openArtist(tr.artistId)
                            }
                        )
                        if (tr.artistId > 0L) {
                            val followed = ui.user != null && tr.artistId == ui.artistDetail?.user?.id && ui.artistDetail.user.followed
                            OutlinedButton(
                                onClick = { vm.toggleArtistFollow(tr.artistId) },
                                border = BorderStroke(1.dp, p.hairlineStrong),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                                modifier = Modifier.height(30.dp)
                            ) {
                                Text(Strings.t(lang, if (followed) "followingBtn" else "followBtn"), color = p.textPrimary, fontSize = 11.sp)
                            }
                        }
                    }

                    val statsRow = listOfNotNull(
                        tr.playbackCount.takeIf { it > 0 }?.let { "${Strings.formatCompactNumber(it)} ${Strings.t(lang, "playsWord")}" },
                        tr.genre.takeIf { it.isNotBlank() },
                        player.codecLabel.takeIf { it.isNotBlank() }
                    ).joinToString(" · ")
                    if (statsRow.isNotEmpty()) {
                        Text(statsRow, color = p.textMuted, fontSize = 12.sp)
                    }
                    player.errorMessage?.let { err ->
                        Text(err, color = p.negative, fontSize = 12.sp)
                    }
                }
            }

            // Waveform Scrubber
            item {
                NowPlayingScrubberBlock(
                    waveform = player.waveform,
                    durationMs = player.durationMs,
                    positionFlow = vm.positionFlow,
                    onSeekMs = { vm.playerController.seekToMs(it) }
                )
            }

            // Primary Transport
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = { vm.playerController.toggleShuffle() }) {
                        Icon(
                            Icons.Outlined.Shuffle,
                            Strings.t(lang, "shuffle"),
                            tint = if (player.shuffle) p.accent else p.textSecondary,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                    IconButton(onClick = { vm.playerController.previousTrack() }, modifier = Modifier.size(48.dp)) {
                        Icon(Icons.Rounded.SkipPrevious, Strings.t(lang, "previous"), tint = p.textPrimary, modifier = Modifier.size(34.dp))
                    }
                    Box(
                        modifier = Modifier
                            .size(66.dp)
                            .clip(CircleShape)
                            .background(p.primaryBtnBg)
                            .clickable { vm.playerController.togglePlayPause() },
                        contentAlignment = Alignment.Center
                    ) {
                        if (player.isBuffering) {
                            CircularProgressIndicator(color = p.primaryBtnInk, strokeWidth = 2.5.dp, modifier = Modifier.size(26.dp))
                        } else {
                            Icon(
                                imageVector = if (player.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                contentDescription = Strings.t(lang, "playPause"),
                                tint = p.primaryBtnInk,
                                modifier = Modifier.size(34.dp)
                            )
                        }
                    }
                    IconButton(onClick = { vm.playerController.nextTrack() }, modifier = Modifier.size(48.dp)) {
                        Icon(Icons.Rounded.SkipNext, Strings.t(lang, "next"), tint = p.textPrimary, modifier = Modifier.size(34.dp))
                    }
                    IconButton(onClick = { vm.playerController.cycleRepeat() }) {
                        val icon = if (player.repeatMode == RepeatMode.ONE) Icons.Outlined.RepeatOne else Icons.Outlined.Repeat
                        Icon(
                            icon,
                            Strings.t(lang, "repeat"),
                            tint = if (player.repeatMode != RepeatMode.OFF) p.accent else p.textSecondary,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                }
            }

            // Studio Actions Row
            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Button(
                        onClick = { vm.startTrackStation(tr) },
                        colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
                    ) {
                        Icon(Icons.Outlined.Radio, null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(5.dp))
                        Text(Strings.t(lang, "station"), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }

                    OutlinedButton(
                        onClick = { vm.toggleTrackLike(tr) },
                        border = BorderStroke(1.dp, if (tr.liked) p.accentBorder else p.hairlineStrong),
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
                    ) {
                        Icon(
                            if (tr.liked) Icons.Rounded.Favorite else Icons.Outlined.FavoriteBorder,
                            null,
                            tint = if (tr.liked) p.accent else p.textPrimary,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(Modifier.width(5.dp))
                        Text(Strings.t(lang, if (tr.liked) "liked" else "like"), color = if (tr.liked) p.accent else p.textPrimary, fontSize = 12.sp)
                    }

                    if (tr.id > 0L) {
                        OutlinedButton(
                            onClick = {
                                vm.setNowPlayingOpen(false)
                                vm.navigateTo(NavView.MIXLAB)
                                vm.buildMixLab(shuffleOrder = false, overrideSeed = tr)
                            },
                            border = BorderStroke(1.dp, p.hairlineStrong),
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp)
                        ) {
                            Text(Strings.t(lang, "mixLabSeedAction"), color = p.textPrimary, fontSize = 12.sp)
                        }
                    }

                    if (tr.id > 0L) {
                        IconButton(onClick = { vm.openAddToPlaylistModal(tr) }) {
                            Icon(Icons.Outlined.PlaylistAdd, Strings.t(lang, "addToPlaylist"), tint = p.textPrimary)
                        }
                        IconButton(onClick = { vm.toggleTrackRepost(tr) }) {
                            Icon(Icons.Rounded.Repeat, Strings.t(lang, "repostBtn"), tint = if (tr.reposted) p.accent else p.textSecondary)
                        }
                        IconButton(onClick = { vm.toggleOfflineTrack(tr) }) {
                            Icon(
                                if (tr.offlineCached) Icons.Outlined.DownloadDone else Icons.Outlined.Download,
                                Strings.t(lang, "offlineSaveBtn"),
                                tint = if (tr.offlineCached) p.positive else p.textSecondary
                            )
                        }
                        IconButton(onClick = { vm.dislikeTrack(tr) }) {
                            Icon(Icons.Outlined.HeartBroken, Strings.t(lang, "dislikeTrack"), tint = p.textSecondary)
                        }
                    }
                    if (tr.permalinkUrl.isNotBlank()) {
                        IconButton(onClick = {
                            val cb = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                            cb.setPrimaryClip(ClipData.newPlainText("SoundCloud", tr.permalinkUrl))
                            vm.showToast(Strings.t(lang, "linkCopied"))
                        }) {
                            Icon(Icons.Outlined.ContentCopy, Strings.t(lang, "copyLink"), tint = p.textSecondary)
                        }
                    }
                }
            }

            // Compact DSP Chain Trigger Bar
            item {
                Surface(
                    color = p.bgSurface,
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, p.hairline),
                    modifier = Modifier.fillMaxWidth().clickable { vm.setDspSheetOpen(true) }
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(Strings.t(lang, "dspTitle"), color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(7.dp))
                                .background(p.bgRaised)
                                .border(1.dp, p.hairline, RoundedCornerShape(7.dp))
                                .padding(horizontal = 9.dp, vertical = 4.dp)
                        ) {
                            Text(vm.getDspChainSummary(), color = p.accent, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                        }
                    }
                }
            }

            // Description
            if (tr.description.isNotBlank()) {
                item {
                    Surface(
                        color = p.bgSurface,
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, p.hairline),
                        modifier = Modifier.fillMaxWidth().clickable { descExpanded = !descExpanded }
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text(Strings.t(lang, "trackDescTitle"), color = p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            Spacer(Modifier.height(4.dp))
                            Text(
                                text = tr.description,
                                color = p.textPrimary,
                                fontSize = 12.sp,
                                maxLines = if (descExpanded) Int.MAX_VALUE else 3,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }

            // Related Tracks / Comments Tabs
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf(
                        "related" to Strings.t(lang, "relatedTab"),
                        "comments" to "${Strings.t(lang, "commentsTab")} (${ui.nowComments.size})"
                    ).forEach { (id, label) ->
                        val active = activeTab == id
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(9.dp))
                                .background(if (active) p.accentSoft else p.bgSurface)
                                .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(9.dp))
                                .clickable { activeTab = id }
                                .padding(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Text(label, color = if (active) p.accent else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }

            if (activeTab == "related") {
                val rel = ui.nowRelatedTracks
                itemsIndexed(rel) { idx, rtr ->
                    TrackRow(
                        track = rtr,
                        isCurrent = player.nowPlaying?.id == rtr.id,
                        isPlaying = player.isPlaying,
                        lang = lang,
                        onClick = { vm.playerController.playTracks(rel, idx, PlaybackContext(kind = "mix", title = Strings.t(lang, "relatedTitle"))) },
                        onArtistClick = {
                            vm.setNowPlayingOpen(false)
                            vm.openArtist(rtr.artistId)
                        },
                        onLike = { vm.toggleTrackLike(rtr) },
                        onAddToPlaylist = { vm.openAddToPlaylistModal(rtr) },
                        onPlayNext = { vm.playerController.enqueueNext(rtr) },
                        onStartStation = { vm.startTrackStation(rtr) },
                        onToggleOffline = { vm.toggleOfflineTrack(rtr) }
                    )
                }
            } else {
                if (ui.user != null && tr.id > 0L) {
                    item {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(
                                value = commentDraft,
                                onValueChange = { commentDraft = it },
                                placeholder = {
                                    val commentAt by vm.positionFlow.collectAsStateWithLifecycle()
                                    Text("${Strings.t(lang, "commentPlaceholder")} @ ${Strings.formatMs(commentAt)}", color = p.textMuted, fontSize = 12.sp)
                                },
                                singleLine = true,
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedTextColor = p.textPrimary,
                                    unfocusedTextColor = p.textPrimary,
                                    focusedBorderColor = p.accent,
                                    unfocusedBorderColor = p.hairlineStrong
                                ),
                                modifier = Modifier.weight(1f)
                            )
                            Button(
                                onClick = {
                                    vm.postComment(tr.id, commentDraft, vm.positionFlow.value)
                                    commentDraft = ""
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk)
                            ) {
                                Text(Strings.t(lang, "commentPostBtn"), fontSize = 12.sp)
                            }
                        }
                    }
                } else {
                    item {
                        Text(Strings.t(lang, "commentSignInHint"), color = p.textMuted, fontSize = 12.sp)
                    }
                }

                if (ui.nowCommentsLoading) {
                    item {
                        Box(Modifier.fillMaxWidth().padding(20.dp), contentAlignment = Alignment.Center) {
                            CircularProgressIndicator(color = p.accent, modifier = Modifier.size(22.dp))
                        }
                    }
                } else if (ui.nowComments.isEmpty()) {
                    item { Text(Strings.t(lang, "emptyComments"), color = p.textMuted, fontSize = 13.sp) }
                } else {
                    items(ui.nowComments) { c ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(p.bgSurface)
                                .border(1.dp, p.hairline, RoundedCornerShape(10.dp))
                                .padding(10.dp),
                            verticalAlignment = Alignment.Top
                        ) {
                            StudioArtwork(url = c.avatarUrl, modifier = Modifier.size(32.dp), round = true)
                            Spacer(Modifier.width(10.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(c.username, color = p.textPrimary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                    if (c.timestampMs >= 0L) {
                                        Spacer(Modifier.width(6.dp))
                                        Text(
                                            text = Strings.formatMs(c.timestampMs),
                                            color = p.accent,
                                            fontSize = 11.sp,
                                            modifier = Modifier.clickable { vm.playerController.seekToMs(c.timestampMs) }
                                        )
                                    }
                                }
                                Spacer(Modifier.height(2.dp))
                                Text(c.body, color = p.textSecondary, fontSize = 13.sp)
                            }
                            if (ui.user != null && c.userId == ui.user.id) {
                                IconButton(onClick = { vm.deleteComment(c.id) }, modifier = Modifier.size(28.dp)) {
                                    Icon(Icons.Outlined.DeleteOutline, null, tint = p.textMuted, modifier = Modifier.size(16.dp))
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun NowPlayingBlurredBackdrop(artworkUrl: String) {
    if (artworkUrl.isBlank()) return
    AsyncImage(
        model = artworkUrl,
        contentDescription = null,
        contentScale = ContentScale.Crop,
        modifier = Modifier
            .fillMaxSize()
            .alpha(0.20f)
            .let { if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) it.blur(42.dp) else it }
    )
}

@Composable
private fun NowPlayingSpectrumOverlay(
    spectrumFlow: StateFlow<FloatArray>,
    playerController: PlayerController,
    modifier: Modifier = Modifier
) {
    DisposableEffect(playerController) {
        playerController.setSpectrumObserved(true)
        onDispose { playerController.setSpectrumObserved(false) }
    }
    val bars by spectrumFlow.collectAsStateWithLifecycle()
    SpectrumVisualizer(
        bars = bars,
        overlayMode = true,
        modifier = modifier
    )
}

@Composable
private fun NowPlayingScrubberBlock(
    waveform: List<Float>,
    durationMs: Long,
    positionFlow: StateFlow<Long>,
    onSeekMs: (Long) -> Unit
) {
    val p = LocalSoundlinePalette.current
    val posMs by positionFlow.collectAsStateWithLifecycle()
    val progress = if (durationMs > 0L) (posMs.toFloat() / durationMs.toFloat()).coerceIn(0f, 1f) else 0f
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        WaveformScrubber(
            samples = waveform,
            progress = progress,
            onSeekFraction = { frac -> onSeekMs((durationMs * frac).toLong()) }
        )
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(Strings.formatMs(posMs), color = p.textSecondary, fontSize = 11.sp)
            Text(Strings.formatMs(durationMs), color = p.textSecondary, fontSize = 11.sp)
        }
    }
}
