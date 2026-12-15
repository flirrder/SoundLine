package com.soundline.mobile.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soundline.mobile.audio.SoundlineAudioProcessor
import com.soundline.mobile.core.AppSettings
import com.soundline.mobile.core.EqPreset
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.theme.LocalSoundlinePalette
import java.util.Locale
import kotlin.math.roundToInt

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DspBottomSheet(
    settings: AppSettings,
    summary: String,
    lang: String,
    onDismiss: () -> Unit,
    onSelectPreset: (EqPreset) -> Unit,
    onSetBandDb: (Int, Float) -> Unit,
    onBoostChange: (Int) -> Unit,
    onReverbChange: (Int) -> Unit,
    onSpeedChange: (Float) -> Unit,
    onPitchLockChange: (Boolean) -> Unit,
    onCrossfadeChange: (Int) -> Unit,
    onNormalizeChange: (Boolean) -> Unit,
    onReset: () -> Unit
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
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(Strings.t(lang, "dspTitle"), color = p.textPrimary, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    Text(summary, color = p.textSecondary, fontSize = 12.sp)
                }
                TextButton(onClick = onReset, contentPadding = PaddingValues(horizontal = 10.dp)) {
                    Text(Strings.t(lang, "eqReset"), color = p.accent, fontSize = 13.sp)
                }
            }

            // Presets
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                val presets = listOf(
                    EqPreset.DEFAULT to "eqDefault",
                    EqPreset.VOICE to "eqVoice",
                    EqPreset.BASS to "eqBass",
                    EqPreset.CLUB to "eqClub",
                    EqPreset.CUSTOM to "eqCustom"
                )
                presets.forEach { (preset, key) ->
                    val active = settings.eqPreset == preset.id
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(if (active) p.accentSoft else p.bgRaised)
                            .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(8.dp))
                            .clickable { onSelectPreset(preset) }
                            .padding(horizontal = 12.dp, vertical = 7.dp)
                    ) {
                        Text(
                            text = Strings.t(lang, key),
                            color = if (active) p.accent else p.textSecondary,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }
            }

            // 10-band EQ rack (all 10 studio faders fit cleanly without overlap)
            Surface(
                color = p.bgSurface,
                shape = RoundedCornerShape(12.dp),
                border = BorderStroke(1.dp, p.hairline)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.spacedBy(2.dp)
                ) {
                    SoundlineAudioProcessor.BAND_LABELS.forEachIndexed { idx, label ->
                        val db = settings.eqBandsDb.getOrElse(idx) { 0f }
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier.weight(1f)
                        ) {
                            Text(
                                text = if (db >= 0f) "+${db.roundToInt()}" else "${db.roundToInt()}",
                                color = if (kotlin.math.abs(db) > 0.2f) p.accent else p.textMuted,
                                fontSize = 9.sp,
                                maxLines = 1
                            )
                            Spacer(Modifier.height(6.dp))
                            VerticalEqSlider(
                                value = db,
                                onValueChange = { onSetBandDb(idx, it) },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(112.dp)
                            )
                            Spacer(Modifier.height(6.dp))
                            Text(label, color = p.textSecondary, fontSize = 9.sp, maxLines = 1)
                        }
                    }
                }
            }

            // Boost & Reverb
            DspModuleCard(
                label = Strings.t(lang, "dspBoostLabel"),
                valueText = "${settings.boostPercent}%"
            ) {
                Slider(
                    value = settings.boostPercent.toFloat(),
                    onValueChange = { onBoostChange(((it / 5f).roundToInt() * 5).coerceIn(0, 600)) },
                    valueRange = 0f..600f,
                    colors = SliderDefaults.colors(thumbColor = p.accent, activeTrackColor = p.accent, inactiveTrackColor = p.trackRail)
                )
            }

            DspModuleCard(
                label = Strings.t(lang, "dspReverbLabel"),
                valueText = "${settings.reverbPercent}%"
            ) {
                Slider(
                    value = settings.reverbPercent.toFloat(),
                    onValueChange = { onReverbChange(it.roundToInt().coerceIn(0, 100)) },
                    valueRange = 0f..100f,
                    colors = SliderDefaults.colors(thumbColor = p.accent, activeTrackColor = p.accent, inactiveTrackColor = p.trackRail)
                )
            }

            // Speed & Pitch Lock
            Surface(
                color = p.bgSurface,
                shape = RoundedCornerShape(12.dp),
                border = BorderStroke(1.dp, p.hairline)
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(Strings.t(lang, "dspSpeedLabel"), color = p.textSecondary, fontSize = 13.sp)
                            Spacer(Modifier.width(8.dp))
                            Text(
                                String.format(Locale.US, "%.2fx", settings.playbackSpeed),
                                color = p.accent,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(Strings.t(lang, "dspPitchLock"), color = p.textSecondary, fontSize = 12.sp)
                            Spacer(Modifier.width(6.dp))
                            Switch(
                                checked = settings.preservePitch,
                                onCheckedChange = onPitchLockChange,
                                colors = SwitchDefaults.colors(checkedThumbColor = p.accentInk, checkedTrackColor = p.accent)
                            )
                        }
                    }

                    Slider(
                        value = settings.playbackSpeed,
                        onValueChange = {
                            val snapped = (it * 100f).roundToInt() / 100f
                            onSpeedChange(snapped.coerceIn(0.5f, 1.5f))
                        },
                        valueRange = 0.50f..1.50f,
                        colors = SliderDefaults.colors(thumbColor = p.accent, activeTrackColor = p.accent, inactiveTrackColor = p.trackRail)
                    )

                    Row(
                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        val quickSpeeds = listOf(
                            0.85f to "0.85x Slowed",
                            1.00f to "1.00x",
                            1.18f to "1.18x Nightcore",
                            1.25f to "1.25x",
                            1.50f to "1.50x"
                        )
                        quickSpeeds.forEach { (spd, label) ->
                            val active = kotlin.math.abs(settings.playbackSpeed - spd) < 0.015f
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(7.dp))
                                    .background(if (active) p.accentSoft else p.bgRaised)
                                    .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(7.dp))
                                    .clickable {
                                        onSpeedChange(spd)
                                        if (spd == 0.85f || spd == 1.18f) onPitchLockChange(false)
                                        if (spd == 1.00f) onPitchLockChange(true)
                                    }
                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                            ) {
                                Text(label, color = if (active) p.accent else p.textSecondary, fontSize = 11.sp)
                            }
                        }
                    }
                }
            }

            // Crossfade + Normalize
            Surface(
                color = p.bgSurface,
                shape = RoundedCornerShape(12.dp),
                border = BorderStroke(1.dp, p.hairline)
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(Strings.t(lang, "dspCrossfadeLabel"), color = p.textSecondary, fontSize = 13.sp)
                        Text("${settings.crossfadeSeconds}s", color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }
                    Slider(
                        value = settings.crossfadeSeconds.toFloat(),
                        onValueChange = { onCrossfadeChange(it.roundToInt().coerceIn(0, 8)) },
                        valueRange = 0f..8f,
                        colors = SliderDefaults.colors(thumbColor = p.accent, activeTrackColor = p.accent, inactiveTrackColor = p.trackRail)
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(Strings.t(lang, "dspNormLabel"), color = p.textPrimary, fontSize = 13.sp)
                        Switch(
                            checked = settings.normalizeVolume,
                            onCheckedChange = onNormalizeChange,
                            colors = SwitchDefaults.colors(checkedThumbColor = p.accentInk, checkedTrackColor = p.accent)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun DspModuleCard(
    label: String,
    valueText: String,
    content: @Composable () -> Unit
) {
    val p = LocalSoundlinePalette.current
    Surface(
        color = p.bgSurface,
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.dp, p.hairline)
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(label, color = p.textSecondary, fontSize = 13.sp)
                Text(valueText, color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
            content()
        }
    }
}

@Composable
private fun VerticalEqSlider(
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier
) {
    val p = LocalSoundlinePalette.current
    fun yToDb(y: Float, height: Float): Float {
        val norm = (1f - (y / height.coerceAtLeast(1f))).coerceIn(0f, 1f)
        return (-12f + norm * 24f).coerceIn(-12f, 12f)
    }

    Box(modifier = modifier, contentAlignment = Alignment.Center) {
        Canvas(
            modifier = Modifier
                .fillMaxWidth()
                .height(112.dp)
                .pointerInput(Unit) {
                    detectTapGestures { offset ->
                        onValueChange(yToDb(offset.y, size.height.toFloat()))
                    }
                }
                .pointerInput(Unit) {
                    detectVerticalDragGestures { change, _ ->
                        change.consume()
                        onValueChange(yToDb(change.position.y, size.height.toFloat()))
                    }
                }
        ) {
            val padY = 8.dp.toPx()
            val trackH = (size.height - padY * 2f).coerceAtLeast(1f)
            val cx = size.width / 2f
            val railW = 4.dp.toPx()
            val midY = padY + trackH * 0.5f

            drawRoundRect(
                color = p.trackRail,
                topLeft = Offset(cx - railW / 2f, padY),
                size = Size(railW, trackH),
                cornerRadius = CornerRadius(railW / 2f, railW / 2f)
            )
            drawLine(
                color = p.hairlineStrong,
                start = Offset(cx - 7.dp.toPx(), midY),
                end = Offset(cx + 7.dp.toPx(), midY),
                strokeWidth = 1.dp.toPx()
            )

            val norm = ((value + 12f) / 24f).coerceIn(0f, 1f)
            val thumbY = padY + (1f - norm) * trackH
            val fillTop = minOf(midY, thumbY)
            val fillBottom = maxOf(midY, thumbY)
            if (fillBottom - fillTop > 1f) {
                drawRoundRect(
                    color = p.accent,
                    topLeft = Offset(cx - railW / 2f, fillTop),
                    size = Size(railW, fillBottom - fillTop),
                    cornerRadius = CornerRadius(railW / 2f, railW / 2f)
                )
            }

            drawCircle(
                color = p.accent,
                radius = 6.dp.toPx(),
                center = Offset(cx, thumbY)
            )
            drawCircle(
                color = p.bgSurface,
                radius = 2.dp.toPx(),
                center = Offset(cx, thumbY)
            )
        }
    }
}
