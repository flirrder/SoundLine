package com.soundline.mobile

import android.app.Application
import android.net.ConnectivityManager
import android.net.Network
import coil3.ImageLoader
import coil3.SingletonImageLoader
import coil3.disk.DiskCache as CoilDiskCache
import coil3.memory.MemoryCache
import coil3.network.okhttp.OkHttpNetworkFetcherFactory
import coil3.request.crossfade
import okio.Path.Companion.toOkioPath
import com.soundline.mobile.audio.PlayerController
import com.soundline.mobile.audio.SoundlineAudioProcessor
import com.soundline.mobile.core.DiskCache
import com.soundline.mobile.core.NetworkMode
import com.soundline.mobile.core.SessionStore
import com.soundline.mobile.core.SettingsStore
import com.soundline.mobile.network.RuBypassNetwork
import com.soundline.mobile.network.SoundCloudClient
import com.soundline.mobile.network.TasteSourceConfig
import java.io.File

class SoundlineApp : Application(), SingletonImageLoader.Factory {

    lateinit var settingsStore: SettingsStore
        private set
    lateinit var sessionStore: SessionStore
        private set
    lateinit var diskCache: DiskCache
        private set
    lateinit var bypassNetwork: RuBypassNetwork
        private set
    lateinit var soundCloudClient: SoundCloudClient
        private set
    lateinit var audioProcessor: SoundlineAudioProcessor
        private set
    lateinit var playerController: PlayerController
        private set

    override fun onCreate() {
        super.onCreate()
        settingsStore = SettingsStore(this)
        val initialSettings = settingsStore.load()

        sessionStore = SessionStore(this)
        diskCache = DiskCache(
            File(cacheDir, "soundline_api_cache"),
            maxBytes = initialSettings.cacheMaxMb.toLong() * 1024L * 1024L
        )

        bypassNetwork = RuBypassNetwork().apply {
            configure(NetworkMode.fromId(initialSettings.networkMode), initialSettings.customProxy)
        }

        soundCloudClient = SoundCloudClient(diskCache, sessionStore, bypassNetwork).apply {
            tasteConfig = TasteSourceConfig(
                useLikes = initialSettings.tasteUseLikes,
                useHistory = initialSettings.tasteUseHistory,
                useStats = initialSettings.tasteUseStats,
                useMixes = initialSettings.tasteUseMixes
            )
        }

        audioProcessor = SoundlineAudioProcessor().apply {
            setBoostPercent(initialSettings.boostPercent)
            setReverbPercent(initialSettings.reverbPercent)
            setNormalizeEnabled(initialSettings.normalizeVolume)
            setPreset(com.soundline.mobile.core.EqPreset.fromId(initialSettings.eqPreset))
            if (initialSettings.eqPreset == "custom") {
                setBandsDb(initialSettings.eqBandsDb, markCustom = false)
            }
        }

        playerController = PlayerController(this, soundCloudClient, sessionStore, audioProcessor).apply {
            applySettings(initialSettings)
            connect()
        }

        registerNetworkObserver()
    }

    private fun registerNetworkObserver() {
        val cm = getSystemService(CONNECTIVITY_SERVICE) as? ConnectivityManager ?: return
        var lastNetHandle: Long? = null
        runCatching {
            cm.registerDefaultNetworkCallback(object : ConnectivityManager.NetworkCallback() {
                override fun onAvailable(network: Network) {
                    val h = network.networkHandle
                    if (lastNetHandle != null && lastNetHandle != h) {
                        bypassNetwork.onNetworkChanged()
                    }
                    lastNetHandle = h
                }

                override fun onLost(network: Network) {
                    bypassNetwork.onNetworkChanged()
                }
            })
        }
    }

    override fun newImageLoader(context: android.content.Context): ImageLoader {
        return ImageLoader.Builder(context)
            .memoryCache {
                MemoryCache.Builder()
                    .maxSizePercent(context, 0.25)
                    .build()
            }
            .diskCache {
                CoilDiskCache.Builder()
                    .directory(File(cacheDir, "coil_image_cache").toOkioPath())
                    .maxSizeBytes(128L * 1024L * 1024L)
                    .build()
            }
            .crossfade(false)
            .components {
                add(OkHttpNetworkFetcherFactory(callFactory = { bypassNetwork.httpClient }))
            }
            .build()
    }
}
