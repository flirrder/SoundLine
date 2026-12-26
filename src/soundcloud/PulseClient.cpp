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

std::string xmlUnescape(std::string_view s) {
    std::string out;
    out.reserve(s.size());
    for (size_t i = 0; i < s.size(); ++i) {
        if (s[i] == '&') {
            if (s.compare(i, 5, "&amp;") == 0) { out.push_back('&'); i += 4; }
            else if (s.compare(i, 4, "&lt;") == 0) { out.push_back('<'); i += 3; }
            else if (s.compare(i, 4, "&gt;") == 0) { out.push_back('>'); i += 3; }
            else if (s.compare(i, 6, "&quot;") == 0) { out.push_back('"'); i += 5; }
            else if (s.compare(i, 6, "&apos;") == 0) { out.push_back('\''); i += 5; }
            else if (s.compare(i, 5, "&#39;") == 0) { out.push_back('\''); i += 4; }
            else out.push_back(s[i]);
        } else {
            out.push_back(s[i]);
        }
    }
    return out;
}

std::string trimCopy(std::string_view s) {
    while (!s.empty() && (s.front() == ' ' || s.front() == '\t' || s.front() == '\r' || s.front() == '\n')) {
        s.remove_prefix(1);
    }
    while (!s.empty() && (s.back() == ' ' || s.back() == '\t' || s.back() == '\r' || s.back() == '\n')) {
        s.remove_suffix(1);
    }
    return std::string(s);
}

std::string extractTag(std::string_view block, std::string_view openTag, std::string_view closeTag) {
    const size_t a = block.find(openTag);
    if (a == std::string_view::npos) return {};
    const size_t start = a + openTag.size();
    const size_t b = block.find(closeTag, start);
    if (b == std::string_view::npos) return {};
    return xmlUnescape(trimCopy(block.substr(start, b - start)));
}

std::vector<ChangelogEntry> parseCommitsAtom(std::string_view xml) {
    std::vector<ChangelogEntry> items;
    size_t pos = 0;
    while (items.size() < 12) {
        const size_t start = xml.find("<entry>", pos);
        if (start == std::string_view::npos) break;
        const size_t end = xml.find("</entry>", start);
        if (end == std::string_view::npos) break;
        const std::string_view entry = xml.substr(start, end - start);
        pos = end + 8;

        std::string title = extractTag(entry, "<title>", "</title>");
        if (title.empty()) continue;
        if (title.find("[skip ci]") != std::string::npos || title.rfind("Build Soundline.exe", 0) == 0) {
            continue;
        }
        std::string url;
        const size_t hrefPos = entry.find("href=\"");
        if (hrefPos != std::string_view::npos) {
            const size_t hStart = hrefPos + 6;
            const size_t hEnd = entry.find('"', hStart);
            if (hEnd != std::string_view::npos) {
                url = xmlUnescape(entry.substr(hStart, hEnd - hStart));
            }
        }
        std::string sha;
        const size_t commitPos = url.rfind("/commit/");
        if (commitPos != std::string::npos) {
            sha = url.substr(commitPos + 8);
            if (sha.size() > 7) sha.resize(7);
        }
        std::string date = extractTag(entry, "<updated>", "</updated>");
        if (date.size() > 10) date.resize(10);

        items.push_back(ChangelogEntry{std::move(sha), std::move(title), std::move(date), std::move(url)});
    }
    return items;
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

std::vector<ChangelogEntry> PulseClient::fetchChangelog(
    const std::atomic<bool>* cancelFlag,
    std::string* outError) const {
    std::string lastErr;

    // 1) GitHub REST commits API
    const auto apiResp = http_.get(
        appendCacheBuster(kCommitsApiUrl),
        {{"Accept", "application/vnd.github+json"}, {"Cache-Control", "no-cache"}},
        cancelFlag);
    if (apiResp.ok()) {
        std::vector<ChangelogEntry> items;
        try {
            const auto arr = nlohmann::json::parse(apiResp.body);
            if (arr.is_array()) {
                for (const auto& entry : arr) {
                    if (!entry.is_object()) continue;
                    const std::string fullSha = entry.value("sha", "");
                    const std::string url = entry.value("html_url", "");
                    std::string message;
                    std::string date;
                    if (entry.contains("commit") && entry["commit"].is_object()) {
                        const auto& c = entry["commit"];
                        message = c.value("message", "");
                        if (c.contains("author") && c["author"].is_object()) {
                            date = c["author"].value("date", "");
                        }
                    }
                    const size_t nl = message.find_first_of("\r\n");
                    if (nl != std::string::npos) message.resize(nl);
                    if (message.empty()) continue;
                    if (message.find("[skip ci]") != std::string::npos ||
                        message.rfind("Build Soundline.exe", 0) == 0) {
                        continue;
                    }
                    ChangelogEntry item;
                    item.sha = fullSha.size() >= 7 ? fullSha.substr(0, 7) : fullSha;
                    item.message = std::move(message);
                    item.date = date.size() >= 10 ? date.substr(0, 10) : date;
                    item.url = url;
                    items.push_back(std::move(item));
                    if (items.size() >= 12) break;
                }
                if (!items.empty()) {
                    return items;
                }
            }
        } catch (...) {
            lastErr = "Failed to parse GitHub API response";
        }
    } else {
        lastErr = apiResp.error.empty() ? ("HTTP " + std::to_string(apiResp.statusCode)) : apiResp.error;
    }

    // 2) Fallback: GitHub Atom feed (no API rate limit)
    if (!cancelFlag || !cancelFlag->load(std::memory_order_relaxed)) {
        const auto atomResp = http_.get(
            appendCacheBuster(kCommitsAtomUrl),
            {{"Accept", "application/atom+xml"}, {"Cache-Control", "no-cache"}},
            cancelFlag);
        if (atomResp.ok()) {
            auto parsed = parseCommitsAtom(atomResp.body);
            if (!parsed.empty()) {
                return parsed;
            }
        } else if (lastErr.empty()) {
            lastErr = atomResp.error.empty() ? ("HTTP " + std::to_string(atomResp.statusCode)) : atomResp.error;
        }
    }

    // 3) Fallback: latest release note from version.json
    if (!cancelFlag || !cancelFlag->load(std::memory_order_relaxed)) {
        const auto upd = checkForUpdates("", "", cancelFlag, 0);
        if (upd.ok && !upd.remote.notes.empty()) {
            ChangelogEntry single;
            single.sha = upd.remote.commit.size() >= 7 ? upd.remote.commit.substr(0, 7) : upd.remote.commit;
            single.message = upd.remote.notes;
            single.date = upd.remote.builtAt.size() >= 10 ? upd.remote.builtAt.substr(0, 10) : "";
            single.url = "https://github.com/flirrder/SoundLine/releases";
            return {single};
        }
    }

    if (outError) {
        *outError = lastErr.empty() ? "Changelog unavailable" : lastErr;
    }
    return {};
}

}  // namespace our::soundcloud
