package com.soundline.mobile.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soundline.mobile.BuildConfig
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.SoundlineUiState
import com.soundline.mobile.ui.SoundlineViewModel
import com.soundline.mobile.ui.components.SoundlineBrandMark
import com.soundline.mobile.ui.theme.LocalSoundlinePalette
import com.soundline.mobile.ui.theme.SoundlineThemes

@Composable
fun SettingsScreen(
    ui: SoundlineUiState,
    vm: SoundlineViewModel,
    onOpenLocalPicker: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    val s = ui.settings
    val lang = s.language
    val net = ui.networkStatus
    var customProxyDraft by remember(s.customProxy) { mutableStateOf(s.customProxy) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text(Strings.t(lang, "settings"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        }

        // Appearance & 7 Themes
        item {
            SettingsCard(title = Strings.t(lang, "settingsAppearance")) {
                Text(Strings.t(lang, "themeLabel"), color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                Text(Strings.t(lang, "themeHint"), color = p.textSecondary, fontSize = 12.sp)
                Spacer(Modifier.height(6.dp))
                SoundlineThemes.chunked(2).forEach { pair ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        pair.forEach { th ->
                            val active = s.theme == th.id
                            Column(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (active) p.accentSoft else p.bgRaised)
                                    .border(1.5.dp, if (active) p.accent else p.hairline, RoundedCornerShape(12.dp))
                                    .clickable { vm.updateSettings { it.copy(theme = th.id) } }
                                    .padding(10.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(26.dp)
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(th.swatch[0])
                                        .padding(horizontal = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        th.swatch.drop(1).forEach { col ->
                                            Box(modifier = Modifier.size(14.dp, 8.dp).clip(RoundedCornerShape(2.dp)).background(col))
                                        }
                                    }
                                    Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(th.swatch[2]))
                                }
                                Spacer(Modifier.height(6.dp))
                                Text(if (lang == "ru") th.nameRu else th.nameEn, color = p.textPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                                Text(if (lang == "ru") th.subRu else th.subEn, color = p.textMuted, fontSize = 11.sp)
                            }
                        }
                        if (pair.size == 1) Spacer(Modifier.weight(1f))
                    }
                    Spacer(Modifier.height(6.dp))
                }

                Text(Strings.t(lang, "language"), color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("ru" to "Русский", "en" to "English").forEach { (code, label) ->
                        val active = s.language == code
                        ChipButton(label, active) { vm.updateSettings { it.copy(language = code) } }
                    }
                }
            }
        }

        // Playback & DSP
        item {
            SettingsCard(title = Strings.t(lang, "settingsPlayback")) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(Strings.t(lang, "normalizeSetting"), color = p.textPrimary, fontSize = 14.sp)
                        Text(Strings.t(lang, "normalizeHint"), color = p.textSecondary, fontSize = 12.sp)
                    }
                    Switch(
                        checked = s.normalizeVolume,
                        onCheckedChange = { on -> vm.updateSettings { it.copy(normalizeVolume = on) } },
                        colors = SwitchDefaults.colors(checkedThumbColor = p.accentInk, checkedTrackColor = p.accent)
                    )
                }

                Text(Strings.t(lang, "crossfadeSetting"), color = p.textPrimary, fontSize = 14.sp)
                Row(
                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    listOf(0, 2, 4, 6, 8).forEach { sec ->
                        val label = if (sec == 0) Strings.t(lang, "crossfadeOff") else "$sec ${Strings.t(lang, "crossfadeSec")}"
                        ChipButton(label, s.crossfadeSeconds == sec) {
                            vm.updateSettings { it.copy(crossfadeSeconds = sec) }
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(Strings.t(lang, "dspTitle"), color = p.textPrimary, fontSize = 14.sp)
                    OutlinedButton(onClick = { vm.setDspSheetOpen(true) }, border = BorderStroke(1.dp, p.hairlineStrong)) {
                        Text(vm.getDspChainSummary(), color = p.accent, fontSize = 12.sp)
                    }
                }
            }
        }

        // Network & RU Anti-DPI Bypass
        item {
            SettingsCard(title = Strings.t(lang, "settingsNetwork")) {
                Text(Strings.t(lang, "networkModeLabel"), color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                Text(Strings.t(lang, "networkModeHint"), color = p.textSecondary, fontSize = 12.sp)

                val netModes = listOf(
                    "auto" to "netAutoOpt",
                    "bypass" to "netBypassOpt",
                    "direct" to "netDirectOpt",
                    "custom" to "netCustomOpt"
                )
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    netModes.forEach { (id, key) ->
                        val active = s.networkMode == id
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(9.dp))
                                .background(if (active) p.accentSoft else p.bgRaised)
                                .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(9.dp))
                                .clickable { vm.updateSettings { it.copy(networkMode = id) } }
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(9.dp)
                                    .clip(CircleShape)
                                    .background(if (active) p.accent else p.textMuted)
                            )
                            Spacer(Modifier.width(10.dp))
                            Text(Strings.t(lang, key), color = p.textPrimary, fontSize = 13.sp)
                        }
                    }
                }

                if (s.networkMode == "custom") {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = customProxyDraft,
                            onValueChange = { customProxyDraft = it },
                            placeholder = { Text("127.0.0.1:2080", color = p.textMuted) },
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
                            onClick = { vm.updateSettings { it.copy(customProxy = customProxyDraft.trim()) } },
                            colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk)
                        ) {
                            Text("OK", fontSize = 12.sp)
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                        DiagPill("soundcloud.com", net.checked, net.soundcloudOk)
                        DiagPill("api-v2", net.checked, net.apiOk)
                        DiagPill("CDN", net.checked, net.cdnOk)
                        if (net.checked && net.latencyMs > 0) {
                            Text("${net.latencyMs} ms", color = p.textMuted, fontSize = 11.sp)
                        }
                    }
                    OutlinedButton(onClick = { vm.checkNetwork() }, border = BorderStroke(1.dp, p.hairlineStrong)) {
                        Text(Strings.t(lang, "checkNetworkBtn"), color = p.textPrimary, fontSize = 12.sp)
                    }
                }
            }
        }

        // System, Cache, Taste, Account
        item {
            SettingsCard(title = Strings.t(lang, "settingsApp")) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(Strings.t(lang, "clearCache"), color = p.textPrimary, fontSize = 14.sp)
                        Text("${Strings.formatBytes(ui.cacheBytes)} / ${s.cacheMaxMb} MB", color = p.textSecondary, fontSize = 12.sp)
                    }
                    OutlinedButton(onClick = { vm.clearCache() }, border = BorderStroke(1.dp, p.hairlineStrong)) {
                        Text(Strings.t(lang, "clearCache"), color = p.textPrimary, fontSize = 12.sp)
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(Strings.t(lang, "dislikedSetting"), color = p.textPrimary, fontSize = 14.sp)
                        Text("${Strings.t(lang, "dislikedCountHint")} ${ui.dislikedCount}", color = p.textSecondary, fontSize = 12.sp)
                    }
                    OutlinedButton(
                        onClick = { vm.clearDisliked() },
                        enabled = ui.dislikedCount > 0,
                        border = BorderStroke(1.dp, p.hairlineStrong)
                    ) {
                        Text(Strings.t(lang, "resetDisliked"), color = p.textPrimary, fontSize = 12.sp)
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(Strings.t(lang, "openLocalFile"), color = p.textPrimary, fontSize = 14.sp)
                    OutlinedButton(onClick = onOpenLocalPicker, border = BorderStroke(1.dp, p.hairlineStrong)) {
                        Text(Strings.t(lang, "openLocalFile"), color = p.textPrimary, fontSize = 12.sp)
                    }
                }

                val bgCtx = LocalContext.current
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
                        Text(
                            if (lang == "ru") "Фоновая работа" else "Background playback",
                            color = p.textPrimary,
                            fontSize = 14.sp
                        )
                        Text(
                            if (lang == "ru") "Отключить энергосбережение, чтобы музыка не выключалась" else "Disable battery optimization to keep music playing",
                            color = p.textSecondary,
                            fontSize = 12.sp
                        )
                    }
                    OutlinedButton(
                        onClick = {
                            runCatching {
                                val intent = Intent(
                                    android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                                    Uri.parse("package:${bgCtx.packageName}")
                                )
                                bgCtx.startActivity(intent)
                            }.onFailure {
                                runCatching {
                                    bgCtx.startActivity(Intent(android.provider.Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
                                }
                            }
                        },
                        border = BorderStroke(1.dp, p.hairlineStrong)
                    ) {
                        Text(if (lang == "ru") "Настроить" else "Allow", color = p.accent, fontSize = 12.sp)
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(Strings.t(lang, "account"), color = p.textPrimary, fontSize = 14.sp)
                        Text(ui.user?.username ?: Strings.t(lang, "guestLabel"), color = p.textSecondary, fontSize = 12.sp)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (ui.user == null) {
                            TextButton(onClick = { vm.setTokenDialogOpen(true) }) {
                                Text(Strings.t(lang, "signInToken"), color = p.accent, fontSize = 12.sp)
                            }
                        }
                        Button(
                            onClick = { if (ui.user != null) vm.signOut() else vm.setAuthWebViewOpen(true) },
                            colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk)
                        ) {
                            Text(Strings.t(lang, if (ui.user != null) "signOut" else "signIn"), fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun AboutScreen(ui: SoundlineUiState, vm: SoundlineViewModel) {
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language
    val ctx = LocalContext.current
    val repoUrl = "https://github.com/flirrder/SoundLine"
    val buildMeta = "Android · Kotlin / Jetpack Compose / Media3"

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text(Strings.t(lang, "about"), color = p.textPrimary, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        }

        item {
            Surface(
                color = p.bgSurface,
                shape = RoundedCornerShape(16.dp),
                border = BorderStroke(1.dp, p.hairline)
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Box(
                        modifier = Modifier
                            .size(64.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .background(p.bgRaised)
                            .border(1.dp, p.hairlineStrong, RoundedCornerShape(16.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        SoundlineBrandMark(size = 34.dp)
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Soundline", color = p.textPrimary, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                        Text(
                            "v${BuildConfig.VERSION_NAME}",
                            color = p.accent,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(p.accentSoft)
                                .padding(horizontal = 8.dp, vertical = 2.dp)
                        )
                    }
                    Text(Strings.t(lang, "aboutTagline"), color = p.textSecondary, fontSize = 13.sp)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(repoUrl)))
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = p.primaryBtnBg, contentColor = p.primaryBtnInk)
                        ) {
                            Text(Strings.t(lang, "aboutGithubBtn"), fontSize = 12.sp)
                        }
                        OutlinedButton(
                            onClick = {
                                val cb = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                                cb.setPrimaryClip(ClipData.newPlainText("Soundline", "Soundline v${BuildConfig.VERSION_NAME} ($buildMeta)"))
                                vm.showToast(Strings.t(lang, "aboutInfoCopied"))
                            },
                            border = BorderStroke(1.dp, p.hairlineStrong)
                        ) {
                            Text(Strings.t(lang, "aboutCopyInfoBtn"), color = p.textPrimary, fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        item {
            SettingsCard(title = Strings.t(lang, "aboutAuthorsTitle")) {
                AboutRow(Strings.t(lang, "aboutAuthorsLabel"), "flirrder")
                AboutRow(Strings.t(lang, "aboutVersionLabel"), "v${BuildConfig.VERSION_NAME}")
                AboutRow(Strings.t(lang, "aboutBuildLabel"), buildMeta)
                AboutRow(Strings.t(lang, "aboutRepoLabel"), "github.com/flirrder/SoundLine")
                AboutRow(Strings.t(lang, "aboutLicenseLabel"), Strings.t(lang, "aboutLicenseVal"))
            }
        }

        item {
            SettingsCard(title = Strings.t(lang, "aboutFeaturesTitle")) {
                listOf("aboutFeat1", "aboutFeat2", "aboutFeat3", "aboutFeat4", "aboutFeat5").forEach { key ->
                    Text("• ${Strings.t(lang, key)}", color = p.textSecondary, fontSize = 13.sp)
                }
            }
        }

        item {
            Text(Strings.t(lang, "aboutDisclaimer"), color = p.textMuted, fontSize = 12.sp)
        }
    }
}

@Composable
private fun SettingsCard(
    title: String,
    content: @Composable () -> Unit
) {
    val p = LocalSoundlinePalette.current
    Surface(
        color = p.bgSurface,
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, p.hairline)
    ) {
        Column(modifier = Modifier.fillMaxWidth().padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(title, color = p.textPrimary, fontSize = 16.sp, fontWeight = FontWeight.Bold)
            content()
        }
    }
}

@Composable
private fun ChipButton(label: String, active: Boolean, onClick: () -> Unit) {
    val p = LocalSoundlinePalette.current
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(8.dp))
            .background(if (active) p.accentSoft else p.bgRaised)
            .border(1.dp, if (active) p.accentBorder else p.hairline, RoundedCornerShape(8.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 7.dp)
    ) {
        Text(label, color = if (active) p.accent else p.textSecondary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
    }
}

@Composable
private fun DiagPill(label: String, checked: Boolean, ok: Boolean) {
    val p = LocalSoundlinePalette.current
    val dotColor = if (!checked) p.textMuted else if (ok) p.positive else p.negative
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Box(modifier = Modifier.size(7.dp).clip(CircleShape).background(dotColor))
        Text(label, color = p.textSecondary, fontSize = 11.sp)
    }
}

@Composable
private fun AboutRow(key: String, value: String) {
    val p = LocalSoundlinePalette.current
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(key, color = p.textMuted, fontSize = 12.sp)
        Text(value, color = p.textPrimary, fontSize = 12.sp, fontWeight = FontWeight.Medium)
    }
}
