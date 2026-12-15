package com.soundline.mobile.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soundline.mobile.audio.PlayerUiState
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.NavView
import com.soundline.mobile.ui.SoundlineUiState
import com.soundline.mobile.ui.SoundlineViewModel
import com.soundline.mobile.ui.components.PlaylistCard
import com.soundline.mobile.ui.components.StudioEmptyState
import com.soundline.mobile.ui.theme.LocalSoundlinePalette

@Composable
fun MixesScreen(
    ui: SoundlineUiState,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language

    if (ui.discoverLoading && ui.mixSections.isEmpty()) {
        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            CircularProgressIndicator(color = p.accent)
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

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(Strings.t(lang, "mixesTitle"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    Text(Strings.t(lang, "mixesSub"), color = p.textSecondary, fontSize = 12.sp)
                }
                Button(
                    onClick = { vm.navigateTo(NavView.MIXLAB) },
                    colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                    shape = RoundedCornerShape(9.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                ) {
                    Text(Strings.t(lang, "mixLabNav"), fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        if (dailyDrops.isEmpty() && personalMixes.isEmpty() && ui.recentMixes.isEmpty() && otherSections.isEmpty()) {
            item {
                StudioEmptyState(
                    title = Strings.t(lang, "mixesTitle"),
                    description = Strings.t(lang, "mixesSignInHint"),
                    actionLabel = if (ui.user == null) Strings.t(lang, "signInFull") else Strings.t(lang, "mixLabNav"),
                    onAction = {
                        if (ui.user == null) vm.setAuthWebViewOpen(true) else vm.navigateTo(NavView.MIXLAB)
                    }
                )
            }
        }

        if (dailyDrops.isNotEmpty()) {
            item { PlaylistTwoColSection(Strings.t(lang, "dailyDropsSection"), dailyDrops, lang, player, vm) }
        }
        if (personalMixes.isNotEmpty()) {
            item { PlaylistTwoColSection(Strings.t(lang, "yourMixesSection"), personalMixes, lang, player, vm) }
        }
        if (ui.recentMixes.isNotEmpty()) {
            item { PlaylistTwoColSection(Strings.t(lang, "recentMixesTitle"), ui.recentMixes, lang, player, vm) }
        }
        otherSections.forEach { sec ->
            if (sec.items.isNotEmpty()) {
                item { PlaylistTwoColSection(sec.title, sec.items, lang, player, vm) }
            }
        }
    }
}

@Composable
fun PlaylistTwoColSection(
    title: String,
    items: List<Playlist>,
    lang: String,
    player: PlayerUiState,
    vm: SoundlineViewModel
) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        SectionHeader(title = title, meta = items.size.toString())
        items.chunked(2).forEach { pair ->
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                pair.forEach { pl ->
                    val playing = player.isPlaying && player.playbackContext?.let {
                        (pl.id > 0 && it.id == pl.id) || (pl.urn.isNotEmpty() && it.urn == pl.urn)
                    } == true
                    PlaylistCard(
                        playlist = pl,
                        lang = lang,
                        isPlaying = playing,
                        onClick = { vm.openPlaylist(pl) },
                        onPlay = { vm.playPlaylistNow(pl) },
                        modifier = Modifier.weight(1f)
                    )
                }
                if (pair.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
}
