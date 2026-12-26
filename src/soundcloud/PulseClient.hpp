#pragma once

#include "core/UpdateInfo.hpp"
#include "soundcloud/HttpClient.hpp"

#include <atomic>
#include <filesystem>
#include <functional>
#include <optional>
#include <string>
#include <string_view>
#include <vector>

namespace our::soundcloud {

struct ChangelogEntry {
    std::string sha;
    std::string message;
    std::string date;
    std::string url;
};

struct UpdateCheckResult {
    bool ok = false;
    bool updateAvailable = false;
    core::UpdateManifest remote;
    std::string error;
};

class PulseClient {
public:
    static constexpr std::string_view kPulseBaseUrl = "https://soundline-pulse.flirrder.workers.dev";
    static constexpr std::string_view kPagesManifestUrl = "https://flirrder.github.io/SoundLine/version.json";
    static constexpr std::string_view kRawManifestUrl = "https://raw.githubusercontent.com/flirrder/SoundLine/main/docs/version.json";
    static constexpr std::string_view kCommitsApiUrl = "https://api.github.com/repos/flirrder/SoundLine/commits?per_page=25";
    static constexpr std::string_view kCommitsAtomUrl = "https://github.com/flirrder/SoundLine/commits/main.atom";

    PulseClient();

    void attachBypassProxy(RuBypassProxy* proxy) { http_.attachBypassProxy(proxy); }

    [[nodiscard]] const std::string& sessionId() const noexcept { return sessionId_; }

    // Sends an anonymous in-memory session heartbeat to Soundline Pulse.
    [[nodiscard]] std::optional<core::PulseStats> sendPing(
        bool listening,
        std::string_view appVersion,
        const std::atomic<bool>* cancelFlag = nullptr) const;

    // Best-effort goodbye signal on clean exit so the counter drops immediately.
    void sendBye() const;

    [[nodiscard]] std::optional<core::PulseStats> fetchStats(
        const std::atomic<bool>* cancelFlag = nullptr) const;

    [[nodiscard]] UpdateCheckResult checkForUpdates(
        std::string_view localVersion,
        std::string_view localCommit,
        const std::atomic<bool>* cancelFlag = nullptr,
        int64_t localBuildEpoch = 0) const;

    [[nodiscard]] bool downloadUpdate(
        const core::UpdateManifest& manifest,
        const std::filesystem::path& destPath,
        const std::function<void(int percent)>& onProgress,
        const std::atomic<bool>* cancelFlag,
        std::string* outError) const;

    [[nodiscard]] std::vector<ChangelogEntry> fetchChangelog(
        const std::atomic<bool>* cancelFlag = nullptr,
        std::string* outError = nullptr) const;

private:
    HttpClient http_;  // Direct WinHTTP session (independent of SoundCloud bypass proxy)
    std::string sessionId_;
};

}  // namespace our::soundcloud
