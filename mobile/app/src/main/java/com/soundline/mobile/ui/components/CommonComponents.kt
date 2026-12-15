package com.soundline.mobile.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Album
import androidx.compose.material.icons.outlined.DownloadDone
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.HeartBroken
import androidx.compose.material.icons.outlined.MoreVert
import androidx.compose.material.icons.outlined.PlaylistAdd
import androidx.compose.material.icons.outlined.QueueMusic
import androidx.compose.material.icons.outlined.Radio
import androidx.compose.material.icons.outlined.Repeat
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Shuffle
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil3.compose.AsyncImage
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.Strings
import com.soundline.mobile.core.Track
import com.soundline.mobile.ui.theme.LocalSoundlinePalette

@Composable
fun StudioArtwork(
    url: String,
    modifier: Modifier = Modifier,
    cornerRadius: Dp = 8.dp,
    round: Boolean = false
) {
    val p = LocalSoundlinePalette.current
    val shape = if (round) CircleShape else RoundedCornerShape(cornerRadius)
    Box(
        modifier = modifier
            .clip(shape)
            .background(p.bgRaised)
            .border(1.dp, p.hairline, shape),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = Icons.Outlined.Album,
            contentDescription = null,
            tint = p.textMuted,
            modifier = Modifier.size(22.dp)
        )
        if (url.isNotBlank()) {
            AsyncImage(
                model = url,
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        }
    }
}

@Composable
fun MosaicCover(
    tracks: List<Track>,
    modifier: Modifier = Modifier,
    cornerRadius: Dp = 12.dp
) {
    val p = LocalSoundlinePalette.current
    val arts = tracks.mapNotNull { it.artworkUrl.takeIf { url -> url.isNotBlank() } }.distinct().take(4)
    val shape = RoundedCornerShape(cornerRadius)
    if (arts.size < 4) {
        StudioArtwork(url = arts.firstOrNull().orEmpty(), modifier = modifier, cornerRadius = cornerRadius)
    } else {
        Column(
            modifier = modifier
                .clip(shape)
                .border(1.dp, p.hairline, shape)
                .background(p.bgRaised)
        ) {
            Row(modifier = Modifier.weight(1f)) {
                AsyncImage(model = arts[0], contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.weight(1f).fillMaxHeight())
                AsyncImage(model = arts[1], contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.weight(1f).fillMaxHeight())
            }
            Row(modifier = Modifier.weight(1f)) {
                AsyncImage(model = arts[2], contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.weight(1f).fillMaxHeight())
                AsyncImage(model = arts[3], contentDescription = null, contentScale = ContentScale.Crop, modifier = Modifier.weight(1f).fillMaxHeight())
            }
        }
    }
}

@Composable
fun TrackRow(
    track: Track,
    index: Int? = null,
    isCurrent: Boolean = false,
    isPlaying: Boolean = false,
    lang: String = "ru",
    showDislike: Boolean = false,
    showRemoveFromPlaylist: Boolean = false,
    onClick: () -> Unit,
    onArtistClick: (() -> Unit)? = null,
    onLike: () -> Unit,
    onDislike: (() -> Unit)? = null,
    onAddToPlaylist: (() -> Unit)? = null,
    onPlayNext: (() -> Unit)? = null,
    onStartStation: (() -> Unit)? = null,
    onToggleOffline: (() -> Unit)? = null,
    onRemoveFromPlaylist: (() -> Unit)? = null
) {
    val p = LocalSoundlinePalette.current
    var menuOpen by remember { mutableStateOf(false) }

    val rowBg = if (isCurrent) p.accentSoft else Color.Transparent
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(rowBg)
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (index != null) {
            Text(
                text = (index + 1).toString(),
                color = if (isCurrent) p.accent else p.textMuted,
                fontSize = 12.sp,
                fontWeight = if (isCurrent) FontWeight.Bold else FontWeight.Medium,
                modifier = Modifier.width(24.dp)
            )
        }

        Box(modifier = Modifier.size(48.dp)) {
            StudioArtwork(url = track.artworkUrl, modifier = Modifier.fillMaxSize(), cornerRadius = 8.dp)
            if (isCurrent) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .clip(RoundedCornerShape(8.dp))
                        .background(Color.Black.copy(alpha = 0.45f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = null,
                        tint = p.accent,
                        modifier = Modifier.size(22.dp)
                    )
                }
            }
        }

        Spacer(Modifier.width(12.dp))

        Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = track.title.ifEmpty { "Track" },
                    color = if (isCurrent) p.accent else p.textPrimary,
                    fontSize = 14.sp,
                    fontWeight = if (isCurrent) FontWeight.SemiBold else FontWeight.Medium,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f, fill = false)
                )
                if (track.isSnipped) {
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = Strings.t(lang, "previewTag"),
                        color = p.accent,
                        fontSize = 10.sp,
                        modifier = Modifier
                            .clip(RoundedCornerShape(4.dp))
                            .background(p.accentSoft)
                            .padding(horizontal = 5.dp, vertical = 1.dp)
                    )
                }
                if (track.offlineCached) {
                    Spacer(Modifier.width(5.dp))
                    Icon(
                        imageVector = Icons.Outlined.DownloadDone,
                        contentDescription = null,
                        tint = p.positive,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }
            Spacer(Modifier.height(2.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = track.artistName.ifEmpty { "SoundCloud" },
                    color = p.textSecondary,
                    fontSize = 12.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier
                        .weight(1f, fill = false)
                        .let { mod ->
                            if (onArtistClick != null && track.artistId > 0L) mod.clickable { onArtistClick() } else mod
                        }
                )
                if (track.durationMs > 0L) {
                    Text(
                        text = " · ${Strings.formatMs(track.durationMs)}",
                        color = p.textMuted,
                        fontSize = 11.sp
                    )
                }
            }
            if (track.repostedBy.isNotEmpty()) {
                Text(
                    text = "${Strings.t(lang, "repostBy")} ${track.repostedBy}",
                    color = p.textMuted,
                    fontSize = 11.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }

        if (showDislike && onDislike != null) {
            IconButton(onClick = onDislike, modifier = Modifier.size(34.dp)) {
                Icon(
                    imageVector = Icons.Outlined.HeartBroken,
                    contentDescription = Strings.t(lang, "dislikeTrack"),
                    tint = p.textMuted,
                    modifier = Modifier.size(18.dp)
                )
            }
        }

        IconButton(onClick = onLike, modifier = Modifier.size(34.dp)) {
            Icon(
                imageVector = if (track.liked) Icons.Rounded.Favorite else Icons.Outlined.FavoriteBorder,
                contentDescription = Strings.t(lang, "like"),
                tint = if (track.liked) p.accent else p.textSecondary,
                modifier = Modifier.size(18.dp)
            )
        }

        Box {
            IconButton(onClick = { menuOpen = true }, modifier = Modifier.size(34.dp)) {
                Icon(
                    imageVector = Icons.Outlined.MoreVert,
                    contentDescription = Strings.t(lang, "moreActions"),
                    tint = p.textSecondary,
                    modifier = Modifier.size(18.dp)
                )
            }
            DropdownMenu(
                expanded = menuOpen,
                onDismissRequest = { menuOpen = false },
                containerColor = p.bgPopover
            ) {
                if (onPlayNext != null) {
                    DropdownMenuItem(
                        text = { Text(Strings.t(lang, "playNext"), color = p.textPrimary) },
                        leadingIcon = { Icon(Icons.Outlined.QueueMusic, null, tint = p.textSecondary) },
                        onClick = { menuOpen = false; onPlayNext() }
                    )
                }
                if (onStartStation != null && track.id > 0L) {
                    DropdownMenuItem(
                        text = { Text(Strings.t(lang, "station"), color = p.textPrimary) },
                        leadingIcon = { Icon(Icons.Outlined.Radio, null, tint = p.textSecondary) },
                        onClick = { menuOpen = false; onStartStation() }
                    )
                }
                if (onAddToPlaylist != null && track.id > 0L) {
                    DropdownMenuItem(
                        text = { Text(Strings.t(lang, "addToPlaylist"), color = p.textPrimary) },
                        leadingIcon = { Icon(Icons.Outlined.PlaylistAdd, null, tint = p.textSecondary) },
                        onClick = { menuOpen = false; onAddToPlaylist() }
                    )
                }
                if (onToggleOffline != null && track.id > 0L) {
                    DropdownMenuItem(
                        text = {
                            Text(
                                Strings.t(lang, if (track.offlineCached) "removeOfflineBtn" else "offlineSaveBtn"),
                                color = p.textPrimary
                            )
                        },
                        leadingIcon = { Icon(Icons.Rounded.Download, null, tint = p.textSecondary) },
                        onClick = { menuOpen = false; onToggleOffline() }
                    )
                }
                if (showRemoveFromPlaylist && onRemoveFromPlaylist != null) {
                    DropdownMenuItem(
                        text = { Text(Strings.t(lang, "removeFromPlBtn"), color = p.negative) },
                        onClick = { menuOpen = false; onRemoveFromPlaylist() }
                    )
                }
            }
        }
    }
}

@Composable
fun PlaylistCard(
    playlist: Playlist,
    lang: String,
    isPlaying: Boolean = false,
    onClick: () -> Unit,
    onPlay: () -> Unit,
    modifier: Modifier = Modifier
) {
    val p = LocalSoundlinePalette.current
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(p.bgSurface)
            .border(1.dp, if (isPlaying) p.accentBorder else p.hairline, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(10.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
        ) {
            StudioArtwork(url = playlist.artworkUrl, modifier = Modifier.fillMaxSize(), cornerRadius = 8.dp)
            Box(
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .padding(6.dp)
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(p.accent)
                    .clickable(onClick = onPlay),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                    contentDescription = Strings.t(lang, "playAll"),
                    tint = p.accentInk,
                    modifier = Modifier.size(18.dp)
                )
            }
        }
        Spacer(Modifier.height(8.dp))
        Text(
            text = playlist.title.ifEmpty { Strings.t(lang, "playlistLabel") },
            color = p.textPrimary,
            fontSize = 13.sp,
            fontWeight = FontWeight.SemiBold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        val sub = when {
            playlist.creatorName.isNotEmpty() -> playlist.creatorName
            playlist.isMix -> Strings.t(lang, "personalMixLabel")
            playlist.isAlbum -> Strings.t(lang, "albumLabel")
            else -> "${playlist.trackCount} ${Strings.t(lang, "tracks").lowercase()}"
        }
        Text(
            text = sub,
            color = p.textSecondary,
            fontSize = 11.sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
fun CollectionHero(
    title: String,
    kicker: String,
    tracks: List<Track>,
    extraMeta: String = "",
    lang: String,
    actionContent: @Composable () -> Unit = {}
) {
    val p = LocalSoundlinePalette.current
    Surface(
        color = p.bgSurface,
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, p.hairline),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            MosaicCover(tracks = tracks, modifier = Modifier.size(76.dp), cornerRadius = 10.dp)
            Spacer(Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = kicker.uppercase(),
                    color = p.accent,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 0.6.sp
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = title,
                    color = p.textPrimary,
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                val meta = listOfNotNull(
                    "${tracks.size} ${Strings.t(lang, "tracks").lowercase()}",
                    extraMeta.takeIf { it.isNotBlank() }
                ).joinToString(" · ")
                Text(text = meta, color = p.textSecondary, fontSize = 12.sp)
                Spacer(Modifier.height(8.dp))
                actionContent()
            }
        }
    }
}

@Composable
fun CollectionToolbar(
    filterQuery: String,
    onFilterChange: (String) -> Unit,
    onPlayAll: () -> Unit,
    onShuffle: () -> Unit,
    lang: String
) {
    val p = LocalSoundlinePalette.current
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Button(
                onClick = onPlayAll,
                colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                shape = RoundedCornerShape(9.dp),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
            ) {
                Icon(Icons.Rounded.PlayArrow, null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text(Strings.t(lang, "playAll"), fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
            OutlinedButton(
                onClick = onShuffle,
                border = BorderStroke(1.dp, p.hairlineStrong),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = p.textPrimary),
                shape = RoundedCornerShape(9.dp),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp)
            ) {
                Icon(Icons.Outlined.Shuffle, null, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(6.dp))
                Text(Strings.t(lang, "shufflePlay"), fontSize = 13.sp)
            }
        }

        StudioSearchField(
            value = filterQuery,
            onValueChange = onFilterChange,
            placeholder = Strings.t(lang, "filterPlaceholder")
        )
    }
}

@Composable
fun StudioSearchField(
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String,
    modifier: Modifier = Modifier
) {
    val p = LocalSoundlinePalette.current
    Row(
        modifier = modifier
            .fillMaxWidth()
            .height(42.dp)
            .clip(RoundedCornerShape(10.dp))
            .background(p.bgRaised)
            .border(1.dp, p.hairline, RoundedCornerShape(10.dp))
            .padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(Icons.Outlined.Search, null, tint = p.textMuted, modifier = Modifier.size(16.dp))
        Spacer(Modifier.width(8.dp))
        Box(modifier = Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
            if (value.isEmpty()) {
                Text(placeholder, color = p.textMuted, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                singleLine = true,
                textStyle = TextStyle(color = p.textPrimary, fontSize = 13.sp),
                cursorBrush = SolidColor(p.accent),
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
fun StudioEmptyState(
    title: String,
    description: String,
    actionLabel: String? = null,
    onAction: (() -> Unit)? = null
) {
    val p = LocalSoundlinePalette.current
    Surface(
        color = p.bgSurface,
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, p.hairline),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(title, color = p.textPrimary, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
            Spacer(Modifier.height(6.dp))
            Text(description, color = p.textSecondary, fontSize = 13.sp)
            if (actionLabel != null && onAction != null) {
                Spacer(Modifier.height(14.dp))
                Button(
                    onClick = onAction,
                    colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                    shape = RoundedCornerShape(9.dp)
                ) {
                    Text(actionLabel, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
fun WaveformScrubber(
    samples: List<Float>,
    progress: Float,
    onSeekFraction: (Float) -> Unit,
    modifier: Modifier = Modifier
) {
    val p = LocalSoundlinePalette.current
    val bars = remember(samples) {
        if (samples.isNotEmpty()) samples else List(64) { i ->
            val t = i / 64f
            (0.28f + 0.55f * kotlin.math.abs(kotlin.math.sin(t * 14.0)).toFloat())
        }
    }
    var boxWidthPx by remember { mutableStateOf(1f) }

    Canvas(
        modifier = modifier
            .fillMaxWidth()
            .height(48.dp)
            .pointerInput(bars) {
                detectTapGestures { offset ->
                    val w = size.width.toFloat().coerceAtLeast(1f)
                    onSeekFraction((offset.x / w).coerceIn(0f, 1f))
                }
            }
            .pointerInput(bars) {
                detectHorizontalDragGestures { change, _ ->
                    change.consume()
                    val w = size.width.toFloat().coerceAtLeast(1f)
                    onSeekFraction((change.position.x / w).coerceIn(0f, 1f))
                }
            }
    ) {
        boxWidthPx = size.width
        val count = bars.size
        val gap = 2.dp.toPx()
        val barW = ((size.width - gap * (count - 1)) / count).coerceAtLeast(1.5f)
        val clampedProg = progress.coerceIn(0f, 1f)
        val playedX = clampedProg * size.width

        for (i in 0 until count) {
            val x = i * (barW + gap)
            val h = (bars[i].coerceIn(0.08f, 1f) * size.height * 0.88f)
            val y = (size.height - h) / 2f
            val isPlayed = x + barW * 0.5f <= playedX
            drawRoundRect(
                color = if (isPlayed) p.accent else p.trackRail,
                topLeft = Offset(x, y),
                size = Size(barW, h),
                cornerRadius = CornerRadius(barW * 0.5f, barW * 0.5f)
            )
        }
    }
}

@Composable
fun SpectrumVisualizer(
    bars: FloatArray,
    modifier: Modifier = Modifier,
    overlayMode: Boolean = false
) {
    val p = LocalSoundlinePalette.current
    Canvas(
        modifier = modifier
            .fillMaxWidth()
            .let { if (overlayMode) it else it.height(104.dp) }
    ) {
        val count = bars.size.coerceAtLeast(1)
        val gap = if (overlayMode) 3.dp.toPx() else 4.dp.toPx()
        val barW = ((size.width - gap * (count - 1)) / count).coerceAtLeast(2f)
        for (i in 0 until count) {
            val level = bars[i].coerceIn(0f, 1f)
            val minH = if (overlayMode) 3.dp.toPx() else 4.dp.toPx()
            val h = maxOf(minH, level * size.height * 0.92f)
            val x = i * (barW + gap)
            val y = size.height - h
            val barColor = if (overlayMode) {
                if (level > 0.55f) p.accent.copy(alpha = 0.52f)
                else Color.White.copy(alpha = 0.22f + level * 0.34f)
            } else {
                if (level > 0.65f) p.accent else p.accent.copy(alpha = 0.62f + level * 0.38f)
            }
            drawRoundRect(
                color = barColor,
                topLeft = Offset(x, y),
                size = Size(barW, h),
                cornerRadius = CornerRadius(3.dp.toPx(), 3.dp.toPx())
            )
        }
    }
}
