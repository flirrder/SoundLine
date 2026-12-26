#include "platform/StreamOverlayServer.hpp"

#include "resource.h"

#include <WinSock2.h>
#include <WS2tcpip.h>
#include <Windows.h>

#include <algorithm>
#include <chrono>
#include <string_view>

namespace our::platform {

namespace {

constexpr SOCKET kInvalid = INVALID_SOCKET;

std::string loadEmbeddedOverlayHtml() {
    HRSRC hRes = FindResourceW(nullptr, MAKEINTRESOURCEW(IDR_UI_OVERLAY_HTML), RT_RCDATA);
    if (!hRes) {
        return "<!doctype html><html><body>Soundline overlay resource missing</body></html>";
    }
    HGLOBAL hMem = LoadResource(nullptr, hRes);
    if (!hMem) {
        return {};
    }
    const DWORD size = SizeofResource(nullptr, hRes);
    const char* ptr = static_cast<const char*>(LockResource(hMem));
    if (!ptr || size == 0) {
        return {};
    }
    return std::string(ptr, size);
}

void sendAll(SOCKET sock, std::string_view data) {
    size_t sent = 0;
    while (sent < data.size()) {
        const int chunk = static_cast<int>(std::min<size_t>(data.size() - sent, 32768));
        const int n = ::send(sock, data.data() + sent, chunk, 0);
        if (n <= 0) {
            break;
        }
        sent += static_cast<size_t>(n);
    }
}

void sendHttpResponse(
    SOCKET sock,
    std::string_view statusLine,
    std::string_view contentType,
    std::string_view body,
    std::string_view extraHeaders = {}) {
    std::string header;
    header.reserve(256);
    header += "HTTP/1.1 ";
    header += statusLine;
    header += "\r\nContent-Type: ";
    header += contentType;
    header += "\r\nContent-Length: ";
    header += std::to_string(body.size());
    header += "\r\nAccess-Control-Allow-Origin: *\r\nCache-Control: no-store\r\nConnection: close\r\n";
    if (!extraHeaders.empty()) {
        header += extraHeaders;
    }
    header += "\r\n";
    sendAll(sock, header);
    if (!body.empty()) {
        sendAll(sock, body);
    }
}

std::string extractPath(std::string_view request) {
    const size_t sp1 = request.find(' ');
    if (sp1 == std::string_view::npos) {
        return "/";
    }
    const size_t sp2 = request.find(' ', sp1 + 1);
    if (sp2 == std::string_view::npos) {
        return "/";
    }
    std::string_view target = request.substr(sp1 + 1, sp2 - sp1 - 1);
    const size_t q = target.find('?');
    if (q != std::string_view::npos) {
        target = target.substr(0, q);
    }
    return std::string(target);
}

std::string extractMethod(std::string_view request) {
    const size_t sp = request.find(' ');
    if (sp == std::string_view::npos) {
        return {};
    }
    return std::string(request.substr(0, sp));
}

}  // namespace

StreamOverlayServer::StreamOverlayServer()
    : overlayHtml_(loadEmbeddedOverlayHtml()),
      stateJson_(R"({"playing":false,"state":"idle","track":null,"positionSec":0,"durationSec":0,"playbackSpeed":1,"liked":false,"theme":"studio-warm","fontFamily":"segoe","language":"ru"})"),
      spectrumJson_("[]") {}

StreamOverlayServer::~StreamOverlayServer() {
    stop();
}

void StreamOverlayServer::setStateJson(std::string json) {
    std::scoped_lock lock(stateMutex_);
    stateJson_ = std::move(json);
}

void StreamOverlayServer::setSpectrumJson(std::string json) {
    std::scoped_lock lock(spectrumMutex_);
    spectrumJson_ = std::move(json);
}

bool StreamOverlayServer::hasActiveClient(int64_t withinMs) const noexcept {
    const int64_t last = lastClientMs_.load(std::memory_order_relaxed);
    if (last == 0) {
        return false;
    }
    const int64_t nowMs = std::chrono::duration_cast<std::chrono::milliseconds>(
                              std::chrono::steady_clock::now().time_since_epoch())
                              .count();
    return (nowMs - last) <= withinMs;
}

bool StreamOverlayServer::configure(bool enabled, int port) {
    const int safePort = std::clamp(port, 1024, 65535);
    std::scoped_lock lock(lifeMutex_);

    if (!enabled) {
        stopFlag_.store(true);
        if (listenSock_ != static_cast<uintptr_t>(kInvalid)) {
            ::closesocket(static_cast<SOCKET>(listenSock_));
            listenSock_ = static_cast<uintptr_t>(kInvalid);
        }
        if (thread_.joinable()) {
            thread_.join();
        }
        running_.store(false);
        port_.store(safePort);
        return true;
    }

    if (running_.load() && port_.load() == safePort) {
        return true;
    }

    // Stop previous listener if changing port.
    stopFlag_.store(true);
    if (listenSock_ != static_cast<uintptr_t>(kInvalid)) {
        ::closesocket(static_cast<SOCKET>(listenSock_));
        listenSock_ = static_cast<uintptr_t>(kInvalid);
    }
    if (thread_.joinable()) {
        thread_.join();
    }
    running_.store(false);

    WSADATA wsa{};
    if (::WSAStartup(MAKEWORD(2, 2), &wsa) != 0) {
        return false;
    }

    SOCKET s = ::socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
    if (s == kInvalid) {
        return false;
    }

    BOOL reuse = TRUE;
    ::setsockopt(s, SOL_SOCKET, SO_REUSEADDR, reinterpret_cast<const char*>(&reuse), sizeof(reuse));

    sockaddr_in addr{};
    addr.sin_family = AF_INET;
    addr.sin_port = ::htons(static_cast<u_short>(safePort));
    addr.sin_addr.s_addr = ::htonl(INADDR_LOOPBACK);

    if (::bind(s, reinterpret_cast<const sockaddr*>(&addr), sizeof(addr)) == SOCKET_ERROR ||
        ::listen(s, 32) == SOCKET_ERROR) {
        ::closesocket(s);
        port_.store(safePort);
        return false;
    }

    stopFlag_.store(false);
    listenSock_ = static_cast<uintptr_t>(s);
    port_.store(safePort);
    running_.store(true);
    thread_ = std::thread([this, sock = listenSock_]() { serveLoop(sock); });
    return true;
}

void StreamOverlayServer::stop() {
    (void)configure(false, port_.load());
}

void StreamOverlayServer::serveLoop(uintptr_t listenSock) {
    SOCKET s = static_cast<SOCKET>(listenSock);
    while (!stopFlag_.load(std::memory_order_relaxed)) {
        fd_set rfds;
        FD_ZERO(&rfds);
        FD_SET(s, &rfds);
        timeval tv{};
        tv.tv_sec = 0;
        tv.tv_usec = 120000;  // 120 ms for snappy shutdown
        const int ready = ::select(0, &rfds, nullptr, nullptr, &tv);
        if (ready <= 0) {
            if (ready == SOCKET_ERROR) {
                break;
            }
            continue;
        }
        SOCKET client = ::accept(s, nullptr, nullptr);
        if (client == kInvalid) {
            if (stopFlag_.load(std::memory_order_relaxed)) {
                break;
            }
            continue;
        }
        DWORD rwTimeoutMs = 1500;
        ::setsockopt(client, SOL_SOCKET, SO_RCVTIMEO, reinterpret_cast<const char*>(&rwTimeoutMs), sizeof(rwTimeoutMs));
        ::setsockopt(client, SOL_SOCKET, SO_SNDTIMEO, reinterpret_cast<const char*>(&rwTimeoutMs), sizeof(rwTimeoutMs));
        handleClient(static_cast<uintptr_t>(client));
        ::closesocket(client);
    }
    running_.store(false);
}

void StreamOverlayServer::handleClient(uintptr_t clientSock) {
    SOCKET c = static_cast<SOCKET>(clientSock);
    char buf[2048]{};
    const int got = ::recv(c, buf, static_cast<int>(sizeof(buf) - 1), 0);
    if (got <= 0) {
        return;
    }
    const std::string_view req(buf, static_cast<size_t>(got));
    const std::string method = extractMethod(req);
    const std::string path = extractPath(req);

    if (method == "OPTIONS") {
        sendHttpResponse(
            c,
            "204 No Content",
            "text/plain",
            "",
            "Access-Control-Allow-Methods: GET, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\n");
        return;
    }

    if (method != "GET" && method != "HEAD") {
        sendHttpResponse(c, "405 Method Not Allowed", "text/plain; charset=utf-8", "Method not allowed");
        return;
    }

    if (path == "/api/spectrum") {
        const int64_t nowMs = std::chrono::duration_cast<std::chrono::milliseconds>(
                                  std::chrono::steady_clock::now().time_since_epoch())
                                  .count();
        lastClientMs_.store(nowMs, std::memory_order_relaxed);
        std::string payload;
        {
            std::scoped_lock lock(spectrumMutex_);
            payload = spectrumJson_;
        }
        sendHttpResponse(c, "200 OK", "application/json; charset=utf-8", method == "HEAD" ? "" : payload);
        return;
    }

    if (path == "/api/state" || path == "/state.json") {
        const int64_t nowMs = std::chrono::duration_cast<std::chrono::milliseconds>(
                                  std::chrono::steady_clock::now().time_since_epoch())
                                  .count();
        lastClientMs_.store(nowMs, std::memory_order_relaxed);
        std::string payload;
        {
            std::scoped_lock lock(stateMutex_);
            payload = stateJson_;
        }
        sendHttpResponse(c, "200 OK", "application/json; charset=utf-8", method == "HEAD" ? "" : payload);
        return;
    }

    if (path == "/" || path == "/index.html" || path == "/overlay.html" || path == "/normal" || path == "/compact") {
        sendHttpResponse(c, "200 OK", "text/html; charset=utf-8", method == "HEAD" ? "" : overlayHtml_);
        return;
    }

    sendHttpResponse(c, "404 Not Found", "text/plain; charset=utf-8", "Not found");
}

}  // namespace our::platform
