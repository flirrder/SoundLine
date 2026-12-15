package com.soundline.mobile.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.soundline.mobile.ui.theme.LocalSoundlinePalette

@Composable
fun SoundlineBrandMark(
    size: Dp = 20.dp,
    modifier: Modifier = Modifier
) {
    val p = LocalSoundlinePalette.current
    Canvas(modifier = modifier.size(size)) {
        val scaleX = this.size.width / 20f
        val scaleY = this.size.height / 20f
        val radius = CornerRadius(1f * scaleX, 1f * scaleY)
        val bars = listOf(
            Triple(1.7f, 7.0f, 6.0f) to p.accent,
            Triple(5.3f, 4.5f, 11.0f) to p.accent,
            Triple(8.9f, 2.0f, 16.0f) to p.accent,
            Triple(12.5f, 5.0f, 10.0f) to if (p.id == "monochrome") p.textSecondary else p.textPrimary,
            Triple(16.1f, 3.5f, 13.0f) to if (p.id == "monochrome") p.textSecondary else p.textPrimary
        )
        bars.forEach { (geom, color) ->
            val (x, y, h) = geom
            drawRoundRect(
                color = color,
                topLeft = Offset(x * scaleX, y * scaleY),
                size = Size(2.2f * scaleX, h * scaleY),
                cornerRadius = radius
            )
        }
    }
}
