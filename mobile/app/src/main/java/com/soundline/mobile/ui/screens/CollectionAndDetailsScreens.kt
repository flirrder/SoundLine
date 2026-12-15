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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.BarChart
import androidx.compose.material.icons.outlined.ContentCopy
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.DownloadForOffline
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.FolderOpen
import androidx.compose.material.icons.outlined.History
import androidx.compose.material.icons.outlined.Info
import androidx.compose.material.icons.outlined.LibraryMusic
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.PushPin
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soundline.mobile.audio.PlayerUiState
import com.soundline.mobile.core.PlaybackContext
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.Strings
import com.soundline.mobile.core.Track
import com.soundline.mobile.ui.NavView
import com.soundline.mobile.ui.SoundlineUiState
import com.soundline.mobile.ui.SoundlineViewModel
import com.soundline.mobile.ui.components.CollectionHero
import com.soundline.mobile.ui.components.CollectionToolbar
import com.soundline.mobile.ui.components.StudioArtwork
import com.soundline.mobile.ui.components.StudioEmptyState
import com.soundline.mobile.ui.components.TrackRow
import com.soundline.mobile.ui.theme.LocalSoundlinePalette

private fun filterTracks(list: List<Track>, q: String): List<Track> {
    val clean = q.trim().lowercase()
    if (clean.isEmpty()) return list
    return list.filter { it.title.lowercase().contains(clean) || it.artistName.lowercase().contains(clean) }
}

@Composable
fun CollectionHubScreen(
    ui: SoundlineUiState,
    vm: SoundlineViewModel,
    onOpenLocalPicker: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language

    data class HubItem(val view: NavView, val labelKey: String, val icon: ImageVector, val count: String = "")
    val items = listOf(
        HubItem(NavView.LIKES, "likes", Icons.Outlined.FavoriteBorder, ui.likesTracks.size.takeIf { it > 0 }?.toString() ?: ""),
        HubItem(NavView.LIBRARY, "library", Icons.Outlined.LibraryMusic, ui.libraryPlaylists.size.takeIf { it > 0 }?.toString() ?: ""),
        HubItem(NavView.HISTORY, "history", Icons.Outlined.History, ui.historyTracks.size.takeIf { it > 0 }?.toString() ?: ""),
        HubItem(NavView.OFFLINE, "offlineNav", Icons.Outlined.DownloadForOffline, ui.offlineRecords.size.takeIf { it > 0 }?.toString() ?: ""),
        HubItem(NavView.STATS, "statsNav", Icons.Outlined.BarChart),
        HubItem(NavView.SETTINGS, "settings", Icons.Outlined.Settings),
        HubItem(NavView.ABOUT, "about", Icons.Outlined.Info)
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Text(Strings.t(lang, "navCollection"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        }

        // Account Card
        item {
            Surface(
                color = p.bgSurface,
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, p.hairline)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    StudioArtwork(
                        url = ui.user?.avatarUrl.orEmpty(),
                        modifier = Modifier.size(48.dp),
                        round = true
                    )
                    Spacer(Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = ui.user?.username ?: Strings.t(lang, "guestLabel"),
                            color = p.textPrimary,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = if (ui.user != null) "SoundCloud Connected" else Strings.t(lang, "guestHint"),
                            color = p.textSecondary,
                            fontSize = 12.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    if (ui.user != null) {
                        OutlinedButton(
                            onClick = { vm.signOut() },
                            border = BorderStroke(1.dp, p.hairlineStrong)
                        ) {
                            Text(Strings.t(lang, "signOut"), color = p.textPrimary, fontSize = 12.sp)
                        }
                    } else {
                        Button(
                            onClick = { vm.setAuthWebViewOpen(true) },
                            colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                            shape = RoundedCornerShape(9.dp)
                        ) {
                            Text(Strings.t(lang, "signIn"), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }

        items(items) { row ->
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(p.bgSurface)
                    .border(1.dp, p.hairline, RoundedCornerShape(12.dp))
                    .clickable { vm.navigateTo(row.view) }
                    .padding(horizontal = 14.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(row.icon, null, tint = p.accent, modifier = Modifier.size(21.dp))
                Spacer(Modifier.width(14.dp))
                Text(Strings.t(lang, row.labelKey), color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.Medium, modifier = Modifier.weight(1f))
                if (row.count.isNotEmpty()) {
                    Text(row.count, color = p.textMuted, fontSize = 13.sp)
                }
            }
        }

        item {
            OutlinedButton(
                onClick = onOpenLocalPicker,
                border = BorderStroke(1.dp, p.hairlineStrong),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(Icons.Outlined.FolderOpen, null, tint = p.textPrimary, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text(Strings.t(lang, "openLocalFile"), color = p.textPrimary)
            }
        }

        if (ui.pinnedPlaylists.isNotEmpty()) {
            item {
                Spacer(Modifier.height(4.dp))
                Text(Strings.t(lang, "pinnedSectionTitle"), color = p.textSecondary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
            items(ui.pinnedPlaylists) { pl ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(p.bgSurface)
                        .border(1.dp, p.hairline, RoundedCornerShape(10.dp))
                        .clickable { vm.openPlaylist(pl) }
                        .padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    StudioArtwork(url = pl.artworkUrl, modifier = Modifier.size(40.dp), cornerRadius = 6.dp)
                    Spacer(Modifier.width(10.dp))
                    Text(pl.title, color = p.textPrimary, fontSize = 14.sp, modifier = Modifier.weight(1f), maxLines = 1, overflow = TextOverflow.Ellipsis)
                    Icon(Icons.Rounded.PushPin, null, tint = p.accent, modifier = Modifier.size(16.dp))
                }
            }
        }
    }
}

@Composable
fun LikesScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val tracks = ui.likesTracks
    val visible = filterTracks(tracks, ui.likesFilter)
    val ctx = PlaybackContext(kind = "likes", title = Strings.t(lang, "likes"))
    val cl = ui.copyLikes

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (ui.user != null && tracks.isNotEmpty()) {
            item {
                CollectionHero(
                    title = Strings.t(lang, "likes"),
                    kicker = Strings.t(lang, "navCollection"),
                    tracks = tracks,
                    lang = lang
                ) {
                    OutlinedButton(
                        onClick = { vm.toggleCopyLikesOpen() },
                        border = BorderStroke(1.dp, if (cl.open) p.accentBorder else p.hairlineStrong),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp)
                    ) {
                        Icon(Icons.Outlined.ContentCopy, null, tint = if (cl.open) p.accent else p.textPrimary, modifier = Modifier.size(14.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(Strings.t(lang, "copyLikesBtn"), color = if (cl.open) p.accent else p.textPrimary, fontSize = 12.sp)
                    }
                }
            }
        } else {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(Strings.t(lang, "likes"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    if (ui.user != null) {
                        OutlinedButton(onClick = { vm.toggleCopyLikesOpen() }) {
                            Text(Strings.t(lang, "copyLikesBtn"), color = p.textPrimary, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        if (ui.user != null && cl.open) {
            item {
                Surface(
                    color = p.bgSurface,
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, p.accentBorder)
                ) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(Strings.t(lang, "copyLikesPanelTitle"), color = p.textPrimary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                        Text(Strings.t(lang, "copyLikesPanelHint"), color = p.textSecondary, fontSize = 12.sp)
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(
                                value = cl.targetInput,
                                onValueChange = { vm.updateCopyLikesTarget(it) },
                                placeholder = { Text(Strings.t(lang, "copyLikesPlaceholder"), color = p.textMuted, fontSize = 12.sp) },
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
                                onClick = { vm.fetchCopyLikes() },
                                enabled = !cl.loading && !cl.pasting,
                                colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk)
                            ) {
                                Text(Strings.t(lang, "copyLikesFetchBtn"), fontSize = 12.sp)
                            }
                        }
                        if (cl.loading) {
                            Text(Strings.t(lang, "copyLikesLoading"), color = p.textSecondary, fontSize = 12.sp)
                        } else if (cl.error.isNotEmpty()) {
                            Text(cl.error, color = p.negative, fontSize = 12.sp)
                        } else if (cl.user != null) {
                            val freshCount = cl.tracks.count { !it.liked }
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                StudioArtwork(url = cl.user.avatarUrl, modifier = Modifier.size(38.dp), round = true)
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(cl.user.username, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                    Text(
                                        Strings.t(lang, "copyLikesStatsFmt")
                                            .replace("{total}", cl.tracks.size.toString())
                                            .replace("{fresh}", freshCount.toString()),
                                        color = p.textSecondary,
                                        fontSize = 11.sp
                                    )
                                }
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(
                                    onClick = { vm.pasteCopiedLikes() },
                                    enabled = freshCount > 0 && !cl.pasting,
                                    colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk)
                                ) {
                                    Text(
                                        if (freshCount > 0) Strings.t(lang, "copyLikesPasteBtn").replace("{n}", freshCount.toString())
                                        else Strings.t(lang, "copyLikesPasteDone"),
                                        fontSize = 12.sp
                                    )
                                }
                                if (cl.tracks.isNotEmpty()) {
                                    OutlinedButton(onClick = {
                                        vm.playerController.playTracks(cl.tracks, 0, PlaybackContext(kind = "artist", id = cl.user.id, title = cl.user.username))
                                    }) {
                                        Text(Strings.t(lang, "playAll"), color = p.textPrimary, fontSize = 12.sp)
                                    }
                                }
                                if (!cl.pasting) {
                                    TextButton(onClick = { vm.clearCopyLikes() }) {
                                        Text(Strings.t(lang, "copyLikesClearBtn"), color = p.textSecondary, fontSize = 12.sp)
                                    }
                                }
                            }
                            if (cl.pasting || cl.pasteTotal > 0) {
                                val prog = if (cl.pasteTotal > 0) cl.pasteDone.toFloat() / cl.pasteTotal.toFloat() else 0f
                                Text(
                                    Strings.t(lang, "copyLikesProgressFmt")
                                        .replace("{done}", cl.pasteDone.toString())
                                        .replace("{total}", cl.pasteTotal.toString())
                                        .replace("{added}", cl.pasteAdded.toString()),
                                    color = p.textSecondary,
                                    fontSize = 11.sp
                                )
                                LinearProgressIndicator(
                                    progress = { prog.coerceIn(0f, 1f) },
                                    color = p.accent,
                                    trackColor = p.trackRail,
                                    modifier = Modifier.fillMaxWidth()
                                )
                                if (cl.pasting) {
                                    TextButton(onClick = { vm.cancelPasteCopiedLikes() }) {
                                        Text(Strings.t(lang, "copyLikesCancelBtn"), color = p.negative, fontSize = 12.sp)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        if (ui.user == null) {
            item {
                StudioEmptyState(
                    title = Strings.t(lang, "authNeededTitle"),
                    description = Strings.t(lang, "authNeededLikes"),
                    actionLabel = Strings.t(lang, "signInFull"),
                    onAction = { vm.setAuthWebViewOpen(true) }
                )
            }
        } else if (ui.likesLoading && tracks.isEmpty()) {
            item { Box(Modifier.fillMaxWidth().padding(28.dp), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = p.accent) } }
        } else if (tracks.isEmpty()) {
            item {
                StudioEmptyState(
                    title = Strings.t(lang, "likes"),
                    description = Strings.t(lang, "emptyPlaylists"),
                    actionLabel = Strings.t(lang, "openDiscoverBtn"),
                    onAction = { vm.navigateTo(NavView.DISCOVER, resetStack = true) }
                )
            }
        } else {
            item {
                CollectionToolbar(
                    filterQuery = ui.likesFilter,
                    onFilterChange = { vm.setLikesFilter(it) },
                    onPlayAll = { vm.playerController.playTracks(tracks, 0, ctx) },
                    onShuffle = { vm.playerController.playTracks(tracks.shuffled(), 0, ctx) },
                    lang = lang
                )
            }
            itemsIndexed(visible) { idx, tr ->
                TrackRow(
                    track = tr,
                    isCurrent = player.nowPlaying?.id == tr.id,
                    isPlaying = player.isPlaying,
                    lang = lang,
                    onClick = { vm.playerController.playTracks(visible, idx, ctx) },
                    onArtistClick = { vm.openArtist(tr.artistId) },
                    onLike = { vm.toggleTrackLike(tr) },
                    onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                    onPlayNext = { vm.playerController.enqueueNext(tr) },
                    onStartStation = { vm.startTrackStation(tr) },
                    onToggleOffline = { vm.toggleOfflineTrack(tr) }
                )
            }
            if (ui.likesNextHref.isNotEmpty()) {
                item {
                    OutlinedButton(onClick = { vm.loadLikes(ui.likesNextHref) }, modifier = Modifier.fillMaxWidth()) {
                        Text(Strings.t(lang, "loadMore"), color = p.textPrimary)
                    }
                }
            }
        }
    }
}

@Composable
fun LibraryPlaylistsScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(Strings.t(lang, "library"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                if (ui.user != null) {
                    Button(
                        onClick = { vm.openCreatePlaylistModal() },
                        colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                        shape = RoundedCornerShape(9.dp),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Text("+ ${Strings.t(lang, "newPlaylistBtn")}", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        if (ui.pinnedPlaylists.isNotEmpty()) {
            item { PlaylistTwoColSection(Strings.t(lang, "pinnedSectionTitle"), ui.pinnedPlaylists, lang, player, vm) }
        }

        if (ui.user == null) {
            if (ui.pinnedPlaylists.isEmpty()) {
                item {
                    StudioEmptyState(
                        title = Strings.t(lang, "authNeededTitle"),
                        description = Strings.t(lang, "authNeededLibrary"),
                        actionLabel = Strings.t(lang, "signInFull"),
                        onAction = { vm.setAuthWebViewOpen(true) }
                    )
                }
            }
        } else if (ui.libraryLoading && ui.libraryPlaylists.isEmpty()) {
            item { Box(Modifier.fillMaxWidth().padding(28.dp), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = p.accent) } }
        } else if (ui.libraryPlaylists.isEmpty()) {
            item {
                StudioEmptyState(
                    title = Strings.t(lang, "library"),
                    description = Strings.t(lang, "emptyPlaylists"),
                    actionLabel = "+ ${Strings.t(lang, "newPlaylistBtn")}",
                    onAction = { vm.openCreatePlaylistModal() }
                )
            }
        } else {
            item { PlaylistTwoColSection(Strings.t(lang, "allPlaylistsSection"), ui.libraryPlaylists, lang, player, vm) }
        }
    }
}

@Composable
fun HistoryScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val tracks = ui.historyTracks
    val visible = filterTracks(tracks, ui.historyFilter)
    val ctx = PlaybackContext(kind = "history", title = Strings.t(lang, "history"))

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (tracks.isEmpty()) {
            item {
                Text(Strings.t(lang, "history"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(12.dp))
                StudioEmptyState(
                    title = Strings.t(lang, "history"),
                    description = Strings.t(lang, "emptyHistory"),
                    actionLabel = Strings.t(lang, "openWaveBtn"),
                    onAction = { vm.navigateTo(NavView.STREAM, resetStack = true) }
                )
            }
        } else {
            item {
                CollectionHero(
                    title = Strings.t(lang, "history"),
                    kicker = Strings.t(lang, "navCollection"),
                    tracks = tracks,
                    lang = lang
                ) {
                    OutlinedButton(onClick = { vm.clearHistory() }, border = BorderStroke(1.dp, p.hairlineStrong)) {
                        Text(Strings.t(lang, "clearHistory"), color = p.textPrimary, fontSize = 12.sp)
                    }
                }
            }
            item {
                CollectionToolbar(
                    filterQuery = ui.historyFilter,
                    onFilterChange = { vm.setHistoryFilter(it) },
                    onPlayAll = { vm.playerController.playTracks(tracks, 0, ctx) },
                    onShuffle = { vm.playerController.playTracks(tracks.shuffled(), 0, ctx) },
                    lang = lang
                )
            }
            itemsIndexed(visible) { idx, tr ->
                TrackRow(
                    track = tr,
                    isCurrent = player.nowPlaying?.id == tr.id,
                    isPlaying = player.isPlaying,
                    lang = lang,
                    onClick = { vm.playerController.playTracks(visible, idx, ctx) },
                    onArtistClick = { vm.openArtist(tr.artistId) },
                    onLike = { vm.toggleTrackLike(tr) },
                    onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                    onPlayNext = { vm.playerController.enqueueNext(tr) },
                    onStartStation = { vm.startTrackStation(tr) },
                    onToggleOffline = { vm.toggleOfflineTrack(tr) }
                )
            }
        }
    }
}

@Composable
fun OfflineScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel,
    onOpenLocalPicker: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val tracks = ui.offlineRecords.map { it.track }
    val totalBytes = ui.offlineRecords.sumOf { it.sizeBytes }
    val visible = filterTracks(tracks, ui.offlineFilter)
    val ctx = PlaybackContext(kind = "offline", urn = "local:offline", title = Strings.t(lang, "offlineNav"))

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (tracks.isEmpty()) {
            item {
                Text(Strings.t(lang, "offlineNav"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.height(12.dp))
                StudioEmptyState(
                    title = Strings.t(lang, "emptyOffline"),
                    description = Strings.t(lang, "emptyOfflineHint"),
                    actionLabel = Strings.t(lang, "openLocalFile"),
                    onAction = onOpenLocalPicker
                )
            }
        } else {
            item {
                CollectionHero(
                    title = Strings.t(lang, "offlineNav"),
                    kicker = Strings.t(lang, "navCollection"),
                    tracks = tracks,
                    extraMeta = "${Strings.formatBytes(totalBytes)} ${Strings.t(lang, "offlineDiskWord")}",
                    lang = lang
                ) {
                    OutlinedButton(onClick = onOpenLocalPicker, border = BorderStroke(1.dp, p.hairlineStrong)) {
                        Icon(Icons.Outlined.FolderOpen, null, tint = p.textPrimary, modifier = Modifier.size(14.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(Strings.t(lang, "openLocalFile"), color = p.textPrimary, fontSize = 12.sp)
                    }
                }
            }
            item {
                CollectionToolbar(
                    filterQuery = ui.offlineFilter,
                    onFilterChange = { vm.setOfflineFilter(it) },
                    onPlayAll = { vm.playerController.playTracks(tracks, 0, ctx) },
                    onShuffle = { vm.playerController.playTracks(tracks.shuffled(), 0, ctx) },
                    lang = lang
                )
            }
            itemsIndexed(visible) { idx, tr ->
                TrackRow(
                    track = tr,
                    isCurrent = player.nowPlaying?.id == tr.id,
                    isPlaying = player.isPlaying,
                    lang = lang,
                    onClick = { vm.playerController.playTracks(visible, idx, ctx) },
                    onArtistClick = { vm.openArtist(tr.artistId) },
                    onLike = { vm.toggleTrackLike(tr) },
                    onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                    onPlayNext = { vm.playerController.enqueueNext(tr) },
                    onStartStation = { vm.startTrackStation(tr) },
                    onToggleOffline = { vm.toggleOfflineTrack(tr) }
                )
            }
        }
    }
}

@Composable
fun StatsScreen(ui: SoundlineUiState, vm: SoundlineViewModel) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val st = ui.stats
    val maxTr = (st.topTracks.maxOfOrNull { it.playCount } ?: 1).coerceAtLeast(1)
    val maxAr = (st.topArtists.maxOfOrNull { it.playCount } ?: 1).coerceAtLeast(1)
    val maxMx = (st.topMixes.maxOfOrNull { it.playCount } ?: 1).coerceAtLeast(1)

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(Strings.t(lang, "statsNav"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                if (st.totalPlays > 0) {
                    OutlinedButton(onClick = { vm.clearStats() }, border = BorderStroke(1.dp, p.hairlineStrong)) {
                        Text(Strings.t(lang, "statsClearBtn"), color = p.textPrimary, fontSize = 12.sp)
                    }
                }
            }
        }

        if (st.totalPlays == 0) {
            item {
                StudioEmptyState(
                    title = Strings.t(lang, "statsNav"),
                    description = Strings.t(lang, "emptyStats"),
                    actionLabel = Strings.t(lang, "openDiscoverBtn"),
                    onAction = { vm.navigateTo(NavView.DISCOVER, resetStack = true) }
                )
            }
        } else {
            item {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatMetricBox(Strings.t(lang, "statsTotalPlays"), st.totalPlays.toString(), Modifier.weight(1f))
                    StatMetricBox(Strings.t(lang, "statsTotalTime"), Strings.formatDurationVerbose(lang, st.totalDurationMs), Modifier.weight(1f))
                    StatMetricBox(Strings.t(lang, "statsUniqueLabel"), "${st.uniqueTracks} / ${st.uniqueArtists}", Modifier.weight(1f))
                }
            }

            if (st.topTracks.isNotEmpty()) {
                item { SectionHeader(title = Strings.t(lang, "statsTopTracks"), meta = st.topTracks.size.toString()) }
                itemsIndexed(st.topTracks) { i, item ->
                    StatRankRow(
                        rank = i + 1,
                        title = item.track.title,
                        sub = item.track.artistName,
                        artUrl = item.track.artworkUrl,
                        count = item.playCount,
                        fraction = item.playCount.toFloat() / maxTr.toFloat(),
                        onClick = {
                            vm.playerController.playTracks(st.topTracks.map { it.track }, i, PlaybackContext(kind = "stats", title = Strings.t(lang, "statsNav")))
                        }
                    )
                }
            }

            if (st.topArtists.isNotEmpty()) {
                item { SectionHeader(title = Strings.t(lang, "statsTopArtists"), meta = st.topArtists.size.toString()) }
                itemsIndexed(st.topArtists) { i, ar ->
                    StatRankRow(
                        rank = i + 1,
                        title = ar.artistName,
                        sub = Strings.formatDurationVerbose(lang, ar.durationMs),
                        artUrl = ar.avatarUrl,
                        round = true,
                        count = ar.playCount,
                        fraction = ar.playCount.toFloat() / maxAr.toFloat(),
                        onClick = { vm.openArtist(ar.artistId) }
                    )
                }
            }

            if (st.topMixes.isNotEmpty()) {
                item { SectionHeader(title = Strings.t(lang, "statsTopMixes"), meta = st.topMixes.size.toString()) }
                itemsIndexed(st.topMixes) { i, mx ->
                    StatRankRow(
                        rank = i + 1,
                        title = mx.playlist.title,
                        sub = "",
                        artUrl = mx.playlist.artworkUrl,
                        count = mx.playCount,
                        fraction = mx.playCount.toFloat() / maxMx.toFloat(),
                        onClick = { vm.openPlaylist(mx.playlist) }
                    )
                }
            }
        }
    }
}

@Composable
private fun StatMetricBox(label: String, value: String, modifier: Modifier = Modifier) {
    val p = LocalSoundlinePalette.current
    Surface(
        color = p.bgSurface,
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, p.hairline),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(10.dp)) {
            Text(label, color = p.textMuted, fontSize = 10.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Spacer(Modifier.height(4.dp))
            Text(value, color = p.textPrimary, fontSize = 16.sp, fontWeight = FontWeight.Bold, maxLines = 1)
        }
    }
}

@Composable
private fun StatRankRow(
    rank: Int,
    title: String,
    sub: String,
    artUrl: String,
    round: Boolean = false,
    count: Int,
    fraction: Float,
    onClick: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(p.bgSurface)
            .border(1.dp, p.hairline, RoundedCornerShape(10.dp))
            .clickable(onClick = onClick)
            .padding(10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(rank.toString(), color = if (rank == 1) p.accent else p.textMuted, fontWeight = FontWeight.Bold, fontSize = 13.sp, modifier = Modifier.width(24.dp))
        StudioArtwork(url = artUrl, modifier = Modifier.size(42.dp), cornerRadius = 8.dp, round = round)
        Spacer(Modifier.width(10.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(title, color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (sub.isNotEmpty()) {
                Text(sub, color = p.textSecondary, fontSize = 11.sp, maxLines = 1)
            }
            Spacer(Modifier.height(4.dp))
            LinearProgressIndicator(
                progress = { fraction.coerceIn(0.04f, 1f) },
                color = p.accent,
                trackColor = p.trackRail,
                modifier = Modifier.fillMaxWidth().height(4.dp).clip(RoundedCornerShape(2.dp))
            )
        }
        Spacer(Modifier.width(10.dp))
        Text(count.toString(), color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
fun PlaylistDetailScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val pl = ui.playlistDetail
    if (ui.playlistDetailLoading && (pl == null || pl.tracks.isEmpty())) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator(color = p.accent)
        }
        return
    }
    if (pl == null) return

    val pinned = vm.isPlaylistPinned(pl)
    val isOwn = ui.user != null && pl.creatorId == ui.user.id && !pl.isMix
    val ctx = PlaybackContext(
        kind = if (pl.isMix) "mix" else if (pl.isAlbum) "album" else "playlist",
        id = pl.id,
        urn = pl.urn,
        title = pl.title,
        permalinkUrl = pl.permalinkUrl
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            CollectionHero(
                title = pl.title,
                kicker = when {
                    pl.isMix -> Strings.t(lang, "mixLabel")
                    pl.isAlbum -> Strings.t(lang, "albumLabel")
                    else -> Strings.t(lang, "playlistLabel")
                },
                tracks = pl.tracks,
                extraMeta = pl.creatorName,
                lang = lang
            ) {
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Button(
                        onClick = { vm.playPlaylistNow(pl, shuffle = false) },
                        colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Icon(Icons.Rounded.PlayArrow, null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(Strings.t(lang, "playAll"), fontSize = 12.sp)
                    }
                    OutlinedButton(
                        onClick = { vm.playPlaylistNow(pl, shuffle = true) },
                        border = BorderStroke(1.dp, p.hairlineStrong),
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp)
                    ) {
                        Text(Strings.t(lang, "shufflePlay"), color = p.textPrimary, fontSize = 12.sp)
                    }
                    IconButton(onClick = { vm.togglePinPlaylist(pl) }) {
                        Icon(
                            if (pinned) Icons.Rounded.PushPin else Icons.Outlined.PushPin,
                            Strings.t(lang, if (pinned) "unpinPlaylistBtn" else "pinPlaylistBtn"),
                            tint = if (pinned) p.accent else p.textSecondary
                        )
                    }
                    if (isOwn) {
                        IconButton(onClick = { vm.deletePlaylist(pl) }) {
                            Icon(Icons.Outlined.DeleteOutline, Strings.t(lang, "deletePlaylist"), tint = p.negative)
                        }
                    }
                }
            }
        }

        itemsIndexed(pl.tracks) { idx, tr ->
            TrackRow(
                track = tr,
                index = idx,
                isCurrent = player.nowPlaying?.id == tr.id,
                isPlaying = player.isPlaying,
                lang = lang,
                showRemoveFromPlaylist = isOwn,
                onClick = { vm.playerController.playTracks(pl.tracks, idx, ctx) },
                onArtistClick = { vm.openArtist(tr.artistId) },
                onLike = { vm.toggleTrackLike(tr) },
                onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                onPlayNext = { vm.playerController.enqueueNext(tr) },
                onStartStation = { vm.startTrackStation(tr) },
                onToggleOffline = { vm.toggleOfflineTrack(tr) },
                onRemoveFromPlaylist = { vm.removeTrackFromPlaylist(pl, tr.id) }
            )
        }
    }
}

@Composable
fun ArtistDetailScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val detail = ui.artistDetail

    if (ui.artistDetailLoading && detail == null) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator(color = p.accent)
        }
        return
    }
    if (detail == null || detail.user.id <= 0L) return

    val u = detail.user
    val isSelf = ui.user != null && ui.user.id == u.id
    var activeTab by remember(u.id) { mutableStateOf("tracks") }
    val tabs = buildList {
        add("tracks" to "${Strings.t(lang, "tracks")} (${detail.tracks.size})")
        add("likes" to "${Strings.t(lang, "profileLikesTab")} (${detail.likes.size})")
        add("reposts" to "${Strings.t(lang, "profileRepostsTab")} (${detail.reposts.size})")
        add("playlists" to "${Strings.t(lang, "playlists")} (${detail.playlists.size})")
        if (isSelf) add("top" to Strings.t(lang, "profileTopTab"))
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Surface(
                color = p.bgSurface,
                shape = RoundedCornerShape(16.dp),
                border = BorderStroke(1.dp, p.hairline)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        StudioArtwork(url = u.avatarUrl, modifier = Modifier.size(68.dp), round = true)
                        Spacer(Modifier.width(14.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(u.username, color = p.textPrimary, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                            val statsLine = "${Strings.formatCompactNumber(u.followersCount)} ${Strings.t(lang, "profileFollowersWord")} · ${Strings.formatCompactNumber(u.followingsCount)} ${Strings.t(lang, "profileFollowingsWord")}"
                            Text(statsLine, color = p.textSecondary, fontSize = 12.sp)
                            val loc = listOf(u.city, u.country).filter { it.isNotBlank() }.joinToString(", ")
                            if (loc.isNotEmpty()) Text(loc, color = p.textMuted, fontSize = 11.sp)
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (!isSelf) {
                            Button(
                                onClick = { vm.toggleArtistFollow(u.id) },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = if (u.followed) p.bgRaised else p.accent,
                                    contentColor = if (u.followed) p.textPrimary else p.accentInk
                                ),
                                shape = RoundedCornerShape(9.dp)
                            ) {
                                Text(Strings.t(lang, if (u.followed) "followingBtn" else "followBtn"), fontSize = 12.sp)
                            }
                            if (ui.user != null && u.permalinkUrl.isNotBlank()) {
                                OutlinedButton(
                                    onClick = { vm.fetchCopyLikes(u.permalinkUrl) },
                                    border = BorderStroke(1.dp, p.hairlineStrong)
                                ) {
                                    Text(Strings.t(lang, "copyLikesFromProfileBtn"), color = p.textPrimary, fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                tabs.forEach { (id, label) ->
                    val active = activeTab == id
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(if (active) p.accentSoft else p.bgSurface)
                            .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(8.dp))
                            .clickable { activeTab = id }
                            .padding(horizontal = 12.dp, vertical = 7.dp)
                    ) {
                        Text(label, color = if (active) p.accent else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                    }
                }
            }
        }

        when (activeTab) {
            "tracks", "likes", "reposts" -> {
                val list = when (activeTab) {
                    "likes" -> detail.likes
                    "reposts" -> detail.reposts
                    else -> detail.tracks
                }
                val ctx = PlaybackContext(kind = "artist", id = u.id, title = u.username)
                itemsIndexed(list) { idx, tr ->
                    TrackRow(
                        track = tr,
                        isCurrent = player.nowPlaying?.id == tr.id,
                        isPlaying = player.isPlaying,
                        lang = lang,
                        onClick = { vm.playerController.playTracks(list, idx, ctx) },
                        onLike = { vm.toggleTrackLike(tr) },
                        onAddToPlaylist = { vm.openAddToPlaylistModal(tr) },
                        onPlayNext = { vm.playerController.enqueueNext(tr) },
                        onStartStation = { vm.startTrackStation(tr) },
                        onToggleOffline = { vm.toggleOfflineTrack(tr) }
                    )
                }
            }
            "playlists" -> {
                item { PlaylistTwoColSection(Strings.t(lang, "playlists"), detail.playlists, lang, player, vm) }
            }
            "top" -> {
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("day" to "periodDay", "week" to "periodWeek", "month" to "periodMonth").forEach { (pid, key) ->
                            val active = ui.artistPeriod == pid
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (active) p.accentSoft else p.bgSurface)
                                    .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(8.dp))
                                    .clickable { vm.setArtistPeriod(pid) }
                                    .padding(horizontal = 10.dp, vertical = 6.dp)
                            ) {
                                Text(Strings.t(lang, key), color = if (active) p.accent else p.textSecondary, fontSize = 12.sp)
                            }
                        }
                    }
                }
                val periodStats = vm.getSelfPeriodStats(ui.artistPeriod)
                if (periodStats.topTracks.isEmpty()) {
                    item { Text(Strings.t(lang, "profileTopEmpty"), color = p.textMuted, fontSize = 13.sp) }
                } else {
                    itemsIndexed(periodStats.topTracks) { i, rank ->
                        val maxC = (periodStats.topTracks.firstOrNull()?.playCount ?: 1).coerceAtLeast(1)
                        StatRankRow(
                            rank = i + 1,
                            title = rank.track.title,
                            sub = rank.track.artistName,
                            artUrl = rank.track.artworkUrl,
                            count = rank.playCount,
                            fraction = rank.playCount.toFloat() / maxC.toFloat(),
                            onClick = {
                                vm.playerController.playTracks(periodStats.topTracks.map { it.track }, i, PlaybackContext(kind = "stats", title = Strings.t(lang, "profileTopTab")))
                            }
                        )
                    }
                }
            }
        }
    }
}
