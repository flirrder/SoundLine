package com.soundline.mobile.ui.screens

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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soundline.mobile.audio.PlayerUiState
import com.soundline.mobile.core.PlaybackContext
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.SoundlineUiState
import com.soundline.mobile.ui.SoundlineViewModel
import com.soundline.mobile.ui.components.PlaylistCard
import com.soundline.mobile.ui.components.StudioEmptyState
import com.soundline.mobile.ui.components.TrackRow
import com.soundline.mobile.ui.theme.LocalSoundlinePalette
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun WaveStreamScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val isWave = ui.streamTab == "wave"
    var tasteConfigOpen by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = Strings.t(lang, if (isWave) "waveTab" else "followingTab"),
                    color = p.textPrimary,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Bold
                )
                IconButton(onClick = {
                    if (isWave) vm.loadWave(append = false, forceRefresh = true)
                    else vm.loadStream(forceRefresh = true)
                }) {
                    Icon(Icons.Outlined.Refresh, Strings.t(lang, "refresh"), tint = p.textSecondary)
                }
            }

            Spacer(Modifier.height(6.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("wave" to "waveTab", "following" to "followingTab").forEach { (id, key) ->
                    val active = ui.streamTab == id
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(9.dp))
                            .background(if (active) p.accentSoft else p.bgSurface)
                            .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(9.dp))
                            .clickable { vm.switchStreamTab(id) }
                            .padding(horizontal = 14.dp, vertical = 8.dp)
                    ) {
                        Text(Strings.t(lang, key), color = if (active) p.accent else p.textSecondary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        if (isWave) {
            item {
                val waveActive = player.playbackContext?.kind == "wave"
                val playingNow = waveActive && player.isPlaying
                val basisKey = when (ui.waveBasis) {
                    "likes", "likes_history" -> "waveBasisLikes"
                    "history" -> "waveBasisHistory"
                    "following" -> "waveBasisFollowing"
                    "mixes" -> "waveBasisMixes"
                    else -> "waveBasisCharts"
                }
                val tasteArtists = ui.waveTasteArtists.ifEmpty { ui.tasteProfile.artistNames }
                val tasteGenres = ui.waveTasteGenres.ifEmpty { ui.tasteProfile.genres }
                val syncTimeStr = if (ui.tasteProfile.updatedAtSec > 0L) {
                    SimpleDateFormat("HH:mm", Locale.getDefault()).format(Date(ui.tasteProfile.updatedAtSec * 1000L))
                } else "—"

                Surface(
                    color = p.bgSurface,
                    shape = RoundedCornerShape(16.dp),
                    border = BorderStroke(1.dp, if (waveActive) p.accentBorder else p.hairline),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(if (waveActive) p.accent else p.positive)
                            )
                            Spacer(Modifier.width(7.dp))
                            Text(
                                Strings.t(lang, if (waveActive) "wavePlayingTag" else "waveKicker"),
                                color = if (waveActive) p.accent else p.textSecondary,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        Text(Strings.t(lang, "waveTitle"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                        Text(Strings.t(lang, basisKey), color = p.textSecondary, fontSize = 13.sp)

                        if (tasteArtists.isNotEmpty() || tasteGenres.isNotEmpty()) {
                            val tokens = tasteArtists.take(4) + tasteGenres.take(3).map { "#$it" }
                            Text(
                                "${Strings.t(lang, "tasteBasedOn")} ${tokens.joinToString(" · ")}",
                                color = p.textSecondary,
                                fontSize = 12.sp
                            )
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                Strings.t(lang, "tasteSyncFmt").replace("{time}", syncTimeStr),
                                color = p.textMuted,
                                fontSize = 11.sp,
                                modifier = Modifier.weight(1f)
                            )
                            TextButton(
                                onClick = { tasteConfigOpen = !tasteConfigOpen },
                                contentPadding = PaddingValues(horizontal = 8.dp)
                            ) {
                                Icon(Icons.Outlined.Settings, null, tint = p.accent, modifier = Modifier.size(14.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(Strings.t(lang, "tasteSourcesBtn"), color = p.accent, fontSize = 12.sp)
                            }
                        }

                        if (tasteConfigOpen) {
                            Surface(
                                color = p.bgRaised,
                                shape = RoundedCornerShape(10.dp),
                                border = BorderStroke(1.dp, p.hairline)
                            ) {
                                Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(Strings.t(lang, "tasteSourcesHint"), color = p.textSecondary, fontSize = 11.sp, modifier = Modifier.weight(1f))
                                        TextButton(
                                            onClick = {
                                                vm.updateSettings {
                                                    it.copy(tasteUseLikes = true, tasteUseHistory = false, tasteUseStats = false, tasteUseMixes = false)
                                                }
                                                vm.loadWave(append = false, forceRefresh = true)
                                            },
                                            contentPadding = PaddingValues(horizontal = 6.dp)
                                        ) {
                                            Text(Strings.t(lang, "tastePresetOnlyLikes"), color = p.accent, fontSize = 11.sp)
                                        }
                                    }
                                    Row(
                                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        val s = ui.settings
                                        val itemsList = listOf(
                                            Triple("likes", Strings.t(lang, "tasteSourceLikes"), s.tasteUseLikes),
                                            Triple("history", Strings.t(lang, "tasteSourceHistory"), s.tasteUseHistory),
                                            Triple("stats", Strings.t(lang, "tasteSourceStats"), s.tasteUseStats),
                                            Triple("mixes", Strings.t(lang, "tasteSourceMixes"), s.tasteUseMixes)
                                        )
                                        itemsList.forEach { (key, label, on) ->
                                            Box(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(16.dp))
                                                    .background(if (on) p.accentSoft else p.bgSurface)
                                                    .border(1.dp, if (on) p.accentBorder else p.hairline, RoundedCornerShape(16.dp))
                                                    .clickable {
                                                        val activeCount = listOf(s.tasteUseLikes, s.tasteUseHistory, s.tasteUseStats, s.tasteUseMixes).count { it }
                                                        if (on && activeCount <= 1) {
                                                            vm.showToast(Strings.t(lang, "tasteMinOneToast"))
                                                        } else {
                                                            vm.updateSettings { cur ->
                                                                when (key) {
                                                                    "likes" -> cur.copy(tasteUseLikes = !cur.tasteUseLikes)
                                                                    "history" -> cur.copy(tasteUseHistory = !cur.tasteUseHistory)
                                                                    "stats" -> cur.copy(tasteUseStats = !cur.tasteUseStats)
                                                                    else -> cur.copy(tasteUseMixes = !cur.tasteUseMixes)
                                                                }
                                                            }
                                                        }
                                                    }
                                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                                            ) {
                                                Text((if (on) "✓ " else "+ ") + label, color = if (on) p.accent else p.textSecondary, fontSize = 12.sp)
                                            }
                                        }
                                    }
                                    Button(
                                        onClick = {
                                            tasteConfigOpen = false
                                            vm.loadWave(append = false, forceRefresh = true)
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                                        shape = RoundedCornerShape(8.dp)
                                    ) {
                                        Text(Strings.t(lang, "tasteApplyBtn"), fontSize = 12.sp)
                                    }
                                }
                            }
                        }

                        Button(
                            onClick = { vm.startOrToggleWave() },
                            colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(if (playingNow) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(
                                text = if (waveActive) Strings.t(lang, if (playingNow) "pausePlayback" else "continuePlayback") else Strings.t(lang, "startWaveBtn"),
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }
            }

            if (ui.waveLoading && ui.waveTracks.isEmpty()) {
                item {
                    Box(modifier = Modifier.fillMaxWidth().padding(28.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator(color = p.accent)
                    }
                }
            } else if (ui.waveTracks.isEmpty()) {
                item {
                    StudioEmptyState(
                        title = Strings.t(lang, "waveTitle"),
                        description = ui.waveError.ifEmpty { Strings.t(lang, "waveEmpty") },
                        actionLabel = Strings.t(lang, "retry"),
                        onAction = { vm.loadWave(append = false, forceRefresh = true) }
                    )
                }
            } else {
                itemsIndexed(ui.waveTracks) { idx, tr ->
                    TrackRow(
                        track = tr,
                        isCurrent = player.nowPlaying?.id == tr.id,
                        isPlaying = player.isPlaying,
                        lang = lang,
                        showDislike = true,
                        onClick = { vm.playerController.playTracks(ui.waveTracks, idx, PlaybackContext(kind = "wave", title = Strings.t(lang, "waveTitle"))) },
                        onArtistClick = { vm.openArtist(tr.artistId) },
                        onLike = { vm.toggleTrackLike(tr) },
                        onDislike = { vm.dislikeTrack(tr) },
                        onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                        onPlayNext = { vm.playerController.enqueueNext(tr) },
                        onStartStation = { vm.startTrackStation(tr) },
                        onToggleOffline = { vm.toggleOfflineTrack(tr) }
                    )
                }
                item {
                    OutlinedButton(
                        onClick = { vm.loadWave(append = true) },
                        enabled = !ui.waveLoading,
                        border = BorderStroke(1.dp, p.hairlineStrong),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(Strings.t(lang, if (ui.waveLoading) "refreshing" else "loadMore"), color = p.textPrimary)
                    }
                }
            }
        } else {
            // Following feed
            if (ui.user == null) {
                item {
                    StudioEmptyState(
                        title = Strings.t(lang, "authNeededTitle"),
                        description = Strings.t(lang, "authNeededStream"),
                        actionLabel = Strings.t(lang, "signInFull"),
                        onAction = { vm.setAuthWebViewOpen(true) }
                    )
                }
            } else if (ui.streamLoading && ui.streamTracks.isEmpty() && ui.streamPlaylists.isEmpty()) {
                item {
                    Box(modifier = Modifier.fillMaxWidth().padding(28.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator(color = p.accent)
                    }
                }
            } else if (ui.streamTracks.isEmpty() && ui.streamPlaylists.isEmpty()) {
                item {
                    StudioEmptyState(
                        title = Strings.t(lang, "followingTab"),
                        description = ui.streamError.ifEmpty { Strings.t(lang, "emptyStream") },
                        actionLabel = Strings.t(lang, "openWaveBtn"),
                        onAction = { vm.switchStreamTab("wave") }
                    )
                }
            } else {
                if (ui.streamPlaylists.isNotEmpty()) {
                    item {
                        SectionHeader(title = Strings.t(lang, "streamPlaylistsTitle"), meta = ui.streamPlaylists.size.toString())
                        Spacer(Modifier.height(8.dp))
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            items(ui.streamPlaylists) { pl ->
                                PlaylistCard(
                                    playlist = pl,
                                    lang = lang,
                                    onClick = { vm.openPlaylist(pl) },
                                    onPlay = { vm.playPlaylistNow(pl) },
                                    modifier = Modifier.width(148.dp)
                                )
                            }
                        }
                    }
                }
                itemsIndexed(ui.streamTracks) { idx, tr ->
                    TrackRow(
                        track = tr,
                        isCurrent = player.nowPlaying?.id == tr.id,
                        isPlaying = player.isPlaying,
                        lang = lang,
                        onClick = { vm.playerController.playTracks(ui.streamTracks, idx, PlaybackContext(kind = "stream", title = Strings.t(lang, "followingTab"))) },
                        onArtistClick = { vm.openArtist(tr.artistId) },
                        onLike = { vm.toggleTrackLike(tr) },
                        onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                        onPlayNext = { vm.playerController.enqueueNext(tr) },
                        onStartStation = { vm.startTrackStation(tr) },
                        onToggleOffline = { vm.toggleOfflineTrack(tr) }
                    )
                }
                if (ui.streamNextHref.isNotEmpty()) {
                    item {
                        OutlinedButton(
                            onClick = { vm.loadStream(nextHref = ui.streamNextHref) },
                            border = BorderStroke(1.dp, p.hairlineStrong),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(Strings.t(lang, "loadMore"), color = p.textPrimary)
                        }
                    }
                }
            }
        }
    }
}
