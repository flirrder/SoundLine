#pragma once

#include <atomic>
#include <condition_variable>
#include <cstdint>
#include <mutex>
#include <string>
#include <thread>

namespace our::platform {

struct DiscordPresenceState {
    bool active = true;
    bool hasTrack = false;
    bool playing = false;
    bool paused = false;
    std::string title;
    std::string artist;
    std::string contextTitle;
    std::string artworkUrl;
    std::string permalinkUrl;
    int64_t positionMs = 0;
    int64_t durationMs = 0;
    std::string viewDetails;
    std::string viewState;
    int64_t sessionStartEpochSec = 0;
    std::string statusMode = "app";  // "app" (0), "artist" (1), "track" (2)
    bool useCustomText = false;
    std::string customDetails;
    std::string customState;
    bool showArtwork = true;
    bool showTimestamps = true;
    bool showButton = false;
};

class DiscordRpc {
public:
    DiscordRpc();
    ~DiscordRpc();

    DiscordRpc(const DiscordRpc&) = delete;
    DiscordRpc& operator=(const DiscordRpc&) = delete;

    void setEnabled(bool enabled);
    void setClientId(std::string clientId);
    void updateActivity(const DiscordPresenceState& state);
    void clearActivity();

private:
    void workerLoop();
    bool connectAndHandshake();
    void disconnectPipe();
    bool writeFrame(uint32_t opcode, const std::string& jsonPayload);
    bool readFrame(uint32_t& outOpcode, std::string& outPayload);
    bool sendActivityFrame(const DiscordPresenceState& state, bool enabled);

    void* pipeHandle_ = nullptr;  // INVALID_HANDLE_VALUE / HANDLE
    bool handshaked_ = false;
    std::string activeClientId_;

    std::mutex mutex_;
    std::condition_variable cv_;
    bool enabled_ = true;
    std::string clientId_ = "1579528016122351646";
    DiscordPresenceState desiredState_;
    bool dirty_ = false;
    std::atomic<bool> stop_{false};

    std::thread worker_;
};

}  // namespace our::platform
