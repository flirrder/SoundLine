package com.soundline.mobile.ui.components

import android.annotation.SuppressLint
import android.net.Uri
import android.os.Message
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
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
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ArrowBack
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.soundline.mobile.core.Playlist
import com.soundline.mobile.core.Strings
import com.soundline.mobile.core.Track
import com.soundline.mobile.ui.theme.LocalSoundlinePalette
import kotlinx.coroutines.delay

private const val MOBILE_CHROME_UA =
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"

private fun resolveBlockedGoogleRedirect(uriStr: String, onlyOnFailure: Boolean): String? {
    val parsed = runCatching { Uri.parse(uriStr) }.getOrNull() ?: return null
    val host = parsed.host?.lowercase().orEmpty()
    if (host.isEmpty()) return null

    if (host == "accounts.google.ru") {
        val cont = parsed.getQueryParameter("continue")
        if (!cont.isNullOrBlank()) {
            val contHost = runCatching { Uri.parse(cont).host?.lowercase() }.getOrNull()
            if (contHost != null && contHost != "accounts.google.ru") return cont
        }
        return parsed.buildUpon().authority("accounts.google.com").build().toString()
    }

    if (onlyOnFailure && uriStr.contains("/SetSID")) {
        val cont = parsed.getQueryParameter("continue")
        if (!cont.isNullOrBlank()) {
            val contHost = runCatching { Uri.parse(cont).host?.lowercase() }.getOrNull()
            if (contHost != null && contHost != host) return cont
        }
    }
    return null
}

private fun extractOAuthTokenFromCookies(vararg urls: String): String? {
    val cm = CookieManager.getInstance()
    val targets = (urls.toList() + listOf(
        "https://soundcloud.com",
        "https://m.soundcloud.com",
        "https://secure.soundcloud.com"
    )).distinct()
    val regex = Regex("""(?:^|;\s*)oauth_token=([^;\s]+)""")
    for (u in targets) {
        val raw = runCatching { cm.getCookie(u) }.getOrNull() ?: continue
        val tok = regex.find(raw)?.groupValues?.getOrNull(1)?.trim()?.trim('"')
        if (!tok.isNullOrBlank()) return tok
    }
    return null
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun SoundCloudAuthWebViewDialog(
    lang: String,
    onTokenCaptured: (String) -> Unit,
    onOpenTokenManual: () -> Unit,
    onDismiss: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    val context = LocalContext.current
    var tokenDelivered by remember { mutableStateOf(false) }
    var loadProgress by remember { mutableIntStateOf(0) }
    var popupWebView by remember { mutableStateOf<WebView?>(null) }
    var mainWebView by remember { mutableStateOf<WebView?>(null) }

    // Clear stale oauth_token before WebView loads so an expired token cannot instantly hijack sign-in
    remember {
        runCatching {
            val cm = CookieManager.getInstance()
            val domains = listOf(
                "https://soundcloud.com",
                "https://m.soundcloud.com",
                "https://secure.soundcloud.com"
            )
            for (d in domains) {
                cm.setCookie(d, "oauth_token=; Max-Age=0; path=/; domain=.soundcloud.com")
                cm.setCookie(d, "oauth_token=; Max-Age=0; path=/")
            }
            cm.flush()
        }
        true
    }

    fun tryDeliverCookies(url: String? = null) {
        if (tokenDelivered) return
        val tok = extractOAuthTokenFromCookies(*(listOfNotNull(url).toTypedArray()))
        if (!tok.isNullOrBlank()) {
            tokenDelivered = true
            runCatching { CookieManager.getInstance().flush() }
            onTokenCaptured(tok)
        }
    }

    fun configureWebView(wv: WebView, isPopup: Boolean) {
        wv.setBackgroundColor(0xFF151412.toInt())
        wv.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            javaScriptCanOpenWindowsAutomatically = true
            setSupportMultipleWindows(true)
            useWideViewPort = true
            loadWithOverviewMode = true
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            userAgentString = MOBILE_CHROME_UA
        }
        val cm = CookieManager.getInstance()
        cm.setAcceptCookie(true)
        cm.setAcceptThirdPartyCookies(wv, true)

        wv.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false
                tryDeliverCookies(url)
                if (!url.startsWith("http://") && !url.startsWith("https://")) {
                    // Ignore intent:// or soundcloud:// app-link redirects so WebView doesn't show an error page
                    return true
                }
                val fallback = resolveBlockedGoogleRedirect(url, onlyOnFailure = false)
                if (fallback != null && view != null) {
                    view.loadUrl(fallback)
                    return true
                }
                return false
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                tryDeliverCookies(url)
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                super.onReceivedError(view, request, error)
                if (request?.isForMainFrame == true) {
                    val url = request.url?.toString().orEmpty()
                    val fallback = resolveBlockedGoogleRedirect(url, onlyOnFailure = true)
                    if (fallback != null && view != null) {
                        view.post { view.loadUrl(fallback) }
                    }
                }
            }
        }

        wv.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                loadProgress = newProgress
                if (newProgress >= 90) tryDeliverCookies(view?.url)
            }

            override fun onCreateWindow(
                view: WebView?,
                isDialog: Boolean,
                isUserGesture: Boolean,
                resultMsg: Message?
            ): Boolean {
                val transport = resultMsg?.obj as? WebView.WebViewTransport ?: return false
                val child = WebView(context)
                configureWebView(child, isPopup = true)
                popupWebView = child
                transport.webView = child
                resultMsg.sendToTarget()
                return true
            }

            override fun onCloseWindow(window: WebView?) {
                if (isPopup || window == popupWebView) {
                    popupWebView?.destroy()
                    popupWebView = null
                    tryDeliverCookies(mainWebView?.url)
                }
            }
        }
    }

    LaunchedEffect(Unit) {
        while (!tokenDelivered) {
            delay(900L)
            tryDeliverCookies(popupWebView?.url ?: mainWebView?.url)
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            popupWebView?.destroy()
            mainWebView?.destroy()
        }
    }

    Dialog(
        onDismissRequest = {
            if (popupWebView != null) {
                popupWebView?.destroy()
                popupWebView = null
            } else {
                onDismiss()
            }
        },
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(p.bgPage)
                .statusBarsPadding()
                .navigationBarsPadding()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(p.bgShell)
                    .padding(horizontal = 8.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
                    if (popupWebView != null) {
                        IconButton(onClick = {
                            popupWebView?.destroy()
                            popupWebView = null
                        }) {
                            Icon(Icons.AutoMirrored.Outlined.ArrowBack, null, tint = p.textPrimary)
                        }
                    }
                    Text(
                        text = Strings.t(lang, "signInFull"),
                        color = p.textPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(start = 6.dp)
                    )
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    TextButton(onClick = { onDismiss(); onOpenTokenManual() }) {
                        Text(Strings.t(lang, "signInToken"), color = p.accent, fontSize = 13.sp)
                    }
                    IconButton(onClick = onDismiss) {
                        Icon(Icons.Outlined.Close, null, tint = p.textPrimary)
                    }
                }
            }

            if (loadProgress in 1..99) {
                LinearProgressIndicator(
                    progress = { loadProgress / 100f },
                    color = p.accent,
                    trackColor = p.bgShell,
                    modifier = Modifier.fillMaxWidth().height(2.dp)
                )
            }

            Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
                AndroidView(
                    modifier = Modifier.fillMaxSize(),
                    factory = { ctx ->
                        WebView(ctx).also { wv ->
                            mainWebView = wv
                            configureWebView(wv, isPopup = false)
                            wv.loadUrl("https://soundcloud.com/signin")
                        }
                    }
                )

                popupWebView?.let { child ->
                    AndroidView(
                        modifier = Modifier.fillMaxSize(),
                        factory = { child }
                    )
                }
            }
        }
    }
}

@Composable
fun TokenLoginDialog(
    lang: String,
    onConnect: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    var token by remember { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = p.bgPopover,
        title = { Text(Strings.t(lang, "tokenSignInTitle"), color = p.textPrimary, fontSize = 17.sp, fontWeight = FontWeight.Bold) },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(Strings.t(lang, "tokenSignInDesc"), color = p.textSecondary, fontSize = 13.sp)
                OutlinedTextField(
                    value = token,
                    onValueChange = { token = it },
                    placeholder = { Text(Strings.t(lang, "tokenPlaceholder"), color = p.textMuted) },
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation(),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedTextColor = p.textPrimary,
                        unfocusedTextColor = p.textPrimary,
                        focusedBorderColor = p.accent,
                        unfocusedBorderColor = p.hairlineStrong
                    ),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { onConnect(token) },
                colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk)
            ) {
                Text(Strings.t(lang, "connect"))
            }
        },
        dismissButton = {
            OutlinedButton(onClick = onDismiss) {
                Text(Strings.t(lang, "cancel"), color = p.textSecondary)
            }
        }
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PlaylistModalSheet(
    targetTrack: Track?,
    playlists: List<Playlist>,
    meUserId: Long,
    lang: String,
    onAddToPlaylist: (Playlist, Track) -> Unit,
    onCreatePlaylist: (String, Boolean, Track?) -> Unit,
    onDismiss: () -> Unit
) {
    val p = LocalSoundlinePalette.current
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    var newTitle by remember { mutableStateOf("") }
    var isPublic by remember { mutableStateOf(true) }

    val ownPlaylists = playlists.filter { !it.isMix && (meUserId <= 0L || it.creatorId == meUserId || it.creatorId == 0L) }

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
                .padding(bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(
                text = if (targetTrack != null) Strings.t(lang, "addToPlaylistTitle") else Strings.t(lang, "newPlaylistHeading"),
                color = p.textPrimary,
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold
            )
            if (targetTrack != null) {
                Text("${targetTrack.title} — ${targetTrack.artistName}", color = p.textSecondary, fontSize = 12.sp)
                if (ownPlaylists.isEmpty()) {
                    Text(Strings.t(lang, "noOwnPlaylists"), color = p.textMuted, fontSize = 12.sp)
                } else {
                    LazyColumn(modifier = Modifier.heightIn(max = 220.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(ownPlaylists) { pl ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(p.bgSurface)
                                    .border(1.dp, p.hairline, RoundedCornerShape(10.dp))
                                    .clickable { onAddToPlaylist(pl, targetTrack) }
                                    .padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                StudioArtwork(url = pl.artworkUrl, modifier = Modifier.size(40.dp), cornerRadius = 6.dp)
                                Spacer(Modifier.width(10.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(pl.title, color = p.textPrimary, fontSize = 14.sp, fontWeight = FontWeight.Medium)
                                    Text("${pl.trackCount} ${Strings.t(lang, "tracks").lowercase()}", color = p.textSecondary, fontSize = 11.sp)
                                }
                            }
                        }
                    }
                }
                HorizontalDivider(color = p.hairline)
            }

            Text(Strings.t(lang, "newPlaylistHeading"), color = p.textSecondary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = newTitle,
                    onValueChange = { newTitle = it },
                    placeholder = { Text(Strings.t(lang, "newPlaylistPlaceholder"), color = p.textMuted) },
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
                    onClick = { onCreatePlaylist(newTitle, isPublic, targetTrack) },
                    colors = ButtonDefaults.buttonColors(containerColor = p.accent, contentColor = p.accentInk),
                    shape = RoundedCornerShape(10.dp)
                ) {
                    Text(Strings.t(lang, "createBtn"))
                }
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.clickable { isPublic = !isPublic }
            ) {
                Checkbox(
                    checked = isPublic,
                    onCheckedChange = { isPublic = it },
                    colors = CheckboxDefaults.colors(checkedColor = p.accent, checkmarkColor = p.accentInk)
                )
                Text(Strings.t(lang, "publicPlaylistLabel"), color = p.textSecondary, fontSize = 13.sp)
            }
        }
    }
}
