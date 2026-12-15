package com.soundline.mobile.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soundline.mobile.audio.PlayerUiState
import com.soundline.mobile.core.PlaybackContext
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.NavView
import com.soundline.mobile.ui.SoundlineUiState
import com.soundline.mobile.ui.SoundlineViewModel
import com.soundline.mobile.ui.components.PlaylistCard
import com.soundline.mobile.ui.components.StudioArtwork
import com.soundline.mobile.ui.components.StudioEmptyState
import com.soundline.mobile.ui.components.TrackRow
import com.soundline.mobile.ui.theme.LocalSoundlinePalette

@Composable
fun DiscoverScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language

    if (ui.discoverLoading && ui.mixSections.isEmpty() && ui.chartTracks.isEmpty()) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator(color = p.accent)
        }
        return
    }

    if (!ui.discoverLoading && ui.mixSections.isEmpty() && ui.chartTracks.isEmpty()) {
        Box(modifier = Modifier.fillMaxSize().padding(16.dp), contentAlignment = Alignment.Center) {
            StudioEmptyState(
                title = Strings.t(lang, "discover"),
                description = Strings.t(lang, "waveErrorTitle"),
                actionLabel = Strings.t(lang, "retry"),
                onAction = { vm.loadDiscover(forceRefresh = true) }
            )
        }
        return
    }

    val madeForYouSec = ui.mixSections.firstOrNull {
        it.urn.contains("made-for-you") || it.title.contains("Made", true) || it.title.contains("для вас", true)
    }
    val moodsSec = ui.mixSections.firstOrNull {
        it != madeForYouSec && (it.urn.contains("mood") || it.urn.contains("personal") || it.items.any { pl -> pl.isMix })
    }
    val otherSections = ui.mixSections.filter { it != madeForYouSec && it != moodsSec }

    val dailyDrops = madeForYouSec?.items?.filter { it.title.contains("Daily", true) }.orEmpty()
    val personalMixes = (madeForYouSec?.items?.filterNot { it in dailyDrops }.orEmpty() +
        moodsSec?.items.orEmpty()).distinctBy { it.urn.ifEmpty { it.id.toString() } }

    val spotlightMix: Playlist? = dailyDrops.firstOrNull()
        ?: personalMixes.firstOrNull()
        ?: ui.recentMixes.firstOrNull()
        ?: otherSections.firstOrNull()?.items?.firstOrNull()

    val madeItems = (dailyDrops + personalMixes).ifEmpty {
        otherSections.firstOrNull()?.items?.take(3).orEmpty()
    }

    fun isCtxPlaying(pl: Playlist): Boolean {
        val ctx = player.playbackContext ?: return false
        return (pl.id > 0L && ctx.id == pl.id) || (pl.urn.isNotEmpty() && ctx.urn == pl.urn)
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        // 1. Studio Spotlight Card
        if (spotlightMix != null) {
            item {
                val active = isCtxPlaying(spotlightMix)
                val playingNow = active && player.isPlaying
                Surface(
                    color = p.bgSurface,
                    shape = RoundedCornerShape(16.dp),
                    border = BorderStroke(1.dp, if (active) p.accentBorder else p.hairline),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            StudioArtwork(
                                url = spotlightMix.artworkUrl,
                                modifier = Modifier
                                    .size(92.dp)
                                    .clickable { vm.openPlaylist(spotlightMix) },
                                cornerRadius = 12.dp
                            )
                            Spacer(Modifier.width(14.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Box(
                                        modifier = Modifier
                                            .size(7.dp)
                                            .clip(CircleShape)
                                            .background(if (active) p.accent else p.textMuted)
                                    )
                                    Spacer(Modifier.width(6.dp))
                                    Text(
                                        text = if (active) Strings.t(lang, "playingNowTag") else Strings.t(lang, "personalMixLabel"),
                                        color = if (active) p.accent else p.textSecondary,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                                Spacer(Modifier.height(4.dp))
                                Text(
                                    text = spotlightMix.title,
                                    color = p.textPrimary,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.Bold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                                spotlightMix.description.takeIf { it.isNotBlank() }?.let { desc ->
                                    Spacer(Modifier.height(2.dp))
                                    Text(desc, color = p.textSecondary, fontSize = 12.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
                                }
                            }
                        }
                        Spacer(Modifier.height(12.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = {
                                    if (active) vm.playerController.togglePlayPause()
                                    else vm.playPlaylistNow(spotlightMix)
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(if (playingNow) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(
                                    text = if (active) Strings.t(lang, if (playingNow) "pausePlayback" else "continuePlayback") else Strings.t(lang, "playMix"),
                                    fontWeight = FontWeight.SemiBold,
                                    fontSize = 13.sp
                                )
                            }
                            OutlinedButton(
                                onClick = { vm.openPlaylist(spotlightMix) },
                                border = BorderStroke(1.dp, p.hairlineStrong),
                                shape = RoundedCornerShape(10.dp)
                            ) {
                                Text(Strings.t(lang, "openTracklist"), color = p.textPrimary, fontSize = 13.sp)
                            }
                        }
                    }
                }
            }
        }

        // 2. Daily Drops / Made For You Quick Stack
        if (madeItems.isNotEmpty()) {
            item {
                Surface(
                    color = p.bgSurface,
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, p.hairline),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = madeForYouSec?.title ?: Strings.t(lang, "dailyDropsSection"),
                                color = p.textPrimary,
                                fontSize = 15.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                            TextButton(onClick = { vm.navigateTo(NavView.MIXES) }, contentPadding = PaddingValues(horizontal = 6.dp)) {
                                Text("${Strings.t(lang, "allMixesBtn")} →", color = p.accent, fontSize = 12.sp)
                            }
                        }
                        madeItems.take(3).forEach { pl ->
                            val active = isCtxPlaying(pl)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (active) p.accentSoft else p.bgRaised)
                                    .clickable { vm.openPlaylist(pl) }
                                    .padding(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                StudioArtwork(url = pl.artworkUrl, modifier = Modifier.size(44.dp), cornerRadius = 8.dp)
                                Spacer(Modifier.width(10.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(pl.title, color = if (active) p.accent else p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text(pl.creatorName.ifEmpty { Strings.t(lang, "personalMixLabel") }, color = p.textSecondary, fontSize = 11.sp, maxLines = 1)
                                }
                                Box(
                                    modifier = Modifier
                                        .size(32.dp)
                                        .clip(CircleShape)
                                        .background(p.accent)
                                        .clickable {
                                            if (active) vm.playerController.togglePlayPause() else vm.playPlaylistNow(pl)
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        if (active && player.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                        null,
                                        tint = p.accentInk,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // 3. Personal Mixes Horizontal Shelf
        val shelfItems = moodsSec?.items?.ifEmpty { personalMixes } ?: personalMixes
        if (shelfItems.isNotEmpty()) {
            item {
                SectionHeader(
                    title = moodsSec?.title ?: Strings.t(lang, "yourMixesSection"),
                    meta = shelfItems.size.toString(),
                    actionText = Strings.t(lang, "allMixesBtn"),
                    onAction = { vm.navigateTo(NavView.MIXES) }
                )
                Spacer(Modifier.height(8.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    itemsIndexed(shelfItems, key = { idx, pl -> "shelf_${idx}_${pl.urn.ifEmpty { pl.id.toString() }}" }) { _, pl ->
                        PlaylistCard(
                            playlist = pl,
                            lang = lang,
                            isPlaying = isCtxPlaying(pl) && player.isPlaying,
                            onClick = { vm.openPlaylist(pl) },
                            onPlay = { vm.playPlaylistNow(pl) },
                            modifier = Modifier.width(148.dp)
                        )
                    }
                }
            }
        }

        // 4. Recent Mixes Shelf
        if (ui.recentMixes.isNotEmpty()) {
            item {
                SectionHeader(
                    title = Strings.t(lang, "recentMixesTitle"),
                    meta = ui.recentMixes.size.toString()
                )
                Spacer(Modifier.height(8.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    itemsIndexed(ui.recentMixes.take(8), key = { idx, pl -> "recentmix_${idx}_${pl.urn.ifEmpty { pl.id.toString() }}" }) { _, pl ->
                        PlaylistCard(
                            playlist = pl,
                            lang = lang,
                            isPlaying = isCtxPlaying(pl) && player.isPlaying,
                            onClick = { vm.openPlaylist(pl) },
                            onPlay = { vm.playPlaylistNow(pl) },
                            modifier = Modifier.width(140.dp)
                        )
                    }
                }
            }
        }

        // 5. Recent Tracks
        if (ui.historyTracks.isNotEmpty()) {
            item {
                SectionHeader(
                    title = Strings.t(lang, "recentTracksTitle"),
                    actionText = Strings.t(lang, "allHistoryBtn"),
                    onAction = { vm.navigateTo(NavView.HISTORY) }
                )
            }
            val recentSlice = ui.historyTracks.take(5)
            itemsIndexed(recentSlice, key = { idx, tr -> "recent_${idx}_${tr.id}" }) { idx, tr ->
                TrackRow(
                    track = tr,
                    isCurrent = player.nowPlaying?.id == tr.id,
                    isPlaying = player.isPlaying,
                    lang = lang,
                    onClick = { vm.playerController.playTracks(recentSlice, idx, PlaybackContext(kind = "history", title = Strings.t(lang, "history"))) },
                    onArtistClick = { vm.openArtist(tr.artistId) },
                    onLike = { vm.toggleTrackLike(tr) },
                    onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                    onPlayNext = { vm.playerController.enqueueNext(tr) },
                    onStartStation = { vm.startTrackStation(tr) },
                    onToggleOffline = { vm.toggleOfflineTrack(tr) }
                )
            }
        }

        // 6. SoundCloud Chart Tracks
        if (ui.chartTracks.isNotEmpty()) {
            item {
                SectionHeader(
                    title = Strings.t(lang, "chartsTitle"),
                    meta = Strings.t(lang, "chartsSub")
                )
            }
            val charts = ui.chartTracks.take(12)
            itemsIndexed(charts, key = { idx, tr -> "chart_${idx}_${tr.id}" }) { idx, tr ->
                TrackRow(
                    track = tr,
                    index = idx,
                    isCurrent = player.nowPlaying?.id == tr.id,
                    isPlaying = player.isPlaying,
                    lang = lang,
                    onClick = { vm.playerController.playTracks(charts, idx, PlaybackContext(kind = "chart", title = Strings.t(lang, "chartsTitle"))) },
                    onArtistClick = { vm.openArtist(tr.artistId) },
                    onLike = { vm.toggleTrackLike(tr) },
                    onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                    onPlayNext = { vm.playerController.enqueueNext(tr) },
                    onStartStation = { vm.startTrackStation(tr) },
                    onToggleOffline = { vm.toggleOfflineTrack(tr) }
                )
            }
        }

        // 7. Other curated shelves
        itemsIndexed(otherSections, key = { idx, sec -> "sec_${idx}_${sec.urn.ifEmpty { sec.title }}" }) { secIdx, sec ->
            Column {
                SectionHeader(title = sec.title, meta = sec.items.size.toString())
                Spacer(Modifier.height(8.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    itemsIndexed(sec.items, key = { idx, pl -> "sec_${secIdx}_${idx}_${pl.urn.ifEmpty { pl.id.toString() }}" }) { _, pl ->
                        PlaylistCard(
                            playlist = pl,
                            lang = lang,
                            isPlaying = isCtxPlaying(pl) && player.isPlaying,
                            onClick = { vm.openPlaylist(pl) },
                            onPlay = { vm.playPlaylistNow(pl) },
                            modifier = Modifier.width(148.dp)
                        )
                    }
                }
            }
        }

        item { Spacer(Modifier.height(12.dp)) }
    }
}

@Composable
fun SectionHeader(
    title: String,
    meta: String = "",
    actionText: String? = null,
    onAction: (() -> Unit)? = null
) {
    val p = LocalSoundlinePalette.current
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
            Text(title, color = p.textPrimary, fontSize = 17.sp, fontWeight = FontWeight.Bold, maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (meta.isNotBlank()) {
                Spacer(Modifier.width(8.dp))
                Text(meta, color = p.textMuted, fontSize = 12.sp)
            }
        }
        if (actionText != null && onAction != null) {
            TextButton(onClick = onAction, contentPadding = PaddingValues(horizontal = 6.dp)) {
                Text(actionText, color = p.accent, fontSize = 12.sp)
            }
        }
    }
}
