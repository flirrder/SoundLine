package com.soundline.mobile.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.DeleteOutline
import androidx.compose.material.icons.outlined.FolderOpen
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soundline.mobile.audio.PlayerUiState
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.theme.LocalSoundlinePalette

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QueueBottomSheet(
    playerState: PlayerUiState,
    lang: String,
    onDismiss: () -> Unit,
    onJumpTo: (Int) -> Unit,
    onRemoveAt: (Int) -> Unit,
    onClear: () -> Unit,
    onOpenLocalFile: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = p.bgPopover,
        contentColor = p.textPrimary
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp)
                .padding(bottom = 24.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(Strings.t(lang, "queue"), color = p.textPrimary, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    val sub = buildString {
                        append("${playerState.queue.size} ${Strings.t(lang, "tracks").lowercase()}")
                        playerState.playbackContext?.title?.takeIf { it.isNotBlank() }?.let {
                            append(" · $it")
                        }
                    }
                    Text(sub, color = p.textSecondary, fontSize = 12.sp)
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onOpenLocalFile) {
                        Icon(Icons.Outlined.FolderOpen, Strings.t(lang, "openLocalFile"), tint = p.textSecondary)
                    }
                    TextButton(onClick = onClear) {
                        Text(Strings.t(lang, "clear"), color = p.textSecondary, fontSize = 13.sp)
                    }
                }
            }

            HorizontalDivider(color = p.hairline, modifier = Modifier.padding(vertical = 8.dp))

            if (playerState.queue.isEmpty()) {
                StudioEmptyState(
                    title = Strings.t(lang, "queue"),
                    description = Strings.t(lang, "nothingPlaying")
                )
            } else {
                LazyColumn(modifier = Modifier.heightIn(max = 420.dp)) {
                    itemsIndexed(playerState.queue) { idx, tr ->
                        val active = idx == playerState.queueIndex
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(8.dp))
                                .background(if (active) p.accentSoft else androidx.compose.ui.graphics.Color.Transparent)
                                .clickable { onJumpTo(idx) }
                                .padding(horizontal = 8.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            StudioArtwork(url = tr.artworkUrl, modifier = Modifier.size(40.dp), cornerRadius = 6.dp)
                            Spacer(Modifier.width(10.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    tr.title,
                                    color = if (active) p.accent else p.textPrimary,
                                    fontSize = 13.sp,
                                    fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    tr.artistName,
                                    color = p.textSecondary,
                                    fontSize = 11.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            IconButton(onClick = { onRemoveAt(idx) }, modifier = Modifier.size(32.dp)) {
                                Icon(Icons.Outlined.Close, null, tint = p.textMuted, modifier = Modifier.size(16.dp))
                            }
                        }
                    }
                }
            }
        }
    }
}
