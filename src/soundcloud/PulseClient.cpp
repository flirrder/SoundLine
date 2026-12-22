#include "soundcloud/PulseClient.hpp"
#include "platform/UpdateInstaller.hpp"

#include <nlohmann/json.hpp>

#include <array>
#include <chrono>
#include <fstream>
#include <system_error>

namespace our::soundcloud {

namespace {

std::string appendCacheBuster(std::string_view url) {
    const auto ts = std::chrono::duration_cast<std::chrono::seconds>(
                        std::chrono::system_clock::now().time_since_epoch())
                        .count();
    std::string out(url);
    out += (out.find('?') == std::string::npos) ? "?t=" : "&t=";
    out += std::to_string(ts);
    return out;
}

}  // namespace

PulseClient::PulseClient() {
    sessionId_ = core::deriveAnonymousDeviceId(platform::readOsMachineGuid());
    if (sessionId_.empty()) {
        sessionId_ = core::generateEphemeralSessionId();
    }
}

std::optional<core::PulseStats> PulseClient::sendPing(
    bool listening,
    std::string_view appVersion,
    const std::atomic<bool>* cancelFlag) const {
    const nlohmann::json body{
        {"sid", sessionId_},
        {"listening", listening},
        {"platform", "win"},
        {"version", std::string(appVersion)},
    };
    const auto resp = http_.request(
        "POST",
        std::string(kPulseBaseUrl) + "/ping",
        {{"Content-Type", "application/json"}},
        body.dump(),
        cancelFlag);
    if (!resp.ok()) {
        return std::nullopt;
    }
    return core::parsePulseStatsJson(resp.body);
}

void PulseClient::sendBye() const {
    const nlohmann::json body{{"sid", sessionId_}};
    (void)http_.request(
        "POST",
        std::string(kPulseBaseUrl) + "/bye",
        {{"Content-Type", "application/json"}},
        body.dump(),
        nullptr,
        800);
}

std::optional<core::PulseStats> PulseClient::fetchStats(
    const std::atomic<bool>* cancelFlag) const {
    const auto resp = http_.get(
        std::string(kPulseBaseUrl) + "/stats",
        {{"Accept", "application/json"}},
        cancelFlag);
    if (!resp.ok()) {
        return std::nullopt;
    }
    return core::parsePulseStatsJson(resp.body);
}

UpdateCheckResult PulseClient::checkForUpdates(
    std::string_view localVersion,
    std::string_view localCommit,
    const std::atomic<bool>* cancelFlag,
    int64_t localBuildEpoch) const {
    UpdateCheckResult result;
    // Prefer raw.githubusercontent.com first so the manifest stays in sync with raw/main/builds/Soundline.exe.
    const std::array<std::string_view, 2> urls{kRawManifestUrl, kPagesManifestUrl};
    std::string lastError;

    for (std::string_view url : urls) {
        if (cancelFlag && cancelFlag->load(std::memory_order_relaxed)) {
            result.error = "Cancelled";
            return result;
        }
        const auto resp = http_.get(
            appendCacheBuster(url),
            {{"Accept", "application/json"}, {"Cache-Control", "no-cache"}},
            cancelFlag);
        if (!resp.ok()) {
            lastError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
            continue;
        }
        auto parsed = core::parseUpdateManifestJson(resp.body, "windows");
        if (!parsed) {
            lastError = "Invalid update manifest";
            continue;
        }
        result.ok = true;
        result.remote = std::move(*parsed);
        result.updateAvailable = core::isUpdateAvailable(result.remote, localVersion, localCommit, localBuildEpoch);
        return result;
    }

    result.error = lastError.empty() ? "Update check failed" : lastError;
    return result;
}

bool PulseClient::downloadUpdate(
    const core::UpdateManifest& manifest,
    const std::filesystem::path& destPath,
    const std::function<void(int percent)>& onProgress,
    const std::atomic<bool>* cancelFlag,
    std::string* outError) const {
    if (manifest.url.empty()) {
        if (outError) *outError = "Missing download URL";
        return false;
    }
    if (!core::isValidSha256Hex(manifest.sha256)) {
        if (outError) *outError = "Missing SHA-256 checksum";
        return false;
    }

    std::error_code ec;
    std::filesystem::remove(destPath, ec);
    if (destPath.has_parent_path()) {
        std::filesystem::create_directories(destPath.parent_path(), ec);
    }

    std::ofstream ofs(destPath, std::ios::binary | std::ios::trunc);
    if (!ofs.is_open()) {
        if (outError) *outError = "Cannot write update file (check folder permissions)";
        return false;
    }

    int64_t totalReceived = 0;
    int lastReportedPct = -1;
    std::string streamErr;
    const uint64_t expectedSize = manifest.sizeBytes;

    const int status = http_.streamBinary(
        appendCacheBuster(manifest.url),
        {{"Cache-Control", "no-cache"}},
        [&](const uint8_t* data, size_t len, int64_t contentLength) -> bool {
            if (cancelFlag && cancelFlag->load(std::memory_order_relaxed)) {
                return false;
            }
            ofs.write(reinterpret_cast<const char*>(data), static_cast<std::streamsize>(len));
            if (!ofs.good()) {
                streamErr = "Disk write failed";
                return false;
            }
            totalReceived += static_cast<int64_t>(len);
            const int64_t denom = (contentLength > 0) ? contentLength : static_cast<int64_t>(expectedSize);
            if (denom > 0 && onProgress) {
                const int pct = static_cast<int>(std::min<int64_t>(99, (totalReceived * 100) / denom));
                if (pct != lastReportedPct) {
                    lastReportedPct = pct;
                    onProgress(pct);
                }
            }
            return true;
        },
        cancelFlag,
        &streamErr);

    ofs.close();

    if (status < 200 || status >= 300 || !streamErr.empty() || totalReceived < 1024) {
        std::filesystem::remove(destPath, ec);
        if (outError) {
            *outError = !streamErr.empty() ? streamErr : ("HTTP " + std::to_string(status));
        }
        return false;
    }

    const std::string actualHash = core::sha256FileHex(destPath);
    if (actualHash.empty() || actualHash != manifest.sha256) {
        std::filesystem::remove(destPath, ec);
        if (outError) {
            *outError = "SHA-256 mismatch (got " +
                        (actualHash.size() >= 8 ? actualHash.substr(0, 8) : actualHash) +
                        ", expected " + manifest.sha256.substr(0, 8) + ")";
        }
        return false;
    }

    if (onProgress) {
        onProgress(100);
    }
    return true;
}

}  // namespace our::soundcloud
