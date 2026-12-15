package com.soundline.mobile

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.LaunchedEffect
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.QueueMusic
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.soundline.mobile.core.Strings
import com.soundline.mobile.ui.NavView
import com.soundline.mobile.ui.SoundlineViewModel
import com.soundline.mobile.ui.components.DspBottomSheet
import com.soundline.mobile.ui.components.MiniPlayerBar
import com.soundline.mobile.ui.components.PlaylistModalSheet
import com.soundline.mobile.ui.components.QueueBottomSheet
import com.soundline.mobile.ui.components.SoundCloudAuthWebViewDialog
import com.soundline.mobile.ui.components.SoundlineBottomNav
import com.soundline.mobile.ui.components.SoundlineBrandMark
import com.soundline.mobile.ui.components.StudioArtwork
import com.soundline.mobile.ui.components.TokenLoginDialog
import com.soundline.mobile.ui.screens.AboutScreen
import com.soundline.mobile.ui.screens.ArtistDetailScreen
import com.soundline.mobile.ui.screens.CollectionHubScreen
import com.soundline.mobile.ui.screens.DiscoverScreen
import com.soundline.mobile.ui.screens.HistoryScreen
import com.soundline.mobile.ui.screens.LibraryPlaylistsScreen
import com.soundline.mobile.ui.screens.LikesScreen
import com.soundline.mobile.ui.screens.MixLabScreen
import com.soundline.mobile.ui.screens.MixesScreen
import com.soundline.mobile.ui.screens.NowPlayingScreen
import com.soundline.mobile.ui.screens.OfflineScreen
import com.soundline.mobile.ui.screens.PlaylistDetailScreen
import com.soundline.mobile.ui.screens.SearchScreen
import com.soundline.mobile.ui.screens.SettingsScreen
import com.soundline.mobile.ui.screens.StatsScreen
import com.soundline.mobile.ui.screens.WaveStreamScreen
import com.soundline.mobile.ui.theme.LocalSoundlinePalette
import com.soundline.mobile.ui.theme.SoundlineTheme

class MainActivity : ComponentActivity() {
    private val vm: SoundlineViewModel by viewModels()

    private val notifLauncher = registerForActivityResult(ActivityResultContracts.RequestPermission()) { }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                notifLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }

        handleAudioIntent(intent)

        setContent {
            val ui by vm.ui.collectAsStateWithLifecycle()

            val localFilePicker = rememberLauncherForActivityResult(
                contract = ActivityResultContracts.OpenDocument()
            ) { uri: Uri? ->
                if (uri != null) {
                    runCatching {
                        contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    }
                    vm.openLocalAudioFile(uri)
                }
            }

            val isLightTheme = ui.settings.theme == "daylight"
            LaunchedEffect(isLightTheme) {
                enableEdgeToEdge(
                    statusBarStyle = if (isLightTheme) {
                        SystemBarStyle.light(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)
                    } else {
                        SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                    },
                    navigationBarStyle = if (isLightTheme) {
                        SystemBarStyle.light(android.graphics.Color.TRANSPARENT, android.graphics.Color.TRANSPARENT)
                    } else {
                        SystemBarStyle.dark(android.graphics.Color.TRANSPARENT)
                    }
                )
            }

            SoundlineTheme(
                themeId = ui.settings.theme,
                fontFamilyId = ui.settings.fontFamily
            ) {
                SoundlineMobileRoot(
                    vm = vm,
                    onOpenLocalPicker = { localFilePicker.launch(arrayOf("audio/*")) }
                )
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleAudioIntent(intent)
    }

    private fun handleAudioIntent(intent: Intent?) {
        if (intent?.action == Intent.ACTION_VIEW) {
            intent.data?.let { uri -> vm.openLocalAudioFile(uri) }
        }
    }
}

@Composable
private fun SoundlineMobileRoot(
    vm: SoundlineViewModel,
    onOpenLocalPicker: () -> Unit
) {
    val ui by vm.ui.collectAsStateWithLifecycle()
    val player by vm.playerState.collectAsStateWithLifecycle()
    val p = LocalSoundlinePalette.current
    val lang = ui.settings.language

    BackHandler(enabled = ui.nowPlayingOpen || ui.canGoBack) {
        vm.navigateBack()
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(p.bgPage)
    ) {
        Scaffold(
            containerColor = p.bgPage,
            topBar = {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(p.bgShell)
                        .statusBarsPadding()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 8.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        if (ui.canGoBack) {
                            IconButton(onClick = { vm.navigateBack() }, modifier = Modifier.size(38.dp)) {
                                Icon(Icons.AutoMirrored.Outlined.ArrowBack, null, tint = p.textPrimary)
                            }
                        } else {
                            Row(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .clickable { vm.navigateTo(NavView.DISCOVER, resetStack = true) }
                                    .padding(horizontal = 6.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                SoundlineBrandMark(size = 20.dp)
                                Spacer(Modifier.width(8.dp))
                                Text("Soundline", color = p.textPrimary, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                            }
                        }

                        Spacer(Modifier.weight(1f))

                        // Top Bar actions mirroring desktop topbar
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(16.dp))
                                .background(if (ui.currentView == NavView.STREAM && ui.streamTab == "wave") p.accentSoft else p.bgRaised)
                                .border(1.dp, p.hairline, RoundedCornerShape(16.dp))
                                .clickable {
                                    vm.switchStreamTab("wave")
                                    vm.navigateTo(NavView.STREAM, resetStack = true)
                                }
                                .padding(horizontal = 10.dp, vertical = 5.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                                Box(modifier = Modifier.size(6.dp).clip(CircleShape).background(p.accent))
                                Text(Strings.t(lang, "waveTab"), color = p.textPrimary, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                            }
                        }

                        IconButton(onClick = { vm.navigateTo(NavView.SEARCH) }, modifier = Modifier.size(38.dp)) {
                            Icon(Icons.Outlined.Search, Strings.t(lang, "search"), tint = p.textPrimary, modifier = Modifier.size(20.dp))
                        }

                        Box(modifier = Modifier.clickable { vm.setQueueSheetOpen(true) }.padding(horizontal = 4.dp)) {
                            Row(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(p.bgRaised)
                                    .border(1.dp, p.hairline, RoundedCornerShape(8.dp))
                                    .padding(horizontal = 7.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Outlined.QueueMusic, null, tint = p.textSecondary, modifier = Modifier.size(15.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(player.queue.size.toString(), color = p.textPrimary, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }

                        IconButton(onClick = {
                            when (ui.currentView) {
                                NavView.DISCOVER, NavView.MIXES -> vm.loadDiscover(forceRefresh = true)
                                NavView.STREAM -> if (ui.streamTab == "wave") vm.loadWave(false, forceRefresh = true) else vm.loadStream(forceRefresh = true)
                                NavView.LIKES -> vm.loadLikes()
                                NavView.LIBRARY -> vm.loadLibraryPlaylists()
                                else -> vm.loadDiscover(forceRefresh = true)
                            }
                        }, modifier = Modifier.size(36.dp)) {
                            Icon(Icons.Outlined.Refresh, Strings.t(lang, "refresh"), tint = p.textSecondary, modifier = Modifier.size(18.dp))
                        }

                        Box(
                            modifier = Modifier
                                .padding(end = 4.dp)
                                .size(30.dp)
                                .clickable {
                                    if (ui.user != null) vm.openArtist(ui.user!!.id) else vm.setAuthWebViewOpen(true)
                                }
                        ) {
                            StudioArtwork(url = ui.user?.avatarUrl.orEmpty(), modifier = Modifier.fillMaxSize(), round = true)
                        }
                    }
                    HorizontalDivider(color = p.hairline, thickness = 1.dp)
                }
            },
            bottomBar = {
                Column(modifier = Modifier.fillMaxWidth()) {
                    if (player.nowPlaying != null) {
                        MiniPlayerBar(
                            playerState = player,
                            positionFlow = vm.positionFlow,
                            boostPercent = ui.settings.boostPercent,
                            lang = lang,
                            onOpenNowPlaying = { vm.setNowPlayingOpen(true) },
                            onTogglePlayPause = { vm.playerController.togglePlayPause() },
                            onNext = { vm.playerController.nextTrack() },
                            onLike = { player.nowPlaying?.let { vm.toggleTrackLike(it) } },
                            onOpenDsp = { vm.setDspSheetOpen(true) }
                        )
                    }
                    SoundlineBottomNav(
                        currentView = ui.currentView,
                        lang = lang,
                        onSelect = { view -> vm.navigateTo(view, resetStack = true) }
                    )
                }
            }
        ) { innerPadding ->
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
                    .background(p.bgPage)
            ) {
                when (ui.currentView) {
                    NavView.DISCOVER -> DiscoverScreen(ui, player, vm)
                    NavView.MIXES -> MixesScreen(ui, player, vm)
                    NavView.STREAM -> WaveStreamScreen(ui, player, vm)
                    NavView.MIXLAB -> MixLabScreen(ui, player, vm)
                    NavView.COLLECTION -> CollectionHubScreen(ui, vm, onOpenLocalPicker)
                    NavView.LIKES -> LikesScreen(ui, player, vm)
                    NavView.LIBRARY -> LibraryPlaylistsScreen(ui, player, vm)
                    NavView.HISTORY -> HistoryScreen(ui, player, vm)
                    NavView.OFFLINE -> OfflineScreen(ui, player, vm, onOpenLocalPicker)
                    NavView.STATS -> StatsScreen(ui, vm)
                    NavView.SEARCH -> SearchScreen(ui, player, vm)
                    NavView.PLAYLIST -> PlaylistDetailScreen(ui, player, vm)
                    NavView.ARTIST -> ArtistDetailScreen(ui, player, vm)
                    NavView.SETTINGS -> SettingsScreen(ui, vm, onOpenLocalPicker)
                    NavView.ABOUT -> AboutScreen(ui, vm)
                }
            }
        }

        // Full-Screen Now Playing Studio Deck
        AnimatedVisibility(
            visible = ui.nowPlayingOpen && player.nowPlaying != null,
            enter = slideInVertically(initialOffsetY = { it }),
            exit = slideOutVertically(targetOffsetY = { it })
        ) {
            NowPlayingScreen(ui = ui, player = player, vm = vm)
        }

        // Toast pill
        ui.toastMessage?.let { msg ->
            Surface(
                color = p.bgFloating,
                shape = RoundedCornerShape(10.dp),
                border = androidx.compose.foundation.BorderStroke(1.dp, p.accentBorder),
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .statusBarsPadding()
                    .padding(top = 56.dp, start = 20.dp, end = 20.dp)
            ) {
                Text(
                    text = msg,
                    color = p.textPrimary,
                    fontSize = 13.sp,
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp)
                )
            }
        }
    }

    // DSP Audio Processor Bottom Sheet
    if (ui.dspSheetOpen) {
        DspBottomSheet(
            settings = ui.settings,
            summary = vm.getDspChainSummary(),
            lang = lang,
            onDismiss = { vm.setDspSheetOpen(false) },
            onSelectPreset = { vm.selectEqPreset(it) },
            onSetBandDb = { idx, db -> vm.setEqBandDb(idx, db) },
            onBoostChange = { b -> vm.updateSettings { it.copy(boostPercent = b) } },
            onReverbChange = { r -> vm.updateSettings { it.copy(reverbPercent = r) } },
            onSpeedChange = { sp -> vm.updateSettings { it.copy(playbackSpeed = sp) } },
            onPitchLockChange = { lock -> vm.updateSettings { it.copy(preservePitch = lock) } },
            onCrossfadeChange = { cf -> vm.updateSettings { it.copy(crossfadeSeconds = cf) } },
            onNormalizeChange = { n -> vm.updateSettings { it.copy(normalizeVolume = n) } },
            onReset = { vm.resetDsp() }
        )
    }

    // Queue Sheet
    if (ui.queueSheetOpen) {
        QueueBottomSheet(
            playerState = player,
            lang = lang,
            onDismiss = { vm.setQueueSheetOpen(false) },
            onJumpTo = { vm.playerController.jumpToQueueIndex(it) },
            onRemoveAt = { vm.playerController.removeFromQueue(it) },
            onClear = { vm.playerController.clearQueue() },
            onOpenLocalFile = {
                vm.setQueueSheetOpen(false)
                onOpenLocalPicker()
            }
        )
    }

    // Auth WebView Dialog
    if (ui.authWebViewOpen) {
        SoundCloudAuthWebViewDialog(
            lang = lang,
            onTokenCaptured = { vm.signInWithToken(it) },
            onOpenTokenManual = { vm.setTokenDialogOpen(true) },
            onDismiss = { vm.setAuthWebViewOpen(false) }
        )
    }

    // Manual OAuth Token Dialog
    if (ui.tokenDialogOpen) {
        TokenLoginDialog(
            lang = lang,
            onConnect = { vm.signInWithToken(it) },
            onDismiss = { vm.setTokenDialogOpen(false) }
        )
    }

    // Add to Playlist / Create Playlist Sheet
    if (ui.playlistModalTrack != null || ui.createPlaylistModalOpen) {
        PlaylistModalSheet(
            targetTrack = ui.playlistModalTrack,
            playlists = ui.libraryPlaylists,
            meUserId = ui.user?.id ?: 0L,
            lang = lang,
            onAddToPlaylist = { pl, tr -> vm.addTrackToPlaylist(pl, tr) },
            onCreatePlaylist = { title, pub, tr -> vm.createPlaylist(title, pub, tr) },
            onDismiss = { vm.closePlaylistModal() }
        )
    }
}
