package com.soundline.mobile.core

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File

@Serializable
data class AppSettings(
    val volume: Float = 0.85f,
    val muted: Boolean = false,
    val boostPercent: Int = 100,
    val eqPreset: String = "default",
    val eqBandsDb: List<Float> = List(10) { 0f },
    val playbackSpeed: Float = 1.0f,
    val preservePitch: Boolean = true,
    val reverbPercent: Int = 0,
    val normalizeVolume: Boolean = false,
    val crossfadeSeconds: Int = 0,
    val language: String = "ru",
    val theme: String = "studio-warm",
    val iconPack: String = "auto",
    val fontFamily: String = "system",
    val cacheMaxMb: Int = 128,
    val networkMode: String = "auto",
    val customProxy: String = "",
    val tasteUseLikes: Boolean = true,
    val tasteUseHistory: Boolean = true,
    val tasteUseStats: Boolean = true,
    val tasteUseMixes: Boolean = true
)

class SettingsStore(private val context: Context) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        prettyPrint = true
    }

    private val file: File
        get() = File(context.filesDir, "soundline_settings.json")

    fun load(): AppSettings {
        return try {
            if (!file.exists()) AppSettings()
            else {
                val parsed = json.decodeFromString<AppSettings>(file.readText())
                val bands = if (parsed.eqBandsDb.size == 10) parsed.eqBandsDb else List(10) { 0f }
                parsed.copy(
                    volume = parsed.volume.coerceIn(0f, 1f),
                    boostPercent = parsed.boostPercent.coerceIn(0, 600),
                    reverbPercent = parsed.reverbPercent.coerceIn(0, 100),
                    playbackSpeed = parsed.playbackSpeed.coerceIn(0.5f, 1.5f),
                    crossfadeSeconds = parsed.crossfadeSeconds.coerceIn(0, 8),
                    eqBandsDb = bands
                )
            }
        } catch (_: Throwable) {
            AppSettings()
        }
    }

    fun save(settings: AppSettings) {
        try {
            file.writeText(json.encodeToString(settings))
        } catch (_: Throwable) {
        }
    }
}
