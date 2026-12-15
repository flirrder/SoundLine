package com.soundline.mobile.network

import com.soundline.mobile.core.NetworkMode
import com.soundline.mobile.core.NetworkStatus
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import okhttp3.ConnectionPool
import okhttp3.Dispatcher
import okhttp3.Dns
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.FilterOutputStream
import java.io.OutputStream
import java.net.Inet4Address
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.Proxy
import java.net.Socket
import java.net.SocketAddress
import java.net.URLEncoder
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.TimeUnit
import javax.net.SocketFactory

class RuBypassNetwork {
    companion object {
        private const val CHROME_UA =
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

        fun isSoundCloudDomain(host: String): Boolean {
            val h = host.lowercase()
            return h == "soundcloud.com" || h.endsWith(".soundcloud.com") ||
                h == "sndcdn.com" || h.endsWith(".sndcdn.com")
        }

        private fun isNumericIp(host: String): Boolean {
            if (host.isEmpty()) return false
            return host.all { it.isDigit() || it == '.' || it == ':' }
        }

        fun findTlsSniSplitOffset(data: ByteArray, len: Int): Int {
            if (len < 44 || data[0].toInt() != 0x16 || data[5].toInt() != 0x01) {
                return if (len > 24) 12 else if (len > 4) 2 else 0
            }
            var pos = 5 + 4 + 2 + 32
            if (pos >= len) return 12
            val sidLen = data[pos].toInt() and 0xFF
            pos += 1 + sidLen
            if (pos + 2 > len) return 12
            val csLen = ((data[pos].toInt() and 0xFF) shl 8) or (data[pos + 1].toInt() and 0xFF)
            pos += 2 + csLen
            if (pos + 1 > len) return 12
            val compLen = data[pos].toInt() and 0xFF
            pos += 1 + compLen
            if (pos + 2 > len) return 12
            val extLenTotal = ((data[pos].toInt() and 0xFF) shl 8) or (data[pos + 1].toInt() and 0xFF)
            val extEnd = minOf(len, pos + 2 + extLenTotal)
            pos += 2
            while (pos + 4 <= extEnd) {
                val extType = ((data[pos].toInt() and 0xFF) shl 8) or (data[pos + 1].toInt() and 0xFF)
                val extLen = ((data[pos + 2].toInt() and 0xFF) shl 8) or (data[pos + 3].toInt() and 0xFF)
                pos += 4
                if (extType == 0x0000 && pos + 5 <= extEnd && pos + extLen <= extEnd) {
                    val nameStart = pos + 5
                    val nameLen = (pos + extLen) - nameStart
                    if (nameLen >= 4) {
                        return nameStart + nameLen / 2
                    }
                    return minOf(len - 1, pos + 3)
                }
                pos += extLen
            }
            return if (len > 40) 20 else len / 2
        }
    }

    private val json = Json { ignoreUnknownKeys = true }

    @Volatile
    private var mode: NetworkMode = NetworkMode.AUTO

    @Volatile
    private var customProxy: String = ""

    @Volatile
    private var bypassActive: Boolean = false

    private val _status = MutableStateFlow(NetworkStatus())
    val status: StateFlow<NetworkStatus> = _status.asStateFlow()

    private data class DnsEntry(val addresses: List<InetAddress>, val expiresAtMs: Long)
    private val dnsCache = ConcurrentHashMap<String, DnsEntry>()

    @Volatile
    private var dohFailedUntilMs: Long = 0L

    @Volatile
    private var preferredDohEndpoint: String? = null

    private val dohHttpClient: OkHttpClient = OkHttpClient.Builder()
        .connectTimeout(2, TimeUnit.SECONDS)
        .readTimeout(2500, TimeUnit.MILLISECONDS)
        .build()

    private val bypassDns = object : Dns {
        override fun lookup(hostname: String): List<InetAddress> {
            val bypassOn = mode == NetworkMode.BYPASS || (mode == NetworkMode.AUTO && bypassActive)
            if (bypassOn && isSoundCloudDomain(hostname)) {
                val resolved = resolveIpv4DoH(hostname)
                if (resolved.isNotEmpty()) return resolved
            }
            val sys = Dns.SYSTEM.lookup(hostname)
            // Prefer IPv4 addresses first so broken mobile IPv6 routes do not stall artwork/audio loads
            val v4 = sys.filterIsInstance<Inet4Address>()
            val v6 = sys.filter { it !is Inet4Address }
            return if (v4.isNotEmpty()) v4 + v6 else sys
        }
    }

    private val sniSplitSocketFactory = object : SocketFactory() {
        override fun createSocket(): Socket = SniSplittingSocket(
            shouldSplit = { host ->
                val m = mode
                val active = (m == NetworkMode.BYPASS) || (m == NetworkMode.AUTO && bypassActive)
                active && (host.isNullOrEmpty() || isSoundCloudDomain(host) || isNumericIp(host))
            }
        )

        override fun createSocket(host: String?, port: Int): Socket {
            val s = createSocket()
            s.connect(InetSocketAddress(host, port))
            return s
        }

        override fun createSocket(host: String?, port: Int, localHost: InetAddress?, localPort: Int): Socket {
            val s = createSocket()
            s.bind(InetSocketAddress(localHost, localPort))
            s.connect(InetSocketAddress(host, port))
            return s
        }

        override fun createSocket(host: InetAddress?, port: Int): Socket {
            val s = createSocket()
            s.connect(InetSocketAddress(host, port))
            return s
        }

        override fun createSocket(address: InetAddress?, port: Int, localAddress: InetAddress?, localPort: Int): Socket {
            val s = createSocket()
            s.bind(InetSocketAddress(localAddress, localPort))
            s.connect(InetSocketAddress(address, port))
            return s
        }
    }

    @Volatile
    var httpClient: OkHttpClient = buildClient()
        private set

    fun configure(newMode: NetworkMode, newCustomProxy: String) {
        mode = newMode
        customProxy = newCustomProxy.trim()
        bypassActive = when (newMode) {
            NetworkMode.BYPASS -> true
            NetworkMode.DIRECT, NetworkMode.CUSTOM_PROXY -> false
            NetworkMode.AUTO -> bypassActive
        }
        httpClient = buildClient()
        _status.value = _status.value.copy(
            mode = newMode.id,
            bypassActive = bypassActive,
            customProxyActive = (newMode == NetworkMode.CUSTOM_PROXY && customProxy.isNotEmpty())
        )
    }

    fun notifyDirectFailure(host: String) {
        if (mode == NetworkMode.AUTO && !bypassActive && (host.isEmpty() || isSoundCloudDomain(host))) {
            bypassActive = true
            dnsCache.clear()
            runCatching { httpClient.connectionPool.evictAll() }
            _status.value = _status.value.copy(bypassActive = true)
        }
    }

    fun onNetworkChanged() {
        dnsCache.clear()
        dohFailedUntilMs = 0L
        runCatching { httpClient.connectionPool.evictAll() }
        runCatching { dohHttpClient.connectionPool.evictAll() }
    }

    fun isBypassEngaged(): Boolean =
        mode == NetworkMode.BYPASS || (mode == NetworkMode.AUTO && bypassActive)

    fun runConnectivityCheck(): NetworkStatus {
        val start = System.currentTimeMillis()
        var scOk = probeUrl("https://soundcloud.com/robots.txt", client = httpClient)
        var apiOk = probeUrl("https://api-v2.soundcloud.com/charts?kind=trending&limit=1", client = httpClient)
        var imgOk = probeUrl("https://i1.sndcdn.com/", acceptAnyHttp = true, client = httpClient)
        var cdnOk = imgOk && probeUrl("https://cf-media.sndcdn.com/", acceptAnyHttp = true, client = httpClient)

        if (mode == NetworkMode.AUTO && (!scOk || !apiOk || !cdnOk) && !bypassActive) {
            bypassActive = true
            dnsCache.clear()
            runCatching { httpClient.connectionPool.evictAll() }
            scOk = probeUrl("https://soundcloud.com/robots.txt", client = httpClient)
            apiOk = probeUrl("https://api-v2.soundcloud.com/charts?kind=trending&limit=1", client = httpClient)
            imgOk = probeUrl("https://i1.sndcdn.com/", acceptAnyHttp = true, client = httpClient)
            cdnOk = imgOk && probeUrl("https://cf-media.sndcdn.com/", acceptAnyHttp = true, client = httpClient)
        }

        val elapsed = (System.currentTimeMillis() - start).toInt().coerceAtLeast(1)
        val result = NetworkStatus(
            mode = mode.id,
            bypassActive = isBypassEngaged(),
            customProxyActive = (mode == NetworkMode.CUSTOM_PROXY && customProxy.isNotEmpty()),
            checked = true,
            soundcloudOk = scOk,
            apiOk = apiOk,
            cdnOk = cdnOk,
            latencyMs = elapsed,
            summary = if (scOk && apiOk && cdnOk) "OK (${elapsed} ms)" else if (scOk && apiOk) "API OK / CDN err" else "Error"
        )
        _status.value = result
        return result
    }

    private fun buildClient(): OkHttpClient {
        val dispatcher = Dispatcher().apply {
            maxRequests = 48
            maxRequestsPerHost = 12
        }
        val builder = OkHttpClient.Builder()
            .dispatcher(dispatcher)
            .connectionPool(ConnectionPool(10, 3, TimeUnit.MINUTES))
            .connectTimeout(10, TimeUnit.SECONDS)
            .readTimeout(25, TimeUnit.SECONDS)
            .writeTimeout(15, TimeUnit.SECONDS)
            .retryOnConnectionFailure(true)
            .dns(bypassDns)
            .socketFactory(sniSplitSocketFactory)
            .addInterceptor { chain ->
                val req = chain.request().newBuilder()
                    .header("User-Agent", CHROME_UA)
                    .build()
                try {
                    chain.proceed(req)
                } catch (t: Throwable) {
                    val host = req.url.host
                    if (mode == NetworkMode.AUTO && !bypassActive && isSoundCloudDomain(host)) {
                        bypassActive = true
                        dnsCache.clear()
                        runCatching { httpClient.connectionPool.evictAll() }
                        _status.value = _status.value.copy(bypassActive = true)
                        chain.proceed(req)
                    } else {
                        throw t
                    }
                }
            }

        if (mode == NetworkMode.CUSTOM_PROXY && customProxy.isNotEmpty()) {
            parseProxy(customProxy)?.let { builder.proxy(it) }
        }
        return builder.build()
    }

    private fun parseProxy(raw: String): Proxy? {
        val clean = raw.substringAfter("://").trim()
        val parts = clean.split(":")
        val host = parts.getOrNull(0)?.trim().orEmpty()
        val port = parts.getOrNull(1)?.toIntOrNull() ?: 8080
        return if (host.isNotEmpty() && port in 1..65535) {
            Proxy(Proxy.Type.HTTP, InetSocketAddress(host, port))
        } else null
    }

    private fun probeUrl(url: String, acceptAnyHttp: Boolean = false, client: OkHttpClient): Boolean {
        return try {
            val req = Request.Builder().url(url).head().build()
            client.newCall(req).execute().use { resp ->
                if (acceptAnyHttp) resp.code in 200..499 else resp.isSuccessful
            }
        } catch (_: Throwable) {
            false
        }
    }

    private fun resolveIpv4DoH(host: String): List<InetAddress> {
        val now = System.currentTimeMillis()
        dnsCache[host]?.let { cached ->
            if (cached.expiresAtMs > now && cached.addresses.isNotEmpty()) {
                return cached.addresses
            }
        }
        if (now < dohFailedUntilMs) {
            return emptyList()
        }
        val baseEndpoints = listOf(
            "https://dns.google/resolve",
            "https://1.1.1.1/dns-query",
            "https://dns.quad9.net:5053/dns-query",
            "https://9.9.9.9:5053/dns-query",
            "https://doh.opendns.com/dns-query"
        )
        val pref = preferredDohEndpoint
        val endpoints = if (pref != null) listOf(pref) + baseEndpoints.filter { it != pref } else baseEndpoints
        for (ep in endpoints) {
            val ips = queryDoH(ep, host)
            if (ips.isNotEmpty()) {
                preferredDohEndpoint = ep
                dnsCache[host] = DnsEntry(ips, now + 180_000L)
                return ips
            }
        }
        dohFailedUntilMs = now + 20_000L
        return emptyList()
    }

    private fun queryDoH(endpoint: String, host: String): List<InetAddress> {
        return try {
            val encoded = URLEncoder.encode(host, "UTF-8")
            val req = Request.Builder()
                .url("$endpoint?name=$encoded&type=A")
                .header("Accept", "application/dns-json")
                .build()
            dohHttpClient.newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) return emptyList()
                val body = resp.body?.string().orEmpty()
                val root = json.parseToJsonElement(body).jsonObject
                val answers = root["Answer"]?.jsonArray ?: return emptyList()
                val result = mutableListOf<InetAddress>()
                for (item in answers) {
                    val obj = item.jsonObject
                    val type = obj["type"]?.jsonPrimitive?.content?.toIntOrNull() ?: 0
                    val data = obj["data"]?.jsonPrimitive?.content ?: ""
                    if (type == 1 && data.isNotEmpty()) {
                        // Preserve original hostname on InetAddress so SNI splitting sees hostString properly
                        runCatching {
                            val rawBytes = InetAddress.getByName(data).address
                            InetAddress.getByAddress(host, rawBytes)
                        }.getOrNull()?.let { result.add(it) }
                    }
                }
                result
            }
        } catch (_: Throwable) {
            emptyList()
        }
    }

    private class SniSplittingSocket(
        private val shouldSplit: (String?) -> Boolean
    ) : Socket() {
        @Volatile
        private var targetHost: String? = null

        @Volatile
        private var firstWriteDone = false

        override fun connect(endpoint: SocketAddress?) {
            targetHost = (endpoint as? InetSocketAddress)?.hostString
            super.connect(endpoint)
        }

        override fun connect(endpoint: SocketAddress?, timeout: Int) {
            targetHost = (endpoint as? InetSocketAddress)?.hostString
            super.connect(endpoint, timeout)
        }

        override fun getOutputStream(): OutputStream {
            val rawOut = super.getOutputStream()
            return object : FilterOutputStream(rawOut) {
                override fun write(b: Int) {
                    rawOut.write(b)
                }

                override fun write(b: ByteArray, off: Int, len: Int) {
                    if (!firstWriteDone && len >= 12 && (b[off].toInt() and 0xFF) == 0x16 && shouldSplit(targetHost)) {
                        firstWriteDone = true
                        runCatching { tcpNoDelay = true }
                        val slice = b.copyOfRange(off, off + len)
                        val sniSplit = findTlsSniSplitOffset(slice, slice.size).coerceIn(3, slice.size - 1)
                        val split1 = 2
                        rawOut.write(slice, 0, split1)
                        rawOut.flush()
                        runCatching { Thread.sleep(1L) }
                        if (sniSplit > split1) {
                            rawOut.write(slice, split1, sniSplit - split1)
                            rawOut.flush()
                            runCatching { Thread.sleep(1L) }
                        }
                        val tailOff = maxOf(split1, sniSplit)
                        if (tailOff < slice.size) {
                            rawOut.write(slice, tailOff, slice.size - tailOff)
                            rawOut.flush()
                        }
                        return
                    }
                    firstWriteDone = true
                    rawOut.write(b, off, len)
                }
            }
        }
    }
}
