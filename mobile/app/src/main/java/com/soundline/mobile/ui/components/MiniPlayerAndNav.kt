package com.soundline.mobile.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Explore
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.GraphicEq
import androidx.compose.material.icons.outlined.GridView
import androidx.compose.material.icons.outlined.LibraryMusic
import androidx.compose.material.icons.outlined.Radio
import androidx.compose.material.icons.outlined.Tune
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.soundline.mobile.audio.PlayerUiState
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.NavView
import com.soundline.mobile.ui.theme.LocalSoundlinePalette
import kotlinx.coroutines.flow.StateFlow

@Composable
fun MiniPlayerBar(
    playerState: PlayerUiState,
    positionFlow: StateFlow<Long>,
    boostPercent: Int,
    lang: String,
    onOpenNowPlaying: () -> Unit,
    onTogglePlayPause: () -> Unit,
    onNext: () -> Unit,
    onLike: () -> Unit,
    onOpenDsp: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    val track = playerState.nowPlaying ?: return

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(p.bgDeep)
            .clickable(onClick = onOpenNowPlaying)
    ) {
        MiniPlayerProgressBar(positionFlow = positionFlow, durationMs = playerState.durationMs)

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 10.dp, vertical = 7.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            StudioArtwork(url = track.artworkUrl, modifier = Modifier.size(44.dp), cornerRadius = 8.dp)
            Spacer(Modifier.width(10.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = track.title,
                    color = p.textPrimary,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = track.artistName.ifEmpty { "Soundline" },
                    color = p.textSecondary,
                    fontSize = 11.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            Box(
                modifier = Modifier
                    .clip(RoundedCornerShape(7.dp))
                    .background(p.bgRaised)
                    .border(1.dp, p.hairline, RoundedCornerShape(7.dp))
                    .clickable(onClick = onOpenDsp)
                    .padding(horizontal = 7.dp, vertical = 4.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Outlined.Tune, null, tint = p.textSecondary, modifier = Modifier.size(12.dp))
                    Spacer(Modifier.width(3.dp))
                    Text("${boostPercent}%", color = p.textSecondary, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                }
            }

            IconButton(onClick = onLike, modifier = Modifier.size(36.dp)) {
                Icon(
                    imageVector = if (track.liked) Icons.Rounded.Favorite else Icons.Outlined.FavoriteBorder,
                    contentDescription = Strings.t(lang, "like"),
                    tint = if (track.liked) p.accent else p.textSecondary,
                    modifier = Modifier.size(19.dp)
                )
            }

            Box(
                modifier = Modifier
                    .size(36.dp)
                    .clip(CircleShape)
                    .background(p.primaryBtnBg)
                    .clickable(onClick = onTogglePlayPause),
                contentAlignment = Alignment.Center
            ) {
                if (playerState.isBuffering) {
                    CircularProgressIndicator(
                        color = p.primaryBtnInk,
                        strokeWidth = 2.dp,
                        modifier = Modifier.size(16.dp)
                    )
                } else {
                    Icon(
                        imageVector = if (playerState.isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = Strings.t(lang, "playPause"),
                        tint = p.primaryBtnInk,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            IconButton(onClick = onNext, modifier = Modifier.size(36.dp)) {
                Icon(
                    imageVector = Icons.Rounded.SkipNext,
                    contentDescription = Strings.t(lang, "next"),
                    tint = p.textPrimary,
                    modifier = Modifier.size(22.dp)
                )
            }
        }
        HorizontalDivider(color = p.hairline, thickness = 1.dp)
    }
}

private data class BottomNavTab(
    val view: NavView,
    val labelKey: String,
    val icon: ImageVector
)

@Composable
private fun MiniPlayerProgressBar(
    positionFlow: StateFlow<Long>,
    durationMs: Long
) {
    val p = LocalSoundlinePalette.current
    val pos by positionFlow.collectAsStateWithLifecycle()
    val progress = if (durationMs > 0L) (pos.toFloat() / durationMs.toFloat()).coerceIn(0f, 1f) else 0f
    Canvas(
        modifier = Modifier
            .fillMaxWidth()
            .height(2.dp)
            .background(p.trackRail)
    ) {
        if (progress > 0f) {
            drawRect(color = p.accent, size = Size(size.width * progress, size.height))
        }
    }
}

@Composable
fun SoundlineBottomNav(
    currentView: NavView,
    lang: String,
    onSelect: (NavView) -> Unit
) {
    val p = LocalSoundlinePalette.current
    val tabs = listOf(
        BottomNavTab(NavView.DISCOVER, "discover", Icons.Outlined.Explore),
        BottomNavTab(NavView.MIXES, "mixesNav", Icons.Outlined.GridView),
        BottomNavTab(NavView.STREAM, "stream", Icons.Outlined.Radio),
        BottomNavTab(NavView.MIXLAB, "mixLabNav", Icons.Outlined.GraphicEq),
        BottomNavTab(NavView.COLLECTION, "navCollection", Icons.Outlined.LibraryMusic)
    )
    val collectionViews = setOf(
        NavView.COLLECTION, NavView.LIKES, NavView.LIBRARY, NavView.HISTORY,
        NavView.OFFLINE, NavView.STATS, NavView.SETTINGS, NavView.ABOUT
    )

    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(p.bgShell)
            .navigationBarsPadding()
            .padding(horizontal = 4.dp, vertical = 6.dp),
        horizontalArrangement = Arrangement.SpaceAround,
        verticalAlignment = Alignment.CenterVertically
    ) {
        tabs.forEach { tab ->
            val selected = currentView == tab.view || (tab.view == NavView.COLLECTION && currentView in collectionViews)
            val tint = if (selected) p.accent else p.textSecondary
            Column(
                modifier = Modifier
                    .weight(1f)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable { onSelect(tab.view) }
                    .padding(vertical = 4.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Icon(
                    imageVector = tab.icon,
                    contentDescription = Strings.t(lang, tab.labelKey),
                    tint = tint,
                    modifier = Modifier.size(21.dp)
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = Strings.t(lang, tab.labelKey),
                    color = tint,
                    fontSize = 10.sp,
                    fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}
