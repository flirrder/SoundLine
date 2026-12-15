package com.soundline.mobile.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
import com.soundline.mobile.ui.components.StudioArtwork
import com.soundline.mobile.ui.components.StudioEmptyState
import com.soundline.mobile.ui.components.StudioSearchField
import com.soundline.mobile.ui.components.TrackRow
import com.soundline.mobile.ui.theme.LocalSoundlinePalette

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SearchScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    var queryDraft by remember(ui.searchQuery) { mutableStateOf(ui.searchQuery) }
    val categories = listOf(
        "tracks" to "tracks",
        "playlists" to "playlists",
        "albums" to "albums",
        "users" to "artists"
    )
    val quickGenres = listOf("Electronic", "Phonk", "Hip Hop", "Ambient", "Drum & Bass", "House", "Synthwave", "Indie")

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StudioSearchField(
                    value = queryDraft,
                    onValueChange = { queryDraft = it },
                    placeholder = Strings.t(lang, "searchPlaceholder"),
                    modifier = Modifier.weight(1f)
                )
                Button(
                    onClick = { vm.performSearch(queryDraft, ui.searchCategory) },
                    colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                    shape = RoundedCornerShape(10.dp),
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 10.dp)
                ) {
                    Text(Strings.t(lang, "search"), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        item {
            Row(
                modifier = Modifier.horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                categories.forEach { (cat, key) ->
                    val active = ui.searchCategory == cat
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(if (active) p.accentSoft else p.bgSurface)
                            .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(8.dp))
                            .clickable { vm.performSearch(queryDraft, cat) }
                            .padding(horizontal = 12.dp, vertical = 7.dp)
                    ) {
                        Text(Strings.t(lang, key), color = if (active) p.accent else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                    }
                }
            }
        }

        if (ui.searchQuery.isEmpty()) {
            item {
                StudioEmptyState(
                    title = Strings.t(lang, "search"),
                    description = Strings.t(lang, "emptySearch")
                )
            }
            item {
                Text(Strings.t(lang, "genreExploreLabel"), color = p.textSecondary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                Spacer(Modifier.height(8.dp))
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    quickGenres.forEach { genre ->
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(18.dp))
                                .background(p.bgSurface)
                                .border(1.dp, p.hairline, RoundedCornerShape(18.dp))
                                .clickable {
                                    queryDraft = genre
                                    vm.performSearch(genre, ui.searchCategory)
                                }
                                .padding(horizontal = 12.dp, vertical = 7.dp)
                        ) {
                            Text(genre, color = p.textPrimary, fontSize = 12.sp)
                        }
                    }
                }
            }
        } else if (ui.searchLoading) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = p.accent)
                }
            }
        } else {
            when (ui.searchCategory) {
                "tracks" -> {
                    if (ui.searchTracks.isEmpty()) {
                        item { StudioEmptyState(ui.searchQuery, Strings.t(lang, "noResults")) }
                    } else {
                        val ctx = PlaybackContext(kind = "search", title = ui.searchQuery)
                        itemsIndexed(ui.searchTracks) { idx, tr ->
                            TrackRow(
                                track = tr,
                                isCurrent = player.nowPlaying?.id == tr.id,
                                isPlaying = player.isPlaying,
                                lang = lang,
                                onClick = { vm.playerController.playTracks(ui.searchTracks, idx, ctx) },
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
                "playlists", "albums" -> {
                    if (ui.searchPlaylists.isEmpty()) {
                        item { StudioEmptyState(ui.searchQuery, Strings.t(lang, "noResults")) }
                    } else {
                        item { PlaylistTwoColSection(ui.searchQuery, ui.searchPlaylists, lang, player, vm) }
                    }
                }
                "users" -> {
                    if (ui.searchUsers.isEmpty()) {
                        item { StudioEmptyState(ui.searchQuery, Strings.t(lang, "noResults")) }
                    } else {
                        items(ui.searchUsers) { u ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(p.bgSurface)
                                    .border(1.dp, p.hairline, RoundedCornerShape(10.dp))
                                    .clickable { vm.openArtist(u.id) }
                                    .padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                StudioArtwork(url = u.avatarUrl, modifier = Modifier.size(46.dp), round = true)
                                Spacer(Modifier.width(12.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(u.username, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text("${Strings.formatCompactNumber(u.followersCount)} ${Strings.t(lang, "profileFollowersWord")}", color = p.textSecondary, fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
