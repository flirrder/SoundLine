#pragma once

#include <atomic>
#include <cstdint>
#include <mutex>
#include <string>
#include <thread>

namespace our::platform {

class StreamOverlayServer {
public:
    StreamOverlayServer();
    ~StreamOverlayServer();

    StreamOverlayServer(const StreamOverlayServer&) = delete;
    StreamOverlayServer& operator=(const StreamOverlayServer&) = delete;

    // Starts or reconfigures the loopback-only HTTP server on 127.0.0.1:<port>.
    bool configure(bool enabled, int port);
    void stop();

    void setStateJson(std::string json);
    void setSpectrumJson(std::string json);

    [[nodiscard]] bool isRunning() const noexcept { return running_.load(); }
    [[nodiscard]] bool hasActiveClient(int64_t withinMs = 2500) const noexcept;
    [[nodiscard]] int port() const noexcept { return port_.load(); }

private:
    void serveLoop(uintptr_t listenSock);
    void handleClient(uintptr_t clientSock);

    std::string overlayHtml_;
    mutable std::mutex stateMutex_;
    std::string stateJson_;
    mutable std::mutex spectrumMutex_;
    std::string spectrumJson_;
    std::atomic<int64_t> lastClientMs_{0};

    std::mutex lifeMutex_;
    std::atomic<bool> running_{false};
    std::atomic<bool> stopFlag_{false};
    std::atomic<int> port_{47890};
    uintptr_t listenSock_ = ~uintptr_t{0};
    std::thread thread_;
};

}  // namespace our::platform
