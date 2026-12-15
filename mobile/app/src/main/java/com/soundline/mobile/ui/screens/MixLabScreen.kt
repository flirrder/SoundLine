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
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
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
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.SoundlineUiState
import com.soundline.mobile.ui.SoundlineViewModel
import com.soundline.mobile.ui.components.CollectionHero
import com.soundline.mobile.ui.components.StudioArtwork
import com.soundline.mobile.ui.components.StudioEmptyState
import com.soundline.mobile.ui.components.StudioSearchField
import com.soundline.mobile.ui.components.TrackRow
import com.soundline.mobile.ui.theme.LocalSoundlinePalette

@Composable
fun MixLabScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val ml = ui.mixLab
    val savedIdSet = ml.savedMixes.map { it.id }.toHashSet()
    val seedIdSet = ml.seeds.map { it.id }.toHashSet()
    val recentQuick = (ui.historyTracks + ui.likesTracks).distinctBy { it.id }.take(8)
    val activeMix = ml.activeMix?.let { it.copy(saved = savedIdSet.contains(it.id)) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text(Strings.t(lang, "mixLabTitle"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(4.dp))
            Text(Strings.t(lang, "mixLabSub"), color = p.textSecondary, fontSize = 12.sp)
        }

        // Builder Box
        item {
            Surface(
                color = p.bgSurface,
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, p.hairline)
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    StudioSearchField(
                        value = ml.query,
                        onValueChange = { vm.setMixLabQuery(it) },
                        placeholder = Strings.t(lang, "mixLabPlaceholder")
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { vm.buildMixLab(shuffleOrder = false) },
                            enabled = !ml.loading,
                            colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                            shape = RoundedCornerShape(9.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(Strings.t(lang, "mixLabBuildBtn"), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                        OutlinedButton(
                            onClick = { vm.findMixLabCandidates() },
                            enabled = !ml.candidatesLoading,
                            border = BorderStroke(1.dp, p.hairlineStrong),
                            shape = RoundedCornerShape(9.dp)
                        ) {
                            Text(Strings.t(lang, "mixLabPickBtn"), color = p.textPrimary, fontSize = 12.sp)
                        }
                        player.nowPlaying?.let { np ->
                            OutlinedButton(
                                onClick = { vm.toggleMixLabSeed(np) },
                                border = BorderStroke(1.dp, p.hairlineStrong),
                                shape = RoundedCornerShape(9.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp)
                            ) {
                                Text(Strings.t(lang, "mixLabUseNowBtn"), color = p.accent, fontSize = 12.sp)
                            }
                        }
                    }

                    // Selected Seeds
                    if (ml.seeds.isNotEmpty()) {
                        Text("${Strings.t(lang, "mixLabSeedsLabel")} ${ml.seeds.size}/12", color = p.textSecondary, fontSize = 12.sp)
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            ml.seeds.forEach { s ->
                                Row(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(20.dp))
                                        .background(p.accentSoft)
                                        .border(1.dp, p.accentBorder, RoundedCornerShape(20.dp))
                                        .clickable { vm.toggleMixLabSeed(s) }
                                        .padding(horizontal = 10.dp, vertical = 5.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(s.title, color = p.textPrimary, fontSize = 12.sp, maxLines = 1)
                                    Spacer(Modifier.width(5.dp))
                                    Icon(Icons.Outlined.Close, null, tint = p.textSecondary, modifier = Modifier.size(13.dp))
                                }
                            }
                        }
                    }

                    // Candidates
                    if (ml.candidatesLoading) {
                        Box(modifier = Modifier.fillMaxWidth().padding(12.dp), contentAlignment = Alignment.Center) {
                            CircularProgressIndicator(color = p.accent, modifier = Modifier.size(22.dp))
                        }
                    } else if (ml.candidates.isNotEmpty()) {
                        Text(Strings.t(lang, "mixLabCandidatesTitle"), color = p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        ml.candidates.forEach { c ->
                            val inSeeds = seedIdSet.contains(c.id)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(9.dp))
                                    .background(p.bgRaised)
                                    .padding(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                StudioArtwork(url = c.artworkUrl, modifier = Modifier.size(38.dp), cornerRadius = 6.dp)
                                Spacer(Modifier.width(10.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(c.title, color = p.textPrimary, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text(c.artistName, color = p.textSecondary, fontSize = 11.sp, maxLines = 1)
                                }
                                OutlinedButton(
                                    onClick = { vm.toggleMixLabSeed(c) },
                                    border = BorderStroke(1.dp, if (inSeeds) p.accentBorder else p.hairlineStrong),
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                                    modifier = Modifier.height(30.dp)
                                ) {
                                    Text(
                                        Strings.t(lang, if (inSeeds) "mixLabInSeeds" else "mixLabAddSeed"),
                                        color = if (inSeeds) p.accent else p.textPrimary,
                                        fontSize = 11.sp
                                    )
                                }
                                Spacer(Modifier.width(6.dp))
                                Button(
                                    onClick = { vm.buildMixLab(shuffleOrder = false, overrideSeed = c) },
                                    colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 4.dp),
                                    modifier = Modifier.height(30.dp)
                                ) {
                                    Text(Strings.t(lang, "mixLabInstantBuild"), fontSize = 11.sp)
                                }
                            }
                        }
                    } else if (recentQuick.isNotEmpty()) {
                        Text(Strings.t(lang, "mixLabQuickSeedsLabel"), color = p.textMuted, fontSize = 11.sp)
                        Row(
                            modifier = Modifier.horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            recentQuick.forEach { rt ->
                                val selected = seedIdSet.contains(rt.id)
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(if (selected) p.accentSoft else p.bgRaised)
                                        .border(1.dp, if (selected) p.accentBorder else p.hairline, RoundedCornerShape(16.dp))
                                        .clickable { vm.toggleMixLabSeed(rt) }
                                        .padding(horizontal = 10.dp, vertical = 5.dp)
                                ) {
                                    Text(
                                        (if (selected) "✓ " else "+ ") + rt.title,
                                        color = if (selected) p.accent else p.textSecondary,
                                        fontSize = 11.sp,
                                        maxLines = 1
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Active Generated Mix
        if (ml.loading) {
            item {
                Surface(color = p.bgSurface, shape = RoundedCornerShape(14.dp), border = BorderStroke(1.dp, p.hairline)) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(20.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center
                    ) {
                        CircularProgressIndicator(color = p.accent, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(12.dp))
                        Text(Strings.t(lang, "mixLabGenerating"), color = p.textSecondary, fontSize = 13.sp)
                    }
                }
            }
        } else if (activeMix != null && activeMix.tracks.isNotEmpty()) {
            item {
                val seedText = activeMix.seeds.joinToString(", ") { it.title }
                CollectionHero(
                    title = activeMix.title,
                    kicker = Strings.t(lang, "mixLabNav"),
                    tracks = activeMix.tracks,
                    extraMeta = if (seedText.isNotEmpty()) "${Strings.t(lang, "mixLabSeedPrefix")} $seedText" else "",
                    lang = lang
                ) {
                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Button(
                            onClick = { vm.playCustomMix(activeMix, 0, false) },
                            colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                            shape = RoundedCornerShape(8.dp),
                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Icon(Icons.Rounded.PlayArrow, null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text(Strings.t(lang, "playAll"), fontSize = 12.sp)
                        }
                        OutlinedButton(
                            onClick = { vm.buildMixLab(shuffleOrder = true) },
                            border = BorderStroke(1.dp, p.hairlineStrong),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Text(Strings.t(lang, "mixLabRegenBtn"), color = p.textPrimary, fontSize = 12.sp)
                        }
                        OutlinedButton(
                            onClick = { vm.toggleSaveCustomMix(activeMix) },
                            border = BorderStroke(1.dp, if (activeMix.saved) p.accentBorder else p.hairlineStrong),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                        ) {
                            Text(
                                Strings.t(lang, if (activeMix.saved) "mixLabSavedActiveBtn" else "mixLabSaveBtn"),
                                color = if (activeMix.saved) p.accent else p.textPrimary,
                                fontSize = 12.sp
                            )
                        }
                    }
                }
            }
            itemsIndexed(activeMix.tracks) { idx, tr ->
                TrackRow(
                    track = tr,
                    index = idx,
                    isCurrent = player.nowPlaying?.id == tr.id,
                    isPlaying = player.isPlaying,
                    lang = lang,
                    onClick = { vm.playCustomMix(activeMix, idx, false) },
                    onArtistClick = { vm.openArtist(tr.artistId) },
                    onLike = { vm.toggleTrackLike(tr) },
                    onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                    onPlayNext = { vm.playerController.enqueueNext(tr) },
                    onStartStation = { vm.startTrackStation(tr) },
                    onToggleOffline = { vm.toggleOfflineTrack(tr) }
                )
            }
        } else {
            item {
                StudioEmptyState(
                    title = Strings.t(lang, "mixLabEmptyTitle"),
                    description = Strings.t(lang, "mixLabEmptyDesc")
                )
            }
        }

        // Saved & History Rail
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                val savedTab = ml.railTab != "history"
                listOf("saved" to "${Strings.t(lang, "mixLabSavedTab")} (${ml.savedMixes.size})",
                    "history" to "${Strings.t(lang, "mixLabHistoryTab")} (${ml.mixHistory.size})").forEach { (id, label) ->
                    val active = (id == "saved") == savedTab
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(if (active) p.accentSoft else p.bgSurface)
                            .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(8.dp))
                            .clickable { vm.setMixLabRailTab(id) }
                            .padding(horizontal = 12.dp, vertical = 7.dp)
                    ) {
                        Text(label, color = if (active) p.accent else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                    }
                }
            }
        }

        val railList = if (ml.railTab == "history") ml.mixHistory else ml.savedMixes
        if (railList.isEmpty()) {
            item {
                Text(
                    Strings.t(lang, if (ml.railTab == "history") "mixLabHistoryEmpty" else "mixLabSavedEmpty"),
                    color = p.textMuted,
                    fontSize = 13.sp
                )
            }
        } else {
            itemsIndexed(railList) { _, cm ->
                val isSaved = savedIdSet.contains(cm.id)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(p.bgSurface)
                        .border(1.dp, p.hairline, RoundedCornerShape(10.dp))
                        .clickable { vm.openCustomMix(cm) }
                        .padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    StudioArtwork(url = cm.tracks.firstOrNull()?.artworkUrl.orEmpty(), modifier = Modifier.size(44.dp), cornerRadius = 8.dp)
                    Spacer(Modifier.width(10.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(cm.title, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${cm.tracks.size} ${Strings.t(lang, "tracks").lowercase()}", color = p.textSecondary, fontSize = 12.sp)
                    }
                    IconButton(onClick = { vm.playCustomMix(cm, 0, false) }) {
                        Icon(Icons.Rounded.PlayArrow, null, tint = p.accent)
                    }
                    IconButton(onClick = { vm.toggleSaveCustomMix(cm) }) {
                        Icon(if (isSaved) Icons.Rounded.Bookmark else Icons.Outlined.BookmarkBorder, null, tint = if (isSaved) p.accent else p.textSecondary)
                    }
                    if (ml.railTab == "history") {
                        IconButton(onClick = { vm.deleteCustomMixHistory(cm.id) }) {
                            Icon(Icons.Outlined.DeleteOutline, null, tint = p.textMuted)
                        }
                    }
                }
            }
        }
    }
}
