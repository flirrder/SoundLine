#include "soundcloud/SoundCloudClient.hpp"

#include "core/JsonModels.hpp"
#include "soundcloud/HlsParser.hpp"
#include "soundcloud/RuBypassProxy.hpp"

#include <nlohmann/json.hpp>

#include <algorithm>
#include <cctype>
#include <chrono>
#include <fstream>
#include <random>
#include <regex>
#include <thread>

namespace our::soundcloud {

namespace {

constexpr std::string_view kApiBase = "https://api-v2.soundcloud.com";

std::vector<std::string> extractAssetScriptUrls(const std::string& html) {
    std::vector<std::string> urls;
    static const std::regex re(R"(https://a-v2\.sndcdn\.com/assets/[^"'\s]+\.js)");
    for (std::sregex_iterator it(html.begin(), html.end(), re), end; it != end; ++it) {
        urls.push_back(it->str());
    }
    return urls;
}

std::string extractClientIdFromJs(const std::string& js) {
    static const std::regex re(R"RE(client_id\s*:\s*"([a-zA-Z0-9]{20,40})")RE");
    std::smatch m;
    if (std::regex_search(js, m, re) && m.size() > 1) {
        return m[1].str();
    }
    return {};
}

std::string extractAppVersion(const std::string& html) {
    static const std::regex re(R"RE(__sc_version="([0-9]{6,14})")RE");
    std::smatch m;
    if (std::regex_search(html, m, re) && m.size() > 1) {
        return m[1].str();
    }
    return {};
}

std::string normalizeArtistKey(const core::Track& t) {
    if (!t.artistName.empty()) {
        std::string key;
        key.reserve(t.artistName.size());
        for (unsigned char ch : t.artistName) {
            if (!std::isspace(ch)) {
                key.push_back(static_cast<char>(std::tolower(ch)));
            }
        }
        if (!key.empty()) {
            return key;
        }
    }
    return t.artistId > 0 ? ("id:" + std::to_string(t.artistId)) : std::string{};
}

int64_t nowEpochSec() {
    return std::chrono::duration_cast<std::chrono::seconds>(
               std::chrono::system_clock::now().time_since_epoch())
        .count();
}

}  // namespace

void SoundCloudClient::interleaveDiverseTracks(
    const std::vector<std::vector<core::Track>>& buckets,
    std::unordered_set<int64_t>& pickedIds,
    size_t targetTotal,
    std::vector<core::Track>& outTracks,
    size_t maxPerArtist) {
    const size_t artistCap = std::max<size_t>(1, maxPerArtist);
    size_t maxLen = 0;
    for (const auto& b : buckets) {
        maxLen = std::max(maxLen, b.size());
    }

    std::unordered_map<std::string, size_t> artistCounts;
    for (const auto& existing : outTracks) {
        const std::string key = normalizeArtistKey(existing);
        if (!key.empty()) {
            artistCounts[key] += 1;
        }
    }

    std::vector<core::Track> deferred;
    int64_t lastArtistId = outTracks.empty() ? 0 : outTracks.back().artistId;
    std::string lastArtistKey = outTracks.empty() ? std::string{} : normalizeArtistKey(outTracks.back());

    auto pushTrack = [&](const core::Track& t, std::string_view key) {
        pickedIds.insert(t.id);
        lastArtistId = t.artistId;
        lastArtistKey = std::string(key);
        if (!key.empty()) {
            artistCounts[std::string(key)] += 1;
        }
        outTracks.push_back(t);
    };

    for (size_t row = 0; row < maxLen && outTracks.size() < targetTotal; ++row) {
        for (const auto& b : buckets) {
            if (row >= b.size() || outTracks.size() >= targetTotal) {
                continue;
            }
            const auto& t = b[row];
            if (t.id <= 0 || !t.isPlayable() || pickedIds.contains(t.id)) {
                continue;
            }
            const std::string key = normalizeArtistKey(t);
            const bool sameAsPrev = (t.artistId > 0 && t.artistId == lastArtistId) ||
                                    (!key.empty() && key == lastArtistKey);
            const size_t curCount = key.empty() ? 0 : artistCounts[key];
            if (sameAsPrev || (!key.empty() && curCount >= artistCap)) {
                deferred.push_back(t);
                continue;
            }
            pushTrack(t, key);
        }
    }

    // Pass 1 on deferred: still strictly obey per-artist diversity cap & non-consecutive rule
    for (const auto& t : deferred) {
        if (outTracks.size() >= targetTotal) {
            break;
        }
        if (t.id <= 0 || !t.isPlayable() || pickedIds.contains(t.id)) {
            continue;
        }
        const std::string key = normalizeArtistKey(t);
        const bool sameAsPrev = (t.artistId > 0 && t.artistId == lastArtistId) ||
                                (!key.empty() && key == lastArtistKey);
        const size_t curCount = key.empty() ? 0 : artistCounts[key];
        if (!sameAsPrev && (key.empty() || curCount < artistCap)) {
            pushTrack(t, key);
        }
    }

    // Pass 2 on deferred: relax slightly ONLY if small pool left fewer than 10 tracks
    const size_t minGraceTotal = std::min<size_t>(targetTotal, 10);
    if (outTracks.size() < minGraceTotal) {
        for (const auto& t : deferred) {
            if (outTracks.size() >= minGraceTotal) {
                break;
            }
            if (t.id <= 0 || !t.isPlayable() || pickedIds.contains(t.id)) {
                continue;
            }
            const std::string key = normalizeArtistKey(t);
            const bool sameAsPrev = (t.artistId > 0 && t.artistId == lastArtistId) ||
                                    (!key.empty() && key == lastArtistKey);
            if (!sameAsPrev) {
                pushTrack(t, key);
            }
        }
    }
}

SoundCloudClient::SoundCloudClient(core::DiskCache& cache, SessionStore& sessionStore, RuBypassProxy* bypassProxy)
    : cache_(cache), sessionStore_(sessionStore) {
    if (bypassProxy) {
        http_.attachBypassProxy(bypassProxy);
    }
    const SessionData saved = sessionStore_.loadSession();
    oauthToken_ = saved.oauthToken;
    clientId_ = saved.clientId;
    hadAccount_ = saved.hadAccount || !saved.oauthToken.empty();
    refreshOfflineIds();
}

void SoundCloudClient::setSession(std::string oauthToken, std::string clientId) {
    SessionData saved;
    {
        std::scoped_lock lock(authMutex_);
        oauthToken_ = std::move(oauthToken);
        if (!clientId.empty()) {
            clientId_ = std::move(clientId);
        }
        if (!oauthToken_.empty()) {
            hadAccount_ = true;
        }
        saved.oauthToken = oauthToken_;
        saved.clientId = clientId_;
        saved.hadAccount = hadAccount_;
    }
    sessionStore_.saveSession(saved);
}

void SoundCloudClient::setSessionExpiredCallback(std::function<void(const std::string& expiredToken)> cb) {
    std::scoped_lock lock(authMutex_);
    sessionExpiredCb_ = std::move(cb);
}

void SoundCloudClient::clearSession() {
    (void)clearSessionReturningHadToken(false, nullptr);
}

void SoundCloudClient::clearExpiredToken() {
    (void)clearSessionReturningHadToken(true, nullptr);
}

bool SoundCloudClient::clearSessionReturningHadToken(bool preserveHadAccount, std::string* outClearedToken) {
    bool hadToken = false;
    {
        std::scoped_lock lock(authMutex_);
        hadToken = !oauthToken_.empty();
        if (outClearedToken) {
            *outClearedToken = oauthToken_;
        }
        oauthToken_.clear();
        if (!preserveHadAccount) {
            hadAccount_ = false;
        }
    }
    meUserId_.store(0);
    likedIdsLoaded_.store(false);
    followedIdsLoaded_.store(false);
    repostedIdsLoaded_.store(false);
    {
        std::scoped_lock lock(likesMutex_);
        likedTrackIds_.clear();
        followedArtistIds_.clear();
        repostedTrackIds_.clear();
    }
    {
        std::scoped_lock lock(trackCacheMutex_);
        for (auto& [id, t] : trackCache_) {
            t.liked = false;
            t.reposted = false;
        }
    }
    sessionStore_.clearSession(preserveHadAccount);
    return hadToken;
}

void SoundCloudClient::handleExpiredSession() {
    std::string clearedToken;
    if (!clearSessionReturningHadToken(true, &clearedToken)) {
        return;
    }
    std::function<void(const std::string&)> cb;
    {
        std::scoped_lock lock(authMutex_);
        cb = sessionExpiredCb_;
    }
    if (cb) {
        cb(clearedToken);
    }
}

bool SoundCloudClient::hasAuthToken() const {
    std::scoped_lock lock(authMutex_);
    return !oauthToken_.empty();
}

bool SoundCloudClient::hadAccount() const {
    std::scoped_lock lock(authMutex_);
    return hadAccount_;
}

std::string SoundCloudClient::oauthToken() const {
    std::scoped_lock lock(authMutex_);
    return oauthToken_;
}

std::string SoundCloudClient::clientId() const {
    std::scoped_lock lock(authMutex_);
    return clientId_;
}

int64_t SoundCloudClient::jwtTokenExpirySec(std::string_view token) {
    const size_t dot1 = token.find('.');
    if (dot1 == std::string_view::npos) return 0;
    const size_t dot2 = token.find('.', dot1 + 1);
    if (dot2 == std::string_view::npos || dot2 <= dot1 + 1) return 0;
    const std::string_view payloadB64 = token.substr(dot1 + 1, dot2 - (dot1 + 1));

    // Base64url decode
    std::string decoded;
    decoded.reserve((payloadB64.size() * 3) / 4 + 3);
    int val = 0;
    int valb = -8;
    for (unsigned char c : payloadB64) {
        if (c == '=') break;
        int d = -1;
        if (c >= 'A' && c <= 'Z') d = c - 'A';
        else if (c >= 'a' && c <= 'z') d = c - 'a' + 26;
        else if (c >= '0' && c <= '9') d = c - '0' + 52;
        else if (c == '-' || c == '+') d = 62;
        else if (c == '_' || c == '/') d = 63;
        else return 0;
        val = (val << 6) + d;
        valb += 6;
        if (valb >= 0) {
            decoded.push_back(static_cast<char>((val >> valb) & 0xFF));
            valb -= 8;
        }
    }
    try {
        const auto j = nlohmann::json::parse(decoded);
        if (!j.is_object() || !j.contains("exp") || !j["exp"].is_number_integer()) {
            return 0;
        }
        const int64_t exp = j["exp"].get<int64_t>();
        return exp > 0 ? exp : 0;
    } catch (...) {
        return 0;
    }
}

bool SoundCloudClient::isJwtTokenExpiringSoon(std::string_view token, int64_t marginSec, int64_t nowSec) {
    const int64_t exp = jwtTokenExpirySec(token);
    if (exp <= 0) {
        return false;
    }
    const int64_t cur = nowSec > 0 ? nowSec : nowEpochSec();
    return cur >= (exp - std::max<int64_t>(0, marginSec));
}

bool SoundCloudClient::isJwtTokenExpired(std::string_view token, int64_t nowSec) {
    return isJwtTokenExpiringSoon(token, 30, nowSec);
}

bool SoundCloudClient::ensureClientId(bool forceRefresh) {
    if (!forceRefresh) {
        std::scoped_lock lock(authMutex_);
        if (!clientId_.empty()) {
            return true;
        }
    }

    const auto page = http_.get("https://soundcloud.com/discover");
    if (!page.ok()) {
        return false;
    }
    if (const std::string ver = extractAppVersion(page.body); !ver.empty()) {
        std::scoped_lock lock(authMutex_);
        appVersion_ = ver;
    }
    auto scripts = extractAssetScriptUrls(page.body);
    if (scripts.empty()) {
        return false;
    }

    // SoundCloud places client_id near the tail asset bundles.
    const size_t start = scripts.size() > 8 ? scripts.size() - 8 : 0;
    for (size_t i = scripts.size(); i > start; --i) {
        const auto jsResp = http_.get(scripts[i - 1]);
        if (!jsResp.ok()) {
            continue;
        }
        const std::string found = extractClientIdFromJs(jsResp.body);
        if (!found.empty()) {
            {
                std::scoped_lock lock(authMutex_);
                clientId_ = found;
            }
            sessionStore_.saveSession(SessionData{oauthToken(), found, hadAccount()});
            return true;
        }
    }
    return false;
}

std::map<std::string, std::string> SoundCloudClient::buildApiHeaders(bool includeAuth) const {
    std::map<std::string, std::string> headers{
        {"Accept", "application/json"},
        {"Cache-Control", "no-cache"},
        {"Pragma", "no-cache"},
        {"Origin", "https://soundcloud.com"},
        {"Referer", "https://soundcloud.com/"},
    };
    if (includeAuth) {
        const std::string token = oauthToken();
        if (!token.empty()) {
            headers["Authorization"] = "OAuth " + token;
        }
    }
    return headers;
}

std::string SoundCloudClient::appendClientId(std::string_view url) const {
    const std::string cid = clientId();
    std::string out(url);
    if (out.rfind("http", 0) != 0) {
        if (!out.empty() && out.front() != '/') {
            out = "/" + out;
        }
        out = std::string(kApiBase) + out;
    }
    if (!cid.empty() && out.find("client_id=") == std::string::npos) {
        out += (out.find('?') == std::string::npos) ? "?client_id=" : "&client_id=";
        out += HttpClient::urlEncode(cid);
    }
    return out;
}

HttpResponse SoundCloudClient::apiGet(
    std::string_view pathOrUrl,
    bool allowClientIdRetry,
    const std::atomic<bool>* cancelFlag) {
    if (!ensureClientId(false)) {
        HttpResponse err;
        err.error = "Unable to resolve SoundCloud client_id";
        return err;
    }

    const std::string fullUrl = appendClientId(pathOrUrl);
    HttpResponse resp = http_.get(fullUrl, buildApiHeaders(true), cancelFlag);
    if ((resp.statusCode == 401 || resp.statusCode == 403) && allowClientIdRetry && !hasAuthToken()) {
        if (ensureClientId(true)) {
            const std::string retriedUrl = appendClientId(pathOrUrl);
            resp = http_.get(retriedUrl, buildApiHeaders(true), cancelFlag);
        }
    } else if (resp.statusCode == 401 && hasAuthToken() && pathOrUrl != "/me") {
        // First check whether refreshing client_id fixes it; if still 401 and /me also rejects OAuth,
        // the saved OAuth JWT has expired -> clear it, notify UI, and retry anonymously so playback keeps working.
        if (allowClientIdRetry && ensureClientId(true)) {
            const std::string retriedUrl = appendClientId(pathOrUrl);
            resp = http_.get(retriedUrl, buildApiHeaders(true), cancelFlag);
        }
        if (resp.statusCode == 401 && hasAuthToken()) {
            const HttpResponse meProbe = http_.get(appendClientId("/me"), buildApiHeaders(true), cancelFlag);
            if (meProbe.statusCode == 401) {
                handleExpiredSession();
                const std::string anonUrl = appendClientId(pathOrUrl);
                resp = http_.get(anonUrl, buildApiHeaders(false), cancelFlag);
            }
        }
    }
    return resp;
}

std::optional<core::User> SoundCloudClient::fetchMe(std::string* outError) {
    if (!hasAuthToken()) {
        return std::nullopt;
    }
    HttpResponse resp;
    for (int attempt = 0; attempt < 3; ++attempt) {
        resp = apiGet("/me", false);
        if (resp.statusCode == 401 || resp.statusCode == 403) {
            if (ensureClientId(true)) {
                resp = apiGet("/me", false);
            }
            break;
        }
        if (resp.ok()) {
            break;
        }
        const bool transient = (resp.statusCode == 0 || resp.statusCode >= 500 || resp.statusCode == 429);
        if (!transient || attempt == 2) {
            break;
        }
        std::this_thread::sleep_for(std::chrono::milliseconds(400 * (attempt + 1)));
    }
    if (resp.statusCode == 401) {
        if (outError) *outError = "Session expired";
        return std::nullopt;
    }
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return std::nullopt;
    }
    try {
        const auto j = nlohmann::json::parse(resp.body);
        core::User u = core::parseUserJson(j);
        if (u.id > 0) {
            meUserId_.store(u.id);
            return u;
        }
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
    }
    return std::nullopt;
}

DiscoverData SoundCloudClient::fetchDiscover(bool forceRefresh) {
    DiscoverData result;
    const std::string cacheKey = std::string("discover:") + (hasAuthToken() ? "auth" : "anon");
    if (!forceRefresh) {
        if (const auto cached = cache_.getText(cacheKey, std::chrono::seconds(300))) {
            try {
                const auto j = nlohmann::json::parse(*cached);
                if (j.is_object() && j.contains("mixed")) {
                    result.mixSections = core::parseMixedSelectionsJson(j["mixed"]);
                    for (const auto& sec : result.mixSections) {
                        cachePlaylists(sec.items);
                    }
                }
                if (j.contains("charts")) {
                    auto fc = core::parseChartsJson(j["charts"]);
                    result.chartTracks = std::move(fc.tracks);
                    applyLikedFlags(result.chartTracks);
                }
                if (!result.mixSections.empty() || !result.chartTracks.empty()) {
                    result.fromCache = true;
                    return result;
                }
            } catch (...) {
            }
        }
    }

    const auto mixResp = apiGet("/mixed-selections?limit=20&offset=0");
    const auto chartsResp = apiGet("/charts?kind=trending&genre=soundcloud%3Agenres%3Aall-music&limit=25&offset=0");

    nlohmann::json cacheBundle;
    if (mixResp.ok()) {
        try {
            const auto j = nlohmann::json::parse(mixResp.body);
            result.mixSections = core::parseMixedSelectionsJson(j);
            for (const auto& sec : result.mixSections) {
                cachePlaylists(sec.items);
            }
            cacheBundle["mixed"] = j;
        } catch (const std::exception& e) {
            result.error = e.what();
        }
    } else {
        result.error = mixResp.error.empty() ? ("HTTP " + std::to_string(mixResp.statusCode)) : mixResp.error;
    }

    if (chartsResp.ok()) {
        try {
            const auto j = nlohmann::json::parse(chartsResp.body);
            auto fc = core::parseChartsJson(j);
            result.chartTracks = std::move(fc.tracks);
            applyLikedFlags(result.chartTracks);
            cacheBundle["charts"] = j;
        } catch (...) {
        }
    }

    if (!cacheBundle.empty()) {
        cache_.putText(cacheKey, core::safeJsonDump(cacheBundle));
    }
    cacheTracks(result.chartTracks);
    return result;
}

core::FeedCollection SoundCloudClient::fetchStream(
    std::string_view nextHref,
    std::string* outError,
    bool forceRefresh) {
    if (!hasAuthToken()) {
        if (outError) *outError = "Auth required";
        return {};
    }
    const std::string endpoint = nextHref.empty() ? "/stream?limit=40" : std::string(nextHref);
    auto resp = apiGet(endpoint);
    if (!resp.ok() && nextHref.empty()) {
        const int64_t uid = meUserId_.load();
        if (uid > 0) {
            resp = apiGet("/stream/users/" + std::to_string(uid) + "?limit=40");
        }
    }
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return {};
    }
    try {
        auto fc = core::parseStreamJson(nlohmann::json::parse(resp.body));
        std::unordered_set<int64_t> seenTrackIds;
        for (const auto& t : fc.tracks) {
            seenTrackIds.insert(t.id);
        }

        // Pull second stream page when full refresh has more items or stream first page was sparse
        if (nextHref.empty() && !fc.nextHref.empty() && (forceRefresh || fc.tracks.size() < 25)) {
            const auto page2 = apiGet(fc.nextHref);
            if (page2.ok()) {
                try {
                    auto fc2 = core::parseStreamJson(nlohmann::json::parse(page2.body));
                    fc.nextHref = std::move(fc2.nextHref);
                    for (auto& t : fc2.tracks) {
                        if (t.id > 0 && seenTrackIds.insert(t.id).second) {
                            fc.tracks.push_back(std::move(t));
                        }
                    }
                    std::unordered_set<std::string> seenPl;
                    for (const auto& p : fc.playlists) {
                        seenPl.insert(!p.urn.empty() ? p.urn : std::to_string(p.id));
                    }
                    for (auto& p : fc2.playlists) {
                        const std::string k = !p.urn.empty() ? p.urn : std::to_string(p.id);
                        if (seenPl.insert(k).second) {
                            fc.playlists.push_back(std::move(p));
                        }
                    }
                } catch (...) {
                }
            }
        }

        // Enrich full feed refresh with fresh tracks from followed artists and personalized taste
        if (nextHref.empty() && (forceRefresh || fc.tracks.size() < 25)) {
            std::mt19937 rng(std::random_device{}());
            if (!followedIdsLoaded_.load()) {
                refreshFollowedArtistIds();
            }
            auto followedIds = followedArtistIdsSnapshot();
            std::shuffle(followedIds.begin(), followedIds.end(), rng);
            const size_t artistSample = std::min<size_t>(followedIds.size(), forceRefresh ? 4 : 3);
            for (size_t i = 0; i < artistSample && fc.tracks.size() < 60; ++i) {
                const auto trResp = apiGet("/users/" + std::to_string(followedIds[i]) + "/tracks?limit=8");
                if (!trResp.ok()) continue;
                try {
                    auto aFc = core::parseCollectionJson(nlohmann::json::parse(trResp.body), "track");
                    std::shuffle(aFc.tracks.begin(), aFc.tracks.end(), rng);
                    for (auto& t : aFc.tracks) {
                        if (t.id > 0 && t.isPlayable() && seenTrackIds.insert(t.id).second) {
                            fc.tracks.push_back(std::move(t));
                        }
                    }
                } catch (...) {
                }
            }

            // If user follows very few artists, enrich feed personally from likes/history related picks
            if (fc.tracks.size() < 16) {
                std::vector<int64_t> personalSeeds;
                auto likes = likedTrackIdsSnapshot();
                if (!likes.empty()) {
                    std::shuffle(likes.begin(), likes.end(), rng);
                    for (size_t i = 0; i < likes.size() && personalSeeds.size() < 2; ++i) {
                        personalSeeds.push_back(likes[i]);
                    }
                }
                for (const auto& ht : sessionStore_.loadLocalHistory()) {
                    if (personalSeeds.size() >= 3) break;
                    if (ht.id > 0) personalSeeds.push_back(ht.id);
                }
                for (int64_t sid : personalSeeds) {
                    if (fc.tracks.size() >= 30) break;
                    auto rel = fetchRelatedTracks(sid);
                    std::shuffle(rel.begin(), rel.end(), rng);
                    for (auto& t : rel) {
                        if (t.id > 0 && t.isPlayable() && seenTrackIds.insert(t.id).second) {
                            fc.tracks.push_back(std::move(t));
                            if (fc.tracks.size() >= 30) break;
                        }
                    }
                }
            }
        }

        applyLikedFlags(fc.tracks);
        cacheTracks(fc.tracks);
        for (auto& pl : fc.playlists) {
            applyLikedFlags(pl);
            cachePlaylist(pl);
        }
        return fc;
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return {};
    }
}

core::FeedCollection SoundCloudClient::fetchLikes(std::string_view nextHref, std::string* outError) {
    if (!hasAuthToken()) {
        if (outError) *outError = "Auth required";
        return {};
    }
    int64_t uid = meUserId_.load();
    if (uid <= 0) {
        if (const auto me = fetchMe(outError)) {
            uid = me->id;
        }
    }
    if (uid <= 0) {
        if (outError && outError->empty()) *outError = "Unable to resolve current user";
        return {};
    }
    const std::string endpoint = nextHref.empty()
                                     ? ("/users/" + std::to_string(uid) + "/track_likes?limit=50")
                                     : std::string(nextHref);
    const auto resp = apiGet(endpoint);
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return {};
    }
    try {
        auto fc = core::parseCollectionJson(nlohmann::json::parse(resp.body), "track");
        if (nextHref.empty()) {
            refreshLikedIds();
        }
        {
            std::scoped_lock lock(likesMutex_);
            for (auto& t : fc.tracks) {
                t.liked = true;
                likedTrackIds_.insert(t.id);
                t.reposted = repostedTrackIds_.contains(t.id);
                t.offlineCached = offlineTrackIds_.contains(t.id);
            }
            likedIdsLoaded_.store(true);
        }
        cacheTracks(fc.tracks);
        return fc;
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return {};
    }
}

std::vector<core::Playlist> SoundCloudClient::fetchLibraryPlaylists(std::string* outError) {
    if (!hasAuthToken()) {
        if (outError) *outError = "Auth required";
        return {};
    }
    auto resp = apiGet("/me/library/all?limit=50");
    if (!resp.ok()) {
        resp = apiGet("/me/playlists?limit=50");
    }
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return {};
    }
    try {
        auto fc = core::parseCollectionJson(nlohmann::json::parse(resp.body), "playlist");
        for (auto& pl : fc.playlists) {
            applyLikedFlags(pl);
            cachePlaylist(pl);
        }
        return fc.playlists;
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return {};
    }
}

std::vector<core::Track> SoundCloudClient::fetchPlayHistory(std::string* outError) {
    std::vector<core::Track> merged;
    std::unordered_set<int64_t> seenIds;

    for (auto& t : sessionStore_.loadLocalHistory()) {
        if (t.id > 0 && !t.title.empty() && seenIds.insert(t.id).second) {
            merged.push_back(std::move(t));
        }
    }

    if (hasAuthToken()) {
        const auto resp = apiGet("/me/play-history/tracks?limit=40");
        if (resp.ok()) {
            try {
                auto fc = core::parseCollectionJson(nlohmann::json::parse(resp.body), "track");
                for (auto& t : fc.tracks) {
                    if (t.id > 0 && !t.title.empty() && seenIds.insert(t.id).second) {
                        merged.push_back(std::move(t));
                    }
                }
            } catch (const std::exception& e) {
                if (outError) *outError = e.what();
            }
        }
    }
    applyLikedFlags(merged);
    return merged;
}

std::vector<core::Playlist> SoundCloudClient::fetchRecentMixes(std::string* outError) {
    auto isStation = [](const core::Playlist& pl) {
        if (pl.trackingFeatureName == "personalized-tracks") return true;
        return pl.title.rfind("Related tracks:", 0) == 0;
    };
    auto makeKey = [](const core::Playlist& pl) -> std::string {
        if (!pl.urn.empty()) return pl.urn;
        if (pl.id > 0) return std::to_string(pl.id);
        return pl.title;
    };

    std::vector<core::Playlist> merged;
    std::unordered_set<std::string> seen;

    for (auto& pl : sessionStore_.loadLocalMixes()) {
        if (pl.title.empty() || isStation(pl)) continue;
        const std::string key = makeKey(pl);
        if (!key.empty() && seen.insert(key).second) {
            cachePlaylist(pl);
            merged.push_back(std::move(pl));
        }
    }

    if (hasAuthToken()) {
        const auto resp = apiGet("/me/play-history/contexts?limit=25");
        if (resp.ok()) {
            try {
                const auto j = nlohmann::json::parse(resp.body);
                if (j.is_object() && j.contains("collection") && j["collection"].is_array()) {
                    for (const auto& entry : j["collection"]) {
                        if (!entry.is_object()) continue;
                        const std::string kind = entry.value("kind", "");
                        if (kind == "station" || kind == "user") continue;

                        core::Playlist pl;
                        if (entry.contains("system_playlist") && entry["system_playlist"].is_object()) {
                            pl = core::parsePlaylistJson(entry["system_playlist"]);
                            pl.isMix = true;
                        } else if (entry.contains("playlist") && entry["playlist"].is_object()) {
                            pl = core::parsePlaylistJson(entry["playlist"]);
                        }
                        if (pl.title.empty() || isStation(pl)) continue;
                        if (pl.urn.empty() && entry.contains("context_urn") && entry["context_urn"].is_string()) {
                            pl.urn = entry["context_urn"].get<std::string>();
                        }
                        const std::string key = makeKey(pl);
                        if (!key.empty() && seen.insert(key).second) {
                            cachePlaylist(pl);
                            merged.push_back(std::move(pl));
                        }
                    }
                }
            } catch (const std::exception& e) {
                if (outError) *outError = e.what();
            }
        }
    }
    return merged;
}

std::vector<core::Track> SoundCloudClient::hydrateTrackIds(const std::vector<int64_t>& ids) {
    std::vector<core::Track> hydrated;
    if (ids.empty()) {
        return hydrated;
    }
    constexpr size_t kBatchSize = 50;
    for (size_t offset = 0; offset < ids.size(); offset += kBatchSize) {
        const size_t end = std::min(ids.size(), offset + kBatchSize);
        std::string idList;
        for (size_t i = offset; i < end; ++i) {
            if (i > offset) idList += ",";
            idList += std::to_string(ids[i]);
        }
        const auto resp = apiGet("/tracks?ids=" + idList);
        if (!resp.ok()) {
            continue;
        }
        try {
            const auto arr = nlohmann::json::parse(resp.body);
            if (arr.is_array()) {
                for (const auto& item : arr) {
                    core::Track t = core::parseTrackJson(item);
                    if (t.id > 0 && !t.title.empty()) {
                        hydrated.push_back(std::move(t));
                    }
                }
            }
        } catch (...) {
        }
    }
    return hydrated;
}

std::optional<core::Track> SoundCloudClient::fetchTrackDetail(
    int64_t trackId,
    const std::atomic<bool>* cancelFlag) {
    const auto resp = apiGet("/tracks/" + std::to_string(trackId), true, cancelFlag);
    if (!resp.ok()) {
        return std::nullopt;
    }
    try {
        core::Track t = core::parseTrackJson(nlohmann::json::parse(resp.body));
        if (t.id > 0) {
            if (likedIdsLoaded_.load()) {
                std::scoped_lock lock(likesMutex_);
                t.liked = likedTrackIds_.contains(t.id);
            }
            return t;
        }
    } catch (...) {
    }
    return std::nullopt;
}

std::optional<core::Playlist> SoundCloudClient::fetchPlaylistDetail(
    int64_t playlistId,
    std::string_view urn,
    std::string* outError,
    std::string_view permalinkHint) {
    if (!urn.empty() && urn.rfind("local:custom_mix:", 0) == 0) {
        if (outError) *outError = "Local custom mix must be opened locally";
        return std::nullopt;
    }

    std::string endpoint;
    const bool isSystemPlaylist = !urn.empty() && urn.find("system-playlists") != std::string_view::npos;
    if (isSystemPlaylist) {
        endpoint = "/system-playlists/" + HttpClient::urlEncode(urn);
    } else if (playlistId > 0) {
        endpoint = "/playlists/" + std::to_string(playlistId) + "?representation=full";
    } else if (!urn.empty()) {
        endpoint = "/playlists/" + HttpClient::urlEncode(urn);
    } else if (!permalinkHint.empty()) {
        endpoint = "/resolve?url=" + HttpClient::urlEncode(permalinkHint);
    } else {
        if (outError) *outError = "Invalid playlist identifier";
        return std::nullopt;
    }

    auto resp = apiGet(endpoint);
    if (!resp.ok() && isSystemPlaylist) {
        // Fallback 1: unencoded URN path or numeric playlist ID
        resp = apiGet("/system-playlists/" + std::string(urn));
        if (!resp.ok() && playlistId > 0) {
            resp = apiGet("/playlists/" + std::to_string(playlistId) + "?representation=full");
        }
    }
    if (!resp.ok() && (!permalinkHint.empty() || isSystemPlaylist)) {
        // Fallback 2: resolve via web discover/sets URL or permalink_url
        std::string resolveUrlStr(permalinkHint);
        if (resolveUrlStr.empty() && isSystemPlaylist) {
            constexpr std::string_view kPrefix = "soundcloud:system-playlists:";
            if (urn.rfind(kPrefix, 0) == 0) {
                resolveUrlStr = "https://soundcloud.com/discover/sets/" + std::string(urn.substr(kPrefix.size()));
            }
        }
        if (!resolveUrlStr.empty()) {
            const auto resolvedResp = apiGet("/resolve?url=" + HttpClient::urlEncode(resolveUrlStr));
            if (resolvedResp.ok()) {
                resp = resolvedResp;
            }
        }
    }
    if (!resp.ok()) {
        // Fallback 3: return cached playlist if tracks were already hydrated
        if (auto cachedPl = getCachedPlaylist(playlistId, urn)) {
            if (!cachedPl->tracks.empty()) {
                return cachedPl;
            }
        }
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return std::nullopt;
    }

    try {
        core::Playlist pl = core::parsePlaylistJson(nlohmann::json::parse(resp.body));
        if (!pl.stubTrackIds.empty()) {
            auto fullTracks = hydrateTrackIds(pl.stubTrackIds);
            for (auto& existing : pl.tracks) {
                if (existing.isStub()) {
                    auto it = std::find_if(fullTracks.begin(), fullTracks.end(), [&existing](const core::Track& ft) {
                        return ft.id == existing.id;
                    });
                    if (it != fullTracks.end()) {
                        existing = *it;
                    }
                }
            }
            pl.tracks.erase(
                std::remove_if(pl.tracks.begin(), pl.tracks.end(), [](const core::Track& t) { return t.isStub(); }),
                pl.tracks.end());
            pl.stubTrackIds.clear();
        }
        applyLikedFlags(pl);
        cachePlaylist(pl);
        return pl;
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return std::nullopt;
    }
}

UserDetailData SoundCloudClient::fetchUserDetail(int64_t userId) {
    UserDetailData data;
    const bool isSelf = hasAuthToken() && meUserId_.load() > 0 && userId == meUserId_.load();
    auto userResp = isSelf ? apiGet("/me") : apiGet("/users/" + std::to_string(userId));
    if (!userResp.ok() && isSelf) {
        userResp = apiGet("/users/" + std::to_string(userId));
    }
    if (!userResp.ok()) {
        data.error = userResp.error.empty() ? ("HTTP " + std::to_string(userResp.statusCode)) : userResp.error;
        return data;
    }
    try {
        data.user = core::parseUserJson(nlohmann::json::parse(userResp.body));
        data.user.followed = isArtistFollowedLocal(data.user.id);
    } catch (const std::exception& e) {
        data.error = e.what();
        return data;
    }

    const auto tracksResp = apiGet("/users/" + std::to_string(userId) + "/tracks?limit=30");
    if (tracksResp.ok()) {
        try {
            auto fc = core::parseCollectionJson(nlohmann::json::parse(tracksResp.body), "track");
            data.tracks = std::move(fc.tracks);
            applyLikedFlags(data.tracks);
            cacheTracks(data.tracks);
        } catch (...) {
        }
    }

    auto likesResp = apiGet("/users/" + std::to_string(userId) + "/track_likes?limit=25");
    if (!likesResp.ok()) {
        likesResp = apiGet("/users/" + std::to_string(userId) + "/likes?limit=25");
    }
    if (likesResp.ok()) {
        try {
            auto fc = core::parseCollectionJson(nlohmann::json::parse(likesResp.body), "track");
            data.likes = std::move(fc.tracks);
            applyLikedFlags(data.likes);
            cacheTracks(data.likes);
        } catch (...) {
        }
    }

    const auto streamResp = apiGet("/stream/users/" + std::to_string(userId) + "?limit=25");
    if (streamResp.ok()) {
        try {
            auto fc = core::parseStreamJson(nlohmann::json::parse(streamResp.body));
            for (auto& t : fc.tracks) {
                if (!t.repostedBy.empty() || t.artistId != userId) {
                    data.reposts.push_back(std::move(t));
                }
            }
            applyLikedFlags(data.reposts);
            cacheTracks(data.reposts);
        } catch (...) {
        }
    }

    const auto plResp = apiGet("/users/" + std::to_string(userId) + "/playlists?limit=20");
    if (plResp.ok()) {
        try {
            auto fc = core::parseCollectionJson(nlohmann::json::parse(plResp.body), "playlist");
            data.playlists = std::move(fc.playlists);
            for (auto& pl : data.playlists) {
                applyLikedFlags(pl);
            }
        } catch (...) {
        }
    }
    return data;
}

UserLikesLookupResult SoundCloudClient::fetchUserLikesByQuery(std::string_view target, int maxTracks) {
    UserLikesLookupResult result;
    std::string clean(target);
    auto trim = [](std::string& s) {
        while (!s.empty() && std::isspace(static_cast<unsigned char>(s.front()))) s.erase(s.begin());
        while (!s.empty() && (std::isspace(static_cast<unsigned char>(s.back())) || s.back() == '/')) s.pop_back();
    };
    trim(clean);
    if (clean.empty()) {
        result.error = "Empty user URL or username";
        return result;
    }

    auto tryResolveUserUrl = [&](const std::string& rawUrl) -> std::optional<core::User> {
        const auto resp = apiGet("/resolve?url=" + HttpClient::urlEncode(rawUrl));
        if (!resp.ok()) {
            return std::nullopt;
        }
        try {
            const auto j = nlohmann::json::parse(resp.body);
            if (j.is_object() && j.value("kind", "") == "user") {
                core::User u = core::parseUserJson(j);
                if (u.id > 0) return u;
            }
        } catch (...) {
        }
        return std::nullopt;
    };

    const bool allDigits = std::all_of(clean.begin(), clean.end(), [](unsigned char ch) { return std::isdigit(ch) != 0; });
    std::optional<core::User> resolvedUser;
    if (allDigits) {
        const auto resp = apiGet("/users/" + clean);
        if (resp.ok()) {
            try {
                core::User u = core::parseUserJson(nlohmann::json::parse(resp.body));
                if (u.id > 0) resolvedUser = std::move(u);
            } catch (...) {
            }
        }
    } else if (clean.find("soundcloud.com") != std::string::npos || clean.rfind("http", 0) == 0) {
        std::string url = clean;
        if (url.rfind("http://", 0) != 0 && url.rfind("https://", 0) != 0) {
            url = "https://" + url;
        }
        if (const auto qPos = url.find_first_of("?#"); qPos != std::string::npos) {
            url.resize(qPos);
        }
        while (!url.empty() && url.back() == '/') url.pop_back();
        if (url.find("on.soundcloud.com") == std::string::npos) {
            if (const auto scPos = url.find("soundcloud.com/"); scPos != std::string::npos) {
                std::string path = url.substr(scPos + 15);
                if (const auto slashPos = path.find('/'); slashPos != std::string::npos) {
                    path.resize(slashPos);
                }
                if (!path.empty()) {
                    url = "https://soundcloud.com/" + path;
                }
            }
        }
        resolvedUser = tryResolveUserUrl(url);
    } else {
        if (clean.front() == '@') clean.erase(clean.begin());
        if (!clean.empty()) {
            resolvedUser = tryResolveUserUrl("https://soundcloud.com/" + HttpClient::urlEncode(clean));
            if (!resolvedUser) {
                const auto sr = search(clean, "users");
                if (!sr.users.empty()) {
                    auto toLower = [](std::string s) {
                        for (char& c : s) c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
                        return s;
                    };
                    const std::string targetLow = toLower(clean);
                    for (const auto& cand : sr.users) {
                        if (toLower(cand.username) == targetLow) {
                            resolvedUser = cand;
                            break;
                        }
                    }
                    if (!resolvedUser) {
                        resolvedUser = sr.users.front();
                    }
                }
            }
        }
    }

    if (!resolvedUser || resolvedUser->id <= 0) {
        result.error = "User not found on SoundCloud";
        return result;
    }
    result.user = std::move(*resolvedUser);

    std::unordered_set<int64_t> seenIds;
    std::string nextEndpoint = "/users/" + std::to_string(result.user.id) + "/track_likes?limit=100";
    for (int page = 0; page < 5 && !nextEndpoint.empty() && static_cast<int>(result.tracks.size()) < maxTracks; ++page) {
        auto resp = apiGet(nextEndpoint);
        if (!resp.ok() && page == 0) {
            resp = apiGet("/users/" + std::to_string(result.user.id) + "/likes?limit=100");
        }
        if (!resp.ok()) {
            if (page == 0) {
                result.error = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
            }
            break;
        }
        try {
            auto fc = core::parseCollectionJson(nlohmann::json::parse(resp.body), "track");
            if (fc.tracks.empty()) {
                break;
            }
            for (auto& t : fc.tracks) {
                if (t.id > 0 && seenIds.insert(t.id).second) {
                    result.tracks.push_back(std::move(t));
                    if (static_cast<int>(result.tracks.size()) >= maxTracks) {
                        break;
                    }
                }
            }
            nextEndpoint = std::move(fc.nextHref);
        } catch (const std::exception& e) {
            if (page == 0) result.error = e.what();
            break;
        }
    }

    applyLikedFlags(result.tracks);
    cacheTracks(result.tracks);
    return result;
}

std::vector<core::Track> SoundCloudClient::fetchRelatedTracks(int64_t trackId, std::string* outError) {
    const auto resp = apiGet("/tracks/" + std::to_string(trackId) + "/related?limit=30");
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return {};
    }
    try {
        auto fc = core::parseCollectionJson(nlohmann::json::parse(resp.body), "track");
        applyLikedFlags(fc.tracks);
        cacheTracks(fc.tracks);
        return fc.tracks;
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return {};
    }
}

core::CommentCollection SoundCloudClient::fetchTrackComments(
    int64_t trackId,
    std::string_view nextHref,
    std::string* outError) {
    const std::string endpoint = nextHref.empty()
                                     ? ("/tracks/" + std::to_string(trackId) + "/comments?limit=40&threaded=0")
                                     : std::string(nextHref);
    const auto resp = apiGet(endpoint);
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return {};
    }
    try {
        return core::parseCommentsJson(nlohmann::json::parse(resp.body));
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return {};
    }
}

core::FeedCollection SoundCloudClient::search(
    std::string_view query,
    std::string_view category,
    std::string_view nextHref,
    std::string* outError) {
    std::string endpoint;
    std::string kindHint = "track";
    if (!nextHref.empty()) {
        endpoint = std::string(nextHref);
    } else {
        const std::string encodedQ = HttpClient::urlEncode(query);
        if (category == "playlists") {
            endpoint = "/search/playlists?q=" + encodedQ + "&limit=24";
            kindHint = "playlist";
        } else if (category == "albums") {
            endpoint = "/search/albums?q=" + encodedQ + "&limit=24";
            kindHint = "playlist";
        } else if (category == "users") {
            endpoint = "/search/users?q=" + encodedQ + "&limit=24";
            kindHint = "user";
        } else if (category == "all") {
            endpoint = "/search?q=" + encodedQ + "&limit=30";
            kindHint = {};
        } else {
            endpoint = "/search/tracks?q=" + encodedQ + "&limit=30";
            kindHint = "track";
        }
    }

    const auto resp = apiGet(endpoint);
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return {};
    }
    try {
        auto fc = core::parseCollectionJson(nlohmann::json::parse(resp.body), kindHint);
        applyLikedFlags(fc.tracks);
        return fc;
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return {};
    }
}

TasteProfileSnapshot SoundCloudClient::currentTasteProfile() const {
    return sessionStore_.loadTasteProfile();
}

bool SoundCloudClient::isTasteRefreshDue(int64_t maxAgeSec) const {
    return sessionStore_.isTasteRefreshDue(maxAgeSec);
}

void SoundCloudClient::setTasteSourceConfig(const TasteSourceConfig& cfg) {
    TasteSourceConfig sanitized = cfg;
    if (!sanitized.useLikes && !sanitized.useHistory && !sanitized.useStats && !sanitized.useMixes) {
        sanitized.useLikes = true;
    }
    sanitized.minPlayCount = std::max<int64_t>(0, sanitized.minPlayCount);
    std::scoped_lock lock(tasteConfigMutex_);
    tasteSourceConfig_ = sanitized;
}

TasteSourceConfig SoundCloudClient::tasteSourceConfig() const {
    std::scoped_lock lock(tasteConfigMutex_);
    return tasteSourceConfig_;
}

TasteProfileSnapshot SoundCloudClient::refreshTasteProfile(bool forceRefresh) {
    TasteProfileSnapshot existing = sessionStore_.loadTasteProfile();
    if (!forceRefresh && !sessionStore_.isTasteRefreshDue(kTasteRefreshIntervalSec) &&
        (!existing.seedTrackIds.empty() || !existing.artistNames.empty())) {
        return existing;
    }

    const TasteSourceConfig srcCfg = tasteSourceConfig();

    std::unordered_set<int64_t> disliked;
    std::unordered_set<int64_t> dislikedArtistIds;
    for (int64_t did : dislikedTrackIdsSnapshot()) {
        disliked.insert(did);
        if (auto dt = getCachedTrack(did)) {
            if (dt->artistId > 0) dislikedArtistIds.insert(dt->artistId);
        }
    }

    struct ArtistAffinity {
        std::string name;
        int64_t id = 0;
        int score = 0;
    };
    std::unordered_map<std::string, ArtistAffinity> artistAffinities;
    std::unordered_map<std::string, int> genreScores;
    std::unordered_map<int64_t, int> seedScores;

    auto recordTasteTrack = [&](const core::Track& t, int weight) {
        if (t.id <= 0 || disliked.contains(t.id)) return;
        const int penalty = (t.artistId > 0 && dislikedArtistIds.contains(t.artistId)) ? -3 : 0;
        const int effWeight = std::max(1, weight + penalty);
        seedScores[t.id] += effWeight;
        if (!t.artistName.empty()) {
            const std::string aKey = normalizeArtistKey(t);
            auto& entry = artistAffinities[aKey];
            if (entry.name.empty()) entry.name = t.artistName;
            if (entry.id <= 0 && t.artistId > 0) entry.id = t.artistId;
            entry.score += effWeight;
        }
        if (!t.genre.empty() && t.genre.size() <= 40) {
            genreScores[t.genre] += effWeight;
        }
    };

    // 1) Listening stats (cumulative signal)
    if (srcCfg.useStats) {
        const auto stats = sessionStore_.loadStats();
        for (const auto& st : stats.topTracks) {
            recordTasteTrack(st.track, std::clamp(static_cast<int>(st.playCount * 2), 2, 12));
        }
        for (const auto& ar : stats.topArtists) {
            if (!ar.artistName.empty()) {
                core::Track dummy;
                dummy.artistName = ar.artistName;
                dummy.artistId = ar.artistId;
                const std::string aKey = normalizeArtistKey(dummy);
                auto& entry = artistAffinities[aKey];
                if (entry.name.empty()) entry.name = ar.artistName;
                if (entry.id <= 0 && ar.artistId > 0) entry.id = ar.artistId;
                entry.score += std::clamp(static_cast<int>(ar.playCount * 2), 2, 14);
            }
        }
    }

    // 2) Local play history weighted by recency
    if (srcCfg.useHistory) {
        const auto localHist = sessionStore_.loadLocalHistory();
        for (size_t i = 0; i < localHist.size() && i < 40; ++i) {
            const int recencyWeight = (i < 8) ? 4 : ((i < 20) ? 2 : 1);
            recordTasteTrack(localHist[i], recencyWeight);
        }
    }

    // 3) User's saved & recent custom mix seeds explicitly capture music taste
    if (srcCfg.useMixes) {
        const auto customMixes = sessionStore_.loadCustomMixes();
        for (size_t i = 0; i < customMixes.savedMixes.size() && i < 12; ++i) {
            for (const auto& s : customMixes.savedMixes[i].seeds) {
                recordTasteTrack(s, 4);
            }
        }
        for (size_t i = 0; i < customMixes.mixHistory.size() && i < 6; ++i) {
            for (const auto& s : customMixes.mixHistory[i].seeds) {
                recordTasteTrack(s, 2);
            }
        }
    }

    // 4) Cloud SoundCloud Likes + Play History
    bool cloudLikesFailed = false;
    if (hasAuthToken()) {
        if (srcCfg.useLikes) {
            int64_t uid = meUserId_.load();
            if (uid <= 0) {
                if (const auto me = fetchMe()) uid = me->id;
            }
            if (uid > 0) {
                auto likesResp = apiGet("/users/" + std::to_string(uid) + "/track_likes?limit=100");
                if (!likesResp.ok()) {
                    likesResp = apiGet("/users/" + std::to_string(uid) + "/likes?limit=100");
                }
                if (likesResp.ok()) {
                    try {
                        auto likedFc = core::parseCollectionJson(nlohmann::json::parse(likesResp.body), "track");
                        cacheTracks(likedFc.tracks);
                        for (size_t i = 0; i < likedFc.tracks.size(); ++i) {
                            const int likeWeight = (i < 20) ? 5 : ((i < 50) ? 4 : 3);
                            recordTasteTrack(likedFc.tracks[i], likeWeight);
                        }
                    } catch (...) {
                        cloudLikesFailed = true;
                    }
                } else {
                    cloudLikesFailed = true;
                }
            } else {
                cloudLikesFailed = true;
            }
        }
        if (srcCfg.useHistory) {
            const auto histResp = apiGet("/me/play-history/tracks?limit=30");
            if (histResp.ok()) {
                try {
                    auto hFc = core::parseCollectionJson(nlohmann::json::parse(histResp.body), "track");
                    cacheTracks(hFc.tracks);
                    for (size_t i = 0; i < hFc.tracks.size(); ++i) {
                        recordTasteTrack(hFc.tracks[i], i < 10 ? 3 : 2);
                    }
                } catch (...) {
                }
            }
        }
        if (!likedIdsLoaded_.load()) {
            refreshLikedIds();
        }
        if (!followedIdsLoaded_.load()) {
            refreshFollowedArtistIds();
        }
    }

    TasteProfileSnapshot snap;
    snap.updatedAtSec = nowEpochSec();

    std::vector<std::pair<int64_t, int>> rankedSeeds(seedScores.begin(), seedScores.end());
    std::sort(rankedSeeds.begin(), rankedSeeds.end(), [](const auto& a, const auto& b) {
        return a.second > b.second;
    });
    for (size_t i = 0; i < rankedSeeds.size() && snap.seedTrackIds.size() < 10; ++i) {
        snap.seedTrackIds.push_back(rankedSeeds[i].first);
    }

    std::vector<ArtistAffinity> rankedArtists;
    rankedArtists.reserve(artistAffinities.size());
    for (const auto& kv : artistAffinities) {
        if (!kv.second.name.empty() && !dislikedArtistIds.contains(kv.second.id)) {
            rankedArtists.push_back(kv.second);
        }
    }
    std::sort(rankedArtists.begin(), rankedArtists.end(), [](const ArtistAffinity& a, const ArtistAffinity& b) {
        return a.score > b.score;
    });
    for (size_t i = 0; i < rankedArtists.size() && snap.artistNames.size() < 8; ++i) {
        snap.artistNames.push_back(rankedArtists[i].name);
        if (rankedArtists[i].id > 0) {
            snap.artistIds.push_back(rankedArtists[i].id);
        }
    }

    std::vector<std::pair<std::string, int>> rankedGenres(genreScores.begin(), genreScores.end());
    std::sort(rankedGenres.begin(), rankedGenres.end(), [](const auto& a, const auto& b) {
        return a.second > b.second;
    });
    for (size_t i = 0; i < rankedGenres.size() && snap.genres.size() < 4; ++i) {
        snap.genres.push_back(rankedGenres[i].first);
    }

    if (snap.seedTrackIds.empty() && snap.artistNames.empty() && cloudLikesFailed &&
        (!existing.seedTrackIds.empty() || !existing.artistNames.empty())) {
        return existing;
    }

    (void)sessionStore_.saveTasteProfile(snap);
    return snap;
}

WaveBatch SoundCloudClient::fetchWaveBatch(
    const std::vector<int64_t>& excludeIds,
    int64_t seedTrackId,
    std::string* outError,
    bool forceRefresh) {
    WaveBatch batch;
    std::unordered_set<int64_t> excluded(excludeIds.begin(), excludeIds.end());
    for (int64_t did : sessionStore_.loadDislikedTrackIds()) {
        excluded.insert(did);
    }

    // Refresh persistent 12-hour wall-clock taste snapshot if overdue or forced
    const TasteSourceConfig srcCfg = tasteSourceConfig();
    TasteProfileSnapshot taste = refreshTasteProfile(forceRefresh);

    auto passesWaveTrack = [&](const core::Track& t) -> bool {
        if (t.id <= 0 || !t.isPlayable() || excluded.contains(t.id)) {
            return false;
        }
        if (srcCfg.minPlayCount > 0 && t.playbackCount < srcCfg.minPlayCount) {
            return false;
        }
        return true;
    };

    std::vector<int64_t> seeds;
    std::unordered_set<int64_t> seenSeeds;
    std::vector<core::Track> bonusCandidates;
    std::vector<std::vector<core::Track>> buckets;
    std::mt19937 rng(std::random_device{}());

    auto addSeed = [&](int64_t id) {
        if (id > 0 && !excluded.contains(id) && seenSeeds.insert(id).second) {
            seeds.push_back(id);
        }
    };

    if (seedTrackId > 0 && !excluded.contains(seedTrackId)) {
        addSeed(seedTrackId);
    }

    // 1) Populate personal seed pool from refreshed taste snapshot
    if (!taste.seedTrackIds.empty()) {
        std::vector<int64_t> tasteSeeds = taste.seedTrackIds;
        if (tasteSeeds.size() > 3) {
            std::shuffle(tasteSeeds.begin() + 2, tasteSeeds.end(), rng);
        }
        for (size_t i = 0; i < tasteSeeds.size() && seeds.size() < 5; ++i) {
            addSeed(tasteSeeds[i]);
        }
        batch.basis = "likes_history";
    }

    for (size_t i = 0; i < taste.artistNames.size() && batch.tasteArtists.size() < 3; ++i) {
        batch.tasteArtists.push_back(taste.artistNames[i]);
    }
    for (size_t i = 0; i < taste.genres.size() && batch.tasteGenres.size() < 2; ++i) {
        batch.tasteGenres.push_back(taste.genres[i]);
    }

    // 2) Blend latest live likes / history / stats (respecting taste source config)
    if (srcCfg.useStats) {
        const auto stats = sessionStore_.loadStats();
        if (seeds.size() < 5 && !stats.topTracks.empty()) {
            std::vector<core::Track> pool;
            for (const auto& st : stats.topTracks) {
                if (st.track.id > 0) pool.push_back(st.track);
            }
            std::shuffle(pool.begin(), pool.end(), rng);
            for (size_t i = 0; i < pool.size() && seeds.size() < 5; ++i) {
                addSeed(pool[i].id);
            }
            if (batch.basis.empty() && !pool.empty()) batch.basis = "likes_history";
        }
    }

    if (srcCfg.useHistory) {
        auto localHist = sessionStore_.loadLocalHistory();
        if (seeds.size() < 5 && !localHist.empty()) {
            std::shuffle(localHist.begin(), localHist.end(), rng);
            for (size_t i = 0; i < localHist.size() && seeds.size() < 5; ++i) {
                addSeed(localHist[i].id);
            }
            if (batch.basis.empty()) batch.basis = "history";
        }
    }

    std::vector<int64_t> tasteArtistIds = taste.artistIds;
    if (hasAuthToken()) {
        if (srcCfg.useLikes) {
            auto allLikedIds = likedTrackIdsSnapshot();
            if (!allLikedIds.empty()) {
                std::shuffle(allLikedIds.begin(), allLikedIds.end(), rng);
                for (size_t i = 0; i < allLikedIds.size() && seeds.size() < 6; ++i) {
                    addSeed(allLikedIds[i]);
                }
                if (batch.basis.empty()) batch.basis = "likes_history";
            }
        }
        if (tasteArtistIds.size() < 3) {
            auto followedIds = followedArtistIdsSnapshot();
            for (size_t i = 0; i < followedIds.size() && i < 6; ++i) {
                tasteArtistIds.push_back(followedIds[i]);
            }
        }
    }

    // 3) Pull fresh catalog tracks from top taste artists (prioritized, no random noise)
    if (!tasteArtistIds.empty()) {
        std::vector<int64_t> uniqueArtists;
        std::unordered_set<int64_t> seenArt;
        for (int64_t aid : tasteArtistIds) {
            if (aid > 0 && seenArt.insert(aid).second) {
                uniqueArtists.push_back(aid);
            }
        }
        if (uniqueArtists.size() > 3) {
            std::shuffle(uniqueArtists.begin() + 1, uniqueArtists.end(), rng);
        }
        const size_t artistTake = std::min<size_t>(uniqueArtists.size(), 3);
        const int artistLimit = (srcCfg.minPlayCount > 0) ? 30 : 15;
        for (size_t i = 0; i < artistTake; ++i) {
            const auto aResp = apiGet("/users/" + std::to_string(uniqueArtists[i]) + "/tracks?limit=" + std::to_string(artistLimit));
            if (!aResp.ok()) continue;
            try {
                auto aFc = core::parseCollectionJson(nlohmann::json::parse(aResp.body), "track");
                std::shuffle(aFc.tracks.begin(), aFc.tracks.end(), rng);
                std::vector<core::Track> artBucket;
                for (auto& t : aFc.tracks) {
                    if (passesWaveTrack(t)) {
                        artBucket.push_back(std::move(t));
                    }
                }
                if (!artBucket.empty()) {
                    buckets.push_back(std::move(artBucket));
                    if (batch.basis.empty()) batch.basis = "following";
                }
            } catch (...) {
            }
        }
    }

    // 4) Targeted taste genre discovery search when genre preference is known
    if (!batch.tasteGenres.empty()) {
        const size_t gIdx = static_cast<size_t>(rng() % batch.tasteGenres.size());
        const int gLimit = (srcCfg.minPlayCount > 0) ? 35 : 25;
        const int offset = forceRefresh ? static_cast<int>((rng() % 3) * 15) : 0;
        const auto gResp = apiGet(
            "/search/tracks?q=" + HttpClient::urlEncode(batch.tasteGenres[gIdx]) +
            "&limit=" + std::to_string(gLimit) + "&offset=" + std::to_string(offset));
        if (gResp.ok()) {
            try {
                auto gFc = core::parseCollectionJson(nlohmann::json::parse(gResp.body), "track");
                std::shuffle(gFc.tracks.begin(), gFc.tracks.end(), rng);
                std::vector<core::Track> genreBucket;
                for (auto& t : gFc.tracks) {
                    if (passesWaveTrack(t)) {
                        genreBucket.push_back(std::move(t));
                    }
                }
                if (!genreBucket.empty()) {
                    buckets.push_back(std::move(genreBucket));
                }
            } catch (...) {
            }
        }
    }

    // 5) Fallback to personal SoundCloud mixes / stream / charts only when personal taste signals are genuinely sparse
    if (seeds.size() < 2) {
        const auto discover = fetchDiscover(forceRefresh && seeds.empty());
        if (!discover.mixSections.empty()) {
            std::vector<core::Playlist> mixPool;
            for (const auto& sec : discover.mixSections) {
                for (const auto& pl : sec.items) {
                    if (pl.id > 0 || !pl.urn.empty()) {
                        mixPool.push_back(pl);
                    }
                }
            }
            if (!mixPool.empty()) {
                std::shuffle(mixPool.begin(), mixPool.end(), rng);
                if (auto pl = fetchPlaylistDetail(mixPool.front().id, mixPool.front().urn, nullptr, mixPool.front().permalinkUrl)) {
                    auto mixTracks = pl->tracks;
                    std::shuffle(mixTracks.begin(), mixTracks.end(), rng);
                    for (size_t i = 0; i < mixTracks.size() && i < 2; ++i) {
                        addSeed(mixTracks[i].id);
                    }
                    for (auto& mt : mixTracks) {
                        if (passesWaveTrack(mt)) {
                            bonusCandidates.push_back(std::move(mt));
                        }
                    }
                    if (batch.basis.empty()) batch.basis = "mixes";
                }
            }
        }
        if (seeds.empty() && !discover.chartTracks.empty()) {
            auto chartPool = discover.chartTracks;
            std::shuffle(chartPool.begin(), chartPool.end(), rng);
            for (size_t i = 0; i < chartPool.size() && i < 3; ++i) {
                addSeed(chartPool[i].id);
            }
            for (auto& ct : chartPool) {
                if (passesWaveTrack(ct)) {
                    bonusCandidates.push_back(std::move(ct));
                }
            }
            if (batch.basis.empty()) batch.basis = "charts";
        }
    }

    if (hasAuthToken() && seeds.size() < 3) {
        std::string streamErr;
        auto subFeed = fetchStream({}, &streamErr, false);
        if (!subFeed.tracks.empty()) {
            std::shuffle(subFeed.tracks.begin(), subFeed.tracks.end(), rng);
            for (size_t i = 0; i < subFeed.tracks.size() && i < 8; ++i) {
                if (passesWaveTrack(subFeed.tracks[i])) {
                    bonusCandidates.push_back(std::move(subFeed.tracks[i]));
                }
            }
            if (batch.basis.empty()) batch.basis = "following";
        }
    }

    if (batch.basis.empty()) {
        batch.basis = seeds.empty() ? "charts" : "likes_history";
    }

    if (seeds.size() > 6) {
        std::shuffle(seeds.begin() + 2, seeds.end(), rng);
        seeds.resize(6);
    }

    std::unordered_set<std::string> preferredArtistKeys;
    for (const auto& name : batch.tasteArtists) {
        core::Track tmp;
        tmp.artistName = name;
        const std::string k = normalizeArtistKey(tmp);
        if (!k.empty()) preferredArtistKeys.insert(k);
    }
    std::unordered_set<std::string> preferredGenres(batch.tasteGenres.begin(), batch.tasteGenres.end());

    auto prioritizeTasteBucket = [&](std::vector<core::Track>& list) {
        std::stable_sort(list.begin(), list.end(), [&](const core::Track& a, const core::Track& b) {
            auto scoreOf = [&](const core::Track& tr) -> int {
                int s = 0;
                const std::string ak = normalizeArtistKey(tr);
                if (!ak.empty() && preferredArtistKeys.contains(ak)) s += 3;
                if (!tr.genre.empty() && preferredGenres.contains(tr.genre)) s += 2;
                return s;
            };
            return scoreOf(a) > scoreOf(b);
        });
    };

    std::string lastErr;
    for (int64_t sid : seeds) {
        std::string relErr;
        auto rel = fetchRelatedTracks(sid, &relErr);
        if (!rel.empty()) {
            std::vector<core::Track> filteredRel;
            filteredRel.reserve(rel.size());
            for (auto& t : rel) {
                if (passesWaveTrack(t)) {
                    filteredRel.push_back(std::move(t));
                }
            }
            if (!filteredRel.empty()) {
                std::shuffle(filteredRel.begin(), filteredRel.end(), rng);
                prioritizeTasteBucket(filteredRel);
                buckets.push_back(std::move(filteredRel));
            }
        } else if (!relErr.empty()) {
            lastErr = std::move(relErr);
        }
    }
    if (!bonusCandidates.empty()) {
        std::shuffle(bonusCandidates.begin(), bonusCandidates.end(), rng);
        prioritizeTasteBucket(bonusCandidates);
        buckets.push_back(std::move(bonusCandidates));
    }

    // Round-robin interleave across taste buckets with strict per-artist limit (max 2 tracks/artist)
    std::unordered_set<int64_t> pickedIds = excluded;
    constexpr size_t kBatchTarget = 25;
    interleaveDiverseTracks(buckets, pickedIds, kBatchTarget, batch.tracks, 2);

    if (batch.tracks.size() < 8 && srcCfg.minPlayCount > 0) {
        const auto discoverFallback = fetchDiscover(false);
        std::vector<core::Track> extraPool = discoverFallback.chartTracks;
        std::shuffle(extraPool.begin(), extraPool.end(), rng);
        std::vector<core::Track> filteredExtra;
        for (auto& t : extraPool) {
            if (passesWaveTrack(t)) {
                filteredExtra.push_back(std::move(t));
            }
        }
        if (!filteredExtra.empty()) {
            std::vector<std::vector<core::Track>> extraBuckets{std::move(filteredExtra)};
            interleaveDiverseTracks(extraBuckets, pickedIds, kBatchTarget, batch.tracks, 2);
        }
    }

    if (batch.tracks.empty() && !lastErr.empty()) {
        batch.error = lastErr;
        if (outError) *outError = lastErr;
    } else if (batch.tracks.empty() && srcCfg.minPlayCount > 0) {
        batch.error = "No tracks match the minimum plays filter";
        if (outError) *outError = batch.error;
    } else {
        applyLikedFlags(batch.tracks);
        cacheTracks(batch.tracks);
    }
    return batch;
}

TrackMixBuildResult SoundCloudClient::buildTrackStyleMix(
    const std::vector<int64_t>& seedTrackIds,
    std::string_view query,
    size_t targetCount,
    const std::vector<int64_t>& excludeTrackIds,
    bool shuffleOrder) {
    TrackMixBuildResult result;
    const size_t clampedTarget = std::clamp<size_t>(targetCount, 8, 50);
    std::string cleanQuery(query);
    while (!cleanQuery.empty() && std::isspace(static_cast<unsigned char>(cleanQuery.front()))) {
        cleanQuery.erase(cleanQuery.begin());
    }
    while (!cleanQuery.empty() && std::isspace(static_cast<unsigned char>(cleanQuery.back()))) {
        cleanQuery.pop_back();
    }
    result.resolvedQuery = cleanQuery;

    std::unordered_set<int64_t> seenSeeds;
    auto pushSeedTrack = [&](const core::Track& tr) {
        if (tr.id > 0 && tr.isPlayable() && seenSeeds.insert(tr.id).second) {
            result.seeds.push_back(tr);
        }
    };

    for (int64_t sid : seedTrackIds) {
        if (sid <= 0 || result.seeds.size() >= 12) continue;
        if (auto cached = getCachedTrack(sid)) {
            pushSeedTrack(*cached);
        } else if (auto detail = fetchTrackDetail(sid)) {
            pushSeedTrack(*detail);
        }
    }

    std::vector<core::Track> searchBucket;
    if (!cleanQuery.empty()) {
        std::string searchErr;
        const auto fc = search(cleanQuery, "tracks", "", &searchErr);
        for (const auto& t : fc.tracks) {
            if (t.id > 0 && t.isPlayable()) {
                searchBucket.push_back(t);
            }
        }
        if (searchBucket.empty() && !searchErr.empty()) {
            result.error = searchErr;
        }
        if (result.seeds.empty()) {
            std::vector<core::Track> pool = searchBucket;
            const auto localHist = sessionStore_.loadLocalHistory();
            std::string lowerQ = cleanQuery;
            for (char& ch : lowerQ) ch = static_cast<char>(std::tolower(static_cast<unsigned char>(ch)));
            for (const auto& ht : localHist) {
                std::string hay = ht.title + " " + ht.artistName;
                for (char& ch : hay) ch = static_cast<char>(std::tolower(static_cast<unsigned char>(ch)));
                if (ht.id > 0 && ht.isPlayable() && hay.find(lowerQ) != std::string::npos) {
                    pool.push_back(ht);
                }
            }
            if (!pool.empty()) {
                size_t topLimit = std::min<size_t>(pool.size(), 6);
                auto bestIt = std::max_element(pool.begin(), pool.begin() + static_cast<std::ptrdiff_t>(topLimit),
                    [](const core::Track& a, const core::Track& b) {
                        return a.playbackCount < b.playbackCount;
                    });
                pushSeedTrack(*bestIt);
            }
        }
    }

    if (result.seeds.empty() && searchBucket.empty()) {
        if (result.error.empty()) {
            result.error = "No matching seed track found";
        }
        return result;
    }

    std::unordered_set<int64_t> pickedIds;
    {
        const auto disliked = dislikedTrackIdsSnapshot();
        for (int64_t did : disliked) {
            pickedIds.insert(did);
        }
    }
    for (int64_t eid : excludeTrackIds) {
        if (eid > 0 && !seenSeeds.contains(eid)) {
            pickedIds.insert(eid);
        }
    }

    for (const auto& s : result.seeds) {
        if (pickedIds.insert(s.id).second) {
            result.tracks.push_back(s);
        }
    }

    std::mt19937 rng(std::random_device{}());
    std::vector<std::vector<core::Track>> buckets;
    std::string relErr;
    for (const auto& s : result.seeds) {
        auto rel = fetchRelatedTracks(s.id, &relErr);
        if (!rel.empty()) {
            if (shuffleOrder) {
                std::shuffle(rel.begin(), rel.end(), rng);
            }
            buckets.push_back(std::move(rel));
        }
    }

    // Second-hop similarity expansion for 1-seed mixes, thin pools, or Rebuild requests
    size_t totalRelated = 0;
    for (const auto& b : buckets) totalRelated += b.size();
    if (!buckets.empty() && (totalRelated < clampedTarget || shuffleOrder || result.seeds.size() == 1)) {
        std::vector<int64_t> hopCandidates;
        for (const auto& b : buckets) {
            for (const auto& ct : b) {
                if (ct.id > 0 && !seenSeeds.contains(ct.id)) {
                    hopCandidates.push_back(ct.id);
                    if (hopCandidates.size() >= 8) break;
                }
            }
            if (hopCandidates.size() >= 8) break;
        }
        if (shuffleOrder && hopCandidates.size() > 2) {
            std::shuffle(hopCandidates.begin(), hopCandidates.end(), rng);
        }
        const size_t hopLimit = std::min<size_t>(hopCandidates.size(), 4);
        for (size_t i = 0; i < hopLimit; ++i) {
            auto hop2 = fetchRelatedTracks(hopCandidates[i]);
            if (!hop2.empty()) {
                if (shuffleOrder) {
                    std::shuffle(hop2.begin(), hop2.end(), rng);
                }
                buckets.push_back(std::move(hop2));
            }
        }
    }

    if (!searchBucket.empty() && (totalRelated < clampedTarget || shuffleOrder)) {
        if (shuffleOrder) {
            std::shuffle(searchBucket.begin(), searchBucket.end(), rng);
        }
        buckets.push_back(std::move(searchBucket));
    }

    if (buckets.empty() && result.tracks.empty()) {
        result.error = relErr.empty() ? "No similar tracks found" : relErr;
        return result;
    }

    interleaveDiverseTracks(buckets, pickedIds, clampedTarget, result.tracks, 2);
    applyLikedFlags(result.seeds);
    applyLikedFlags(result.tracks);
    cacheTracks(result.seeds);
    cacheTracks(result.tracks);
    return result;
}

bool SoundCloudClient::setTrackLike(int64_t meUserId, int64_t trackId, bool like, std::string* outError) {
    if (!hasAuthToken() || meUserId <= 0) {
        if (outError) *outError = "Sign in required";
        return false;
    }
    if (!ensureClientId(false)) {
        if (outError) *outError = "Missing client_id";
        return false;
    }
    const std::string url = appendClientId(
        "/users/" + std::to_string(meUserId) + "/track_likes/" + std::to_string(trackId));
    auto headers = buildApiHeaders(true);
    headers["Content-Type"] = "application/json";
    const auto resp = http_.request(like ? "PUT" : "DELETE", url, headers, like ? "{}" : "");
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return false;
    }
    {
        std::scoped_lock lock(likesMutex_);
        if (like) {
            likedTrackIds_.insert(trackId);
        } else {
            likedTrackIds_.erase(trackId);
        }
    }
    return true;
}

ResolvedStream SoundCloudClient::resolveStream(
    const core::Track& track,
    const std::atomic<bool>* cancelFlag,
    bool allowLocalOffline) {
    ResolvedStream res;
    if (track.transcodings.size() == 1 &&
        track.transcodings[0].protocol == "file" &&
        !track.transcodings[0].url.empty()) {
        res.url = track.transcodings[0].url;
        res.protocol = "file";
        res.mimeType = track.transcodings[0].mimeType;
        res.isSnipped = false;
        return res;
    }
    if (allowLocalOffline && track.id > 0) {
        if (auto offline = sessionStore_.findOfflineTrack(track.id)) {
            res.url = offline->localPath;
            res.protocol = "file";
            res.mimeType = (offline->format == "m4a") ? "audio/mp4" : "audio/mpeg";
            res.isSnipped = false;
            return res;
        }
    }
    if (track.policy == "BLOCK" || track.transcodings.empty()) {
        res.error = "Track is unavailable for playback";
        return res;
    }

    auto pickScore = [](const core::Transcoding& tc) -> int {
        const bool isMp3 = tc.mimeType.find("audio/mpeg") != std::string::npos &&
                           tc.mimeType.find("mpegurl") == std::string::npos;
        const bool isMp4 = tc.mimeType.find("audio/mp4") != std::string::npos;
        const bool isProgressive = tc.protocol == "progressive";
        const bool isHls = tc.protocol == "hls";

        int score = 0;
        if (isProgressive && isMp3) score = 100;
        else if (isHls && isMp3) score = 90;
        else if (isHls && isMp4) score = 80;
        else if (isProgressive) score = 60;
        else score = 10;

        // Avoid encrypted/unsupported abr_sq if direct mp3/aac is available
        if (tc.preset == "abr_sq") score -= 50;
        if (tc.snipped) score -= 5;
        return score;
    };

    std::vector<std::pair<int, const core::Transcoding*>> candidates;
    candidates.reserve(track.transcodings.size());
    for (const auto& tc : track.transcodings) {
        const int s = pickScore(tc);
        if (s >= 20 && !tc.url.empty()) {
            candidates.emplace_back(s, &tc);
        }
    }
    if (candidates.empty()) {
        res.error = "No compatible MP3 or AAC stream available for this track";
        return res;
    }
    std::stable_sort(candidates.begin(), candidates.end(), [](const auto& a, const auto& b) {
        return a.first > b.first;
    });

    std::string lastErr;
    for (const auto& [score, tc] : candidates) {
        if (cancelFlag && cancelFlag->load(std::memory_order_relaxed)) {
            res.error = "Cancelled";
            return res;
        }
        std::string reqUrl = tc->url;
        if (!track.trackAuthorization.empty()) {
            reqUrl += (reqUrl.find('?') == std::string::npos) ? "?" : "&";
            reqUrl += "track_authorization=" + HttpClient::urlEncode(track.trackAuthorization);
        }

        const auto resp = apiGet(reqUrl, true, cancelFlag);
        if (!resp.ok()) {
            lastErr = resp.error.empty() ? ("Stream resolve HTTP " + std::to_string(resp.statusCode)) : resp.error;
            continue;
        }
        try {
            const auto j = nlohmann::json::parse(resp.body);
            const std::string resolvedUrl = j.value("url", "");
            if (!resolvedUrl.empty()) {
                res.url = resolvedUrl;
                res.protocol = tc->protocol;
                res.mimeType = tc->mimeType;
                res.isSnipped = tc->snipped;
                res.error.clear();
                return res;
            }
            lastErr = "Resolved stream URL is empty";
        } catch (const std::exception& e) {
            lastErr = e.what();
        }
    }
    res.error = lastErr.empty() ? "No compatible stream URL resolved" : lastErr;
    return res;
}

core::WaveformData SoundCloudClient::fetchWaveform(std::string_view waveformUrl, const std::atomic<bool>* cancelFlag) {
    if (waveformUrl.empty()) {
        return {};
    }
    const std::string cacheKey = "wave:" + std::string(waveformUrl);
    if (const auto cached = cache_.getText(cacheKey, std::chrono::hours(24 * 7))) {
        try {
            return core::parseWaveformJson(nlohmann::json::parse(*cached), 120);
        } catch (...) {
        }
    }
    const auto resp = http_.get(waveformUrl, {{"Accept", "application/json"}}, cancelFlag);
    if (!resp.ok()) {
        return {};
    }
    try {
        const auto j = nlohmann::json::parse(resp.body);
        cache_.putText(cacheKey, resp.body);
        return core::parseWaveformJson(j, 120);
    } catch (...) {
        return {};
    }
}

void SoundCloudClient::recordMixPlay(const core::Playlist& mix) {
    if (mix.urn.rfind("local:custom_mix:", 0) == 0 ||
        mix.trackingFeatureName == "personalized-tracks" ||
        mix.title.rfind("Related tracks:", 0) == 0) {
        return;
    }
    cachePlaylist(mix);
    sessionStore_.recordLocalMix(mix);
    sessionStore_.recordStatMixPlay(mix);
    cache_.invalidate("discover:auth");
    cache_.invalidate("discover:anon");
}

void SoundCloudClient::recordPlay(const core::Track& track, std::string_view contextUrn) {
    sessionStore_.recordLocalPlay(track);
    sessionStore_.recordStatPlay(track);
    if (!contextUrn.empty()) {
        if (auto cachedPl = getCachedPlaylist(0, contextUrn)) {
            if (cachedPl->trackingFeatureName != "personalized-tracks" &&
                cachedPl->title.rfind("Related tracks:", 0) != 0) {
                sessionStore_.recordLocalMix(*cachedPl);
            }
        }
        cache_.invalidate("discover:auth");
        cache_.invalidate("discover:anon");
    }
    if (track.id <= 0 || !hasAuthToken() || !ensureClientId(false)) {
        return;
    }
    const std::string url = appendClientId("/me/play-history");
    nlohmann::json body{
        {"track_urn", "soundcloud:tracks:" + std::to_string(track.id)},
    };
    if (!contextUrn.empty() && contextUrn.rfind("soundcloud:", 0) == 0) {
        body["context_urn"] = contextUrn;
    }
    auto headers = buildApiHeaders(true);
    headers["Content-Type"] = "application/json";
    (void)http_.request("POST", url, headers, core::safeJsonDump(body));
}

void SoundCloudClient::clearLocalHistory() {
    sessionStore_.clearLocalHistory();
}

void SoundCloudClient::clearPlayHistory() {
    sessionStore_.clearLocalHistory();
    cache_.invalidate("discover:auth");
    cache_.invalidate("discover:anon");
    if (hasAuthToken() && ensureClientId(false)) {
        const std::string url = appendClientId("/me/play-history");
        auto headers = buildApiHeaders(true);
        (void)http_.request("DELETE", url, headers, {});
    }
}

std::vector<int64_t> SoundCloudClient::likedTrackIdsSnapshot() const {
    std::scoped_lock lock(likesMutex_);
    return {likedTrackIds_.begin(), likedTrackIds_.end()};
}

std::vector<int64_t> SoundCloudClient::repostedTrackIdsSnapshot() const {
    std::scoped_lock lock(likesMutex_);
    return {repostedTrackIds_.begin(), repostedTrackIds_.end()};
}

std::vector<int64_t> SoundCloudClient::followedArtistIdsSnapshot() const {
    std::scoped_lock lock(likesMutex_);
    return {followedArtistIds_.begin(), followedArtistIds_.end()};
}

void SoundCloudClient::markTrackLikedLocal(int64_t trackId, bool like) {
    {
        std::scoped_lock lock(likesMutex_);
        if (like) likedTrackIds_.insert(trackId);
        else likedTrackIds_.erase(trackId);
        likedIdsLoaded_.store(true);
    }
    std::scoped_lock lock(trackCacheMutex_);
    if (auto it = trackCache_.find(trackId); it != trackCache_.end()) {
        it->second.liked = like;
    }
}

void SoundCloudClient::markArtistFollowedLocal(int64_t userId, bool followed) {
    std::scoped_lock lock(likesMutex_);
    if (followed) followedArtistIds_.insert(userId);
    else followedArtistIds_.erase(userId);
    followedIdsLoaded_.store(true);
}

void SoundCloudClient::markTrackRepostedLocal(int64_t trackId, bool reposted) {
    {
        std::scoped_lock lock(likesMutex_);
        if (reposted) repostedTrackIds_.insert(trackId);
        else repostedTrackIds_.erase(trackId);
        repostedIdsLoaded_.store(true);
    }
    std::scoped_lock lock(trackCacheMutex_);
    if (auto it = trackCache_.find(trackId); it != trackCache_.end()) {
        it->second.reposted = reposted;
    }
}

void SoundCloudClient::markTrackOfflineLocal(int64_t trackId, bool offline) {
    {
        std::scoped_lock lock(likesMutex_);
        if (offline) offlineTrackIds_.insert(trackId);
        else offlineTrackIds_.erase(trackId);
    }
    std::scoped_lock lock(trackCacheMutex_);
    if (auto it = trackCache_.find(trackId); it != trackCache_.end()) {
        it->second.offlineCached = offline;
    }
}

bool SoundCloudClient::isTrackLikedLocal(int64_t trackId) const {
    std::scoped_lock lock(likesMutex_);
    return likedTrackIds_.contains(trackId);
}

bool SoundCloudClient::isArtistFollowedLocal(int64_t userId) const {
    std::scoped_lock lock(likesMutex_);
    return followedArtistIds_.contains(userId);
}

bool SoundCloudClient::isTrackRepostedLocal(int64_t trackId) const {
    std::scoped_lock lock(likesMutex_);
    return repostedTrackIds_.contains(trackId);
}

bool SoundCloudClient::isTrackOfflineLocal(int64_t trackId) const {
    std::scoped_lock lock(likesMutex_);
    return offlineTrackIds_.contains(trackId);
}

std::string SoundCloudClient::buildApiWriteUrl(std::string_view path) {
    (void)ensureClientId(false);
    std::string ver;
    {
        std::scoped_lock lock(authMutex_);
        ver = appVersion_;
    }
    if (ver.empty()) {
        const auto page = http_.get("https://soundcloud.com/discover");
        if (page.ok()) {
            ver = extractAppVersion(page.body);
            if (!ver.empty()) {
                std::scoped_lock lock(authMutex_);
                appVersion_ = ver;
            }
        }
    }
    std::string url = appendClientId(path);
    if (!ver.empty()) {
        url += "&app_version=" + HttpClient::urlEncode(ver);
    }
    url += "&app_locale=en";
    return url;
}

std::string SoundCloudClient::buildActionUrl(std::string_view endpointPath) {
    return buildApiWriteUrl(endpointPath);
}

std::string SoundCloudClient::buildLikeUrl(int64_t meUserId, int64_t trackId) {
    return buildActionUrl("/users/" + std::to_string(meUserId) + "/track_likes/" + std::to_string(trackId));
}

std::string SoundCloudClient::buildFollowUrl(int64_t targetUserId) {
    return buildActionUrl("/me/followings/" + std::to_string(targetUserId));
}

std::string SoundCloudClient::buildRepostUrl(int64_t trackId) {
    return buildActionUrl("/me/track_reposts/" + std::to_string(trackId));
}

std::string SoundCloudClient::buildCreatePlaylistUrl() {
    return buildActionUrl("/playlists");
}

std::string SoundCloudClient::buildPlaylistUrl(int64_t playlistId) {
    return buildActionUrl("/playlists/" + std::to_string(playlistId));
}

std::string SoundCloudClient::buildPlaylistUpdateUrl(int64_t playlistId) {
    return buildActionUrl("/playlists/" + std::to_string(playlistId));
}

std::string SoundCloudClient::buildPostCommentUrl(int64_t trackId) {
    return buildActionUrl("/tracks/" + std::to_string(trackId) + "/comments");
}

std::string SoundCloudClient::buildDeleteCommentUrl(int64_t commentId) {
    return buildActionUrl("/comments/" + std::to_string(commentId));
}

void SoundCloudClient::invalidatePlaylistCache(int64_t playlistId, std::string_view urn) {
    std::scoped_lock lock(trackCacheMutex_);
    if (playlistId > 0) {
        playlistCache_.erase("i:" + std::to_string(playlistId));
    }
    if (!urn.empty()) {
        playlistCache_.erase("u:" + std::string(urn));
    }
}

bool SoundCloudClient::httpApiWrite(
    std::string_view method,
    std::string_view url,
    std::string_view jsonBody,
    std::string* outResponseBody,
    std::string* outError) {
    if (!hasAuthToken()) {
        if (outError) *outError = "Sign in required";
        return false;
    }
    if (!ensureClientId(false)) {
        if (outError) *outError = "Missing client_id";
        return false;
    }
    auto headers = buildApiHeaders(true);
    if (!jsonBody.empty()) {
        headers["Content-Type"] = "application/json";
    }
    const auto resp = http_.request(method, url, headers, jsonBody);
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return false;
    }
    if (outResponseBody) {
        *outResponseBody = resp.body;
    }
    return true;
}

void SoundCloudClient::refreshOfflineIds() {
    const auto list = sessionStore_.loadOfflineTracks();
    std::unordered_set<int64_t> ids;
    for (const auto& item : list) {
        if (item.track.id > 0) ids.insert(item.track.id);
    }
    {
        std::scoped_lock lock(likesMutex_);
        offlineTrackIds_ = std::move(ids);
    }
    std::scoped_lock cLock(trackCacheMutex_);
    for (auto& [id, tr] : trackCache_) {
        tr.offlineCached = isTrackOfflineLocal(id);
    }
}

void SoundCloudClient::refreshFollowedIds() {
    refreshFollowedArtistIds();
}

void SoundCloudClient::refreshRepostedIds() {
    refreshRepostedTrackIds();
}

UrlResolveResult SoundCloudClient::resolveUrl(std::string_view inputUrl) {
    UrlResolveResult result;
    std::string normalized(inputUrl);
    while (!normalized.empty() && std::isspace(static_cast<unsigned char>(normalized.front()))) normalized.erase(normalized.begin());
    while (!normalized.empty() && std::isspace(static_cast<unsigned char>(normalized.back()))) normalized.pop_back();
    if (normalized.empty()) {
        result.error = "Empty SoundCloud URL";
        return result;
    }
    if (normalized.rfind("http://", 0) != 0 && normalized.rfind("https://", 0) != 0) {
        normalized = "https://" + normalized;
    }
    const auto resp = apiGet("/resolve?url=" + HttpClient::urlEncode(normalized));
    if (!resp.ok()) {
        result.error = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return result;
    }
    try {
        const auto j = nlohmann::json::parse(resp.body);
        const std::string kind = j.value("kind", "");
        if (kind == "track") {
            core::Track t = core::parseTrackJson(j);
            if (t.id <= 0) {
                result.error = "Invalid track data";
                return result;
            }
            std::vector<core::Track> single{t};
            applyLikedFlags(single);
            result.kind = "track";
            result.track = single.front();
        } else if (kind == "playlist" || kind == "system-playlist") {
            core::Playlist pl = core::parsePlaylistJson(j);
            if (!pl.stubTrackIds.empty()) {
                auto hydrated = fetchPlaylistDetail(pl.id, pl.urn);
                if (hydrated) pl = std::move(*hydrated);
            } else {
                applyLikedFlags(pl);
            }
            result.kind = "playlist";
            result.playlist = std::move(pl);
        } else if (kind == "user") {
            const int64_t uid = j.value("id", int64_t{0});
            if (uid <= 0) {
                result.error = "Invalid user";
                return result;
            }
            result.kind = "user";
            result.userDetail = fetchUserDetail(uid);
        } else {
            result.error = "Unsupported SoundCloud link type: " + kind;
        }
    } catch (const std::exception& e) {
        result.error = e.what();
    }
    return result;
}

std::vector<int64_t> SoundCloudClient::fetchPlaylistTrackIds(int64_t playlistId, std::string* outError) {
    std::vector<int64_t> ids;
    const auto resp = apiGet("/playlists/" + std::to_string(playlistId));
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return ids;
    }
    try {
        const auto j = nlohmann::json::parse(resp.body);
        if (j.is_object() && j.contains("tracks") && j["tracks"].is_array()) {
            for (const auto& item : j["tracks"]) {
                if (item.is_object()) {
                    const int64_t id = item.value("id", int64_t{0});
                    if (id > 0) ids.push_back(id);
                } else if (item.is_number_integer()) {
                    const int64_t id = item.get<int64_t>();
                    if (id > 0) ids.push_back(id);
                }
            }
        }
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
    }
    return ids;
}

bool SoundCloudClient::downloadTrackToFile(
    const core::Track& track,
    const std::filesystem::path& targetPathNoExt,
    std::filesystem::path& outSavedPath,
    std::string& outFormat,
    std::string& outError) {
    core::Track full = track;
    if (full.transcodings.empty()) {
        if (auto fetched = fetchTrackDetail(full.id)) {
            full = std::move(*fetched);
        }
    }
    const auto stream = resolveStream(full, nullptr, false);
    if (!stream.error.empty() || stream.url.empty()) {
        outError = stream.error.empty() ? "Stream unavailable" : stream.error;
        return false;
    }

    std::error_code ec;
    std::filesystem::create_directories(targetPathNoExt.parent_path(), ec);

    auto writeTmpAndRename = [&outError](const std::filesystem::path& tmp, const std::filesystem::path& finalPath) {
        std::error_code rec;
        std::filesystem::remove(finalPath, rec);
        std::filesystem::rename(tmp, finalPath, rec);
        if (rec) {
            outError = "Failed to save output file";
            return false;
        }
        return true;
    };

    if (stream.protocol == "progressive") {
        outFormat = "mp3";
        outSavedPath = std::filesystem::path(targetPathNoExt.wstring() + L".mp3");
        const std::filesystem::path tmpPath(outSavedPath.wstring() + L".tmp");
        std::ofstream ofs(tmpPath, std::ios::binary | std::ios::trunc);
        if (!ofs.is_open()) {
            outError = "Cannot create destination file";
            return false;
        }
        std::string dlErr;
        const int status = http_.streamBinary(
            stream.url,
            {},
            [&ofs](const uint8_t* ptr, size_t len, int64_t /*total*/) {
                ofs.write(reinterpret_cast<const char*>(ptr), static_cast<std::streamsize>(len));
                return ofs.good();
            },
            nullptr,
            &dlErr);
        ofs.close();
        if (status < 200 || status >= 300) {
            std::filesystem::remove(tmpPath, ec);
            outError = dlErr.empty() ? ("HTTP " + std::to_string(status)) : dlErr;
            return false;
        }
        return writeTmpAndRename(tmpPath, outSavedPath);
    }

    // HLS download (MP4 AAC -> .m4a or MP3 -> .mp3)
    const auto m3u8Resp = http_.get(stream.url);
    if (!m3u8Resp.ok()) {
        outError = m3u8Resp.error.empty() ? "Failed to download playlist" : m3u8Resp.error;
        return false;
    }
    auto pl = parseM3u8(m3u8Resp.body, stream.url);
    if (pl.isMasterPlaylist && !pl.variantUrl.empty()) {
        const auto varResp = http_.get(pl.variantUrl);
        if (varResp.ok()) pl = parseM3u8(varResp.body, pl.variantUrl);
    }
    if (pl.segments.empty()) {
        outError = "Empty HLS stream";
        return false;
    }
    const bool isMp4 = !pl.initMapUrl.empty() || stream.mimeType.find("mp4") != std::string::npos;
    outFormat = isMp4 ? "m4a" : "mp3";
    const std::wstring ext = isMp4 ? L".m4a" : L".mp3";
    outSavedPath = std::filesystem::path(targetPathNoExt.wstring() + ext);
    const std::filesystem::path tmpPath(outSavedPath.wstring() + L".tmp");

    std::ofstream ofs(tmpPath, std::ios::binary | std::ios::trunc);
    if (!ofs.is_open()) {
        outError = "Cannot create destination file";
        return false;
    }
    if (!pl.initMapUrl.empty()) {
        const auto initResp = http_.getBinary(pl.initMapUrl);
        if (!initResp.ok() || initResp.data.empty()) {
            ofs.close();
            std::filesystem::remove(tmpPath, ec);
            outError = "Failed to download HLS init map";
            return false;
        }
        ofs.write(reinterpret_cast<const char*>(initResp.data.data()), static_cast<std::streamsize>(initResp.data.size()));
    }
    for (const auto& seg : pl.segments) {
        const auto segResp = http_.getBinary(seg.url);
        if (!segResp.ok() || segResp.data.empty()) {
            ofs.close();
            std::filesystem::remove(tmpPath, ec);
            outError = "Failed to download HLS segment";
            return false;
        }
        ofs.write(reinterpret_cast<const char*>(segResp.data.data()), static_cast<std::streamsize>(segResp.data.size()));
    }
    if (!ofs.good()) {
        ofs.close();
        std::filesystem::remove(tmpPath, ec);
        outError = "Disk write failed";
        return false;
    }
    ofs.close();
    return writeTmpAndRename(tmpPath, outSavedPath);
}

bool SoundCloudClient::sendJsonRequest(
    const std::string& method,
    const std::string& url,
    const std::string& body,
    std::string* outBody,
    std::string* outError) {
    if (!hasAuthToken()) {
        if (outError) *outError = "Sign in required";
        return false;
    }
    auto headers = buildApiHeaders(true);
    if (!body.empty()) {
        const size_t firstNonWs = body.find_first_not_of(" \t\r\n");
        const bool isJson = firstNonWs != std::string::npos && (body[firstNonWs] == '{' || body[firstNonWs] == '[');
        headers["Content-Type"] = isJson ? "application/json" : "application/x-www-form-urlencoded; charset=UTF-8";
    }
    const auto resp = http_.request(method, url, headers, body);
    if (outBody) {
        *outBody = resp.body;
    }
    if (!resp.ok()) {
        if (outError) *outError = resp.error.empty() ? ("HTTP " + std::to_string(resp.statusCode)) : resp.error;
        return false;
    }
    return true;
}

bool SoundCloudClient::setArtistFollowed(int64_t artistId, bool follow, std::string* outError) {
    if (artistId <= 0) return false;
    const std::string url = buildFollowUrl(artistId);
    if (!sendJsonRequest(follow ? "PUT" : "DELETE", url, follow ? "{}" : "", nullptr, outError)) {
        return false;
    }
    markArtistFollowedLocal(artistId, follow);
    return true;
}

bool SoundCloudClient::setTrackReposted(int64_t trackId, bool repost, std::string* outError) {
    if (trackId <= 0) return false;
    const std::string url = buildRepostUrl(trackId);
    if (!sendJsonRequest(repost ? "PUT" : "DELETE", url, repost ? "{}" : "", nullptr, outError)) {
        return false;
    }
    markTrackRepostedLocal(trackId, repost);
    return true;
}

std::optional<core::Comment> SoundCloudClient::postTrackComment(
    int64_t trackId,
    std::string_view body,
    int64_t timestampMs,
    std::string* outError) {
    std::string formBody = "body=" + HttpClient::urlEncode(body);
    if (timestampMs >= 0) {
        formBody += "&timestamp=" + std::to_string(timestampMs);
    }
    std::string respBody;
    if (!sendJsonRequest("POST", buildPostCommentUrl(trackId), formBody, &respBody, outError)) {
        return std::nullopt;
    }
    try {
        return core::parseCommentJson(nlohmann::json::parse(respBody));
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return std::nullopt;
    }
}

bool SoundCloudClient::deleteTrackComment(int64_t commentId, std::string* outError) {
    if (commentId <= 0) return false;
    return sendJsonRequest("DELETE", buildDeleteCommentUrl(commentId), "", nullptr, outError);
}

std::optional<core::Playlist> SoundCloudClient::createPlaylist(
    std::string_view title,
    bool isPublic,
    const std::vector<int64_t>& trackIds,
    std::string* outError) {
    nlohmann::json payload{
        {"playlist", {
            {"title", std::string(title)},
            {"sharing", isPublic ? "public" : "private"},
            {"tracks", trackIds},
        }},
    };
    std::string respBody;
    if (!sendJsonRequest("POST", buildCreatePlaylistUrl(), core::safeJsonDump(payload), &respBody, outError)) {
        return std::nullopt;
    }
    try {
        auto pl = core::parsePlaylistJson(nlohmann::json::parse(respBody));
        applyLikedFlags(pl);
        cachePlaylist(pl);
        return pl;
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return std::nullopt;
    }
}

std::optional<core::Playlist> SoundCloudClient::updatePlaylistTracks(
    int64_t playlistId,
    const std::vector<int64_t>& trackIds,
    std::string* outError) {
    nlohmann::json payload{{"playlist", {{"tracks", trackIds}}}};
    std::string respBody;
    if (!sendJsonRequest("PUT", buildPlaylistUrl(playlistId), core::safeJsonDump(payload), &respBody, outError)) {
        return std::nullopt;
    }
    invalidatePlaylistCache(playlistId);
    try {
        auto pl = core::parsePlaylistJson(nlohmann::json::parse(respBody));
        applyLikedFlags(pl);
        cachePlaylist(pl);
        return pl;
    } catch (const std::exception& e) {
        if (outError) *outError = e.what();
        return std::nullopt;
    }
}

bool SoundCloudClient::deletePlaylist(int64_t playlistId, std::string* outError) {
    if (playlistId <= 0) return false;
    if (!sendJsonRequest("DELETE", buildPlaylistUrl(playlistId), "", nullptr, outError)) {
        return false;
    }
    invalidatePlaylistCache(playlistId);
    return true;
}

std::optional<std::unordered_set<int64_t>> SoundCloudClient::fetchPaginatedIds(std::string_view initialEndpoint) {
    if (!hasAuthToken()) {
        return std::nullopt;
    }
    std::unordered_set<int64_t> ids;
    std::string endpoint(initialEndpoint);
    bool anyOk = false;

    for (int page = 0; page < 6 && !endpoint.empty(); ++page) {
        const auto resp = apiGet(endpoint);
        if (!resp.ok()) {
            break;
        }
        anyOk = true;
        try {
            const auto j = nlohmann::json::parse(resp.body);
            if (j.is_object() && j.contains("collection") && j["collection"].is_array()) {
                for (const auto& v : j["collection"]) {
                    if (v.is_number_integer()) {
                        ids.insert(v.get<int64_t>());
                    }
                }
            }
            if (j.is_object() && j.contains("next_href") && j["next_href"].is_string()) {
                endpoint = j["next_href"].get<std::string>();
            } else {
                endpoint.clear();
            }
        } catch (...) {
            break;
        }
    }

    if (!anyOk) {
        return std::nullopt;
    }
    return ids;
}

void SoundCloudClient::refreshLikedIds() {
    auto idsOpt = fetchPaginatedIds("/me/track_likes/ids?limit=5000");
    if (!idsOpt) {
        return;
    }
    auto ids = std::move(*idsOpt);

    // Sync cached tracks without nesting mutexes
    {
        std::scoped_lock cLock(trackCacheMutex_);
        for (auto& [id, tr] : trackCache_) {
            tr.liked = ids.contains(id);
        }
    }
    {
        std::scoped_lock lock(likesMutex_);
        likedTrackIds_ = std::move(ids);
        likedIdsLoaded_.store(true);
    }
}

void SoundCloudClient::refreshFollowedArtistIds() {
    auto idsOpt = fetchPaginatedIds("/me/followings/ids?limit=5000");
    if (!idsOpt) {
        return;
    }
    std::scoped_lock lock(likesMutex_);
    followedArtistIds_ = std::move(*idsOpt);
    followedIdsLoaded_.store(true);
}

void SoundCloudClient::refreshRepostedTrackIds() {
    auto idsOpt = fetchPaginatedIds("/me/track_reposts/ids?limit=5000");
    if (!idsOpt) {
        return;
    }
    auto ids = std::move(*idsOpt);
    {
        std::scoped_lock cLock(trackCacheMutex_);
        for (auto& [id, tr] : trackCache_) {
            tr.reposted = ids.contains(id);
        }
    }
    {
        std::scoped_lock lock(likesMutex_);
        repostedTrackIds_ = std::move(ids);
        repostedIdsLoaded_.store(true);
    }
}

bool SoundCloudClient::isTrackDisliked(int64_t trackId) const {
    const auto ids = sessionStore_.loadDislikedTrackIds();
    return std::find(ids.begin(), ids.end(), trackId) != ids.end();
}

void SoundCloudClient::setTrackDisliked(int64_t trackId, bool disliked, const std::optional<core::Track>& track) {
    std::optional<core::Track> meta = track;
    if (disliked && (!meta || meta->title.empty())) {
        if (auto cached = getCachedTrack(trackId)) {
            meta = std::move(cached);
        }
    }
    sessionStore_.setTrackDisliked(trackId, disliked, meta);
}

void SoundCloudClient::clearDislikedTracks() {
    sessionStore_.clearDislikedTrackIds();
}

size_t SoundCloudClient::dislikedTracksCount() const {
    return sessionStore_.loadDislikedTrackIds().size();
}

std::vector<int64_t> SoundCloudClient::dislikedTrackIdsSnapshot() const {
    return sessionStore_.loadDislikedTrackIds();
}

std::vector<core::Track> SoundCloudClient::dislikedTracksSnapshot() {
    auto tracks = sessionStore_.loadDislikedTracks();
    std::vector<int64_t> missingIds;
    std::vector<core::Track> newlyResolved;

    for (auto& tr : tracks) {
        if (tr.id > 0 && tr.title.empty()) {
            if (auto cached = getCachedTrack(tr.id)) {
                tr = *cached;
                newlyResolved.push_back(tr);
            } else if (missingIds.size() < 50) {
                missingIds.push_back(tr.id);
            }
        }
    }

    if (!missingIds.empty() && hasAuthToken()) {
        const auto hydrated = hydrateTrackIds(missingIds);
        std::unordered_map<int64_t, core::Track> byId;
        for (const auto& ht : hydrated) {
            if (ht.id > 0) {
                byId[ht.id] = ht;
                newlyResolved.push_back(ht);
            }
        }
        for (auto& tr : tracks) {
            if (tr.title.empty()) {
                if (const auto it = byId.find(tr.id); it != byId.end()) {
                    tr = it->second;
                }
            }
        }
    }

    if (!newlyResolved.empty()) {
        sessionStore_.saveDislikedTracksMetadata(newlyResolved);
        cacheTracks(newlyResolved);
    }

    for (auto& tr : tracks) {
        if (tr.title.empty()) {
            tr.title = "Track #" + std::to_string(tr.id);
        }
    }
    applyLikedFlags(tracks);
    return tracks;
}

void SoundCloudClient::applyLikedFlags(std::vector<core::Track>& tracks) const {
    {
        std::scoped_lock lock(likesMutex_);
        const bool applyLikes = likedIdsLoaded_.load();
        const bool applyReposts = repostedIdsLoaded_.load();
        for (auto& t : tracks) {
            if (applyLikes) t.liked = likedTrackIds_.contains(t.id);
            if (applyReposts) t.reposted = repostedTrackIds_.contains(t.id);
            t.offlineCached = offlineTrackIds_.contains(t.id);
        }
    }
    const_cast<SoundCloudClient*>(this)->cacheTracks(tracks);
}

void SoundCloudClient::applyLikedFlags(core::Playlist& playlist) const {
    applyLikedFlags(playlist.tracks);
}

void SoundCloudClient::cacheTracks(const std::vector<core::Track>& tracks) {
    std::scoped_lock lock(trackCacheMutex_);
    if (trackCache_.size() > 4000) {
        trackCache_.clear();
    }
    for (const auto& t : tracks) {
        if (t.id > 0 && !t.transcodings.empty()) {
            trackCache_[t.id] = t;
        }
    }
}

std::optional<core::Track> SoundCloudClient::getCachedTrack(int64_t trackId) const {
    std::scoped_lock lock(trackCacheMutex_);
    auto it = trackCache_.find(trackId);
    if (it != trackCache_.end()) {
        return it->second;
    }
    return std::nullopt;
}

void SoundCloudClient::cachePlaylist(const core::Playlist& pl) {
    if (pl.title.empty()) {
        return;
    }
    std::scoped_lock lock(trackCacheMutex_);
    if (playlistCache_.size() > 600) {
        playlistCache_.clear();
    }
    core::Playlist summary = pl;
    summary.tracks.clear();
    summary.stubTrackIds.clear();
    if (!pl.urn.empty()) {
        playlistCache_["u:" + pl.urn] = summary;
    }
    if (pl.id > 0) {
        playlistCache_["i:" + std::to_string(pl.id)] = summary;
    }
}

void SoundCloudClient::cachePlaylists(const std::vector<core::Playlist>& playlists) {
    for (const auto& pl : playlists) {
        cachePlaylist(pl);
    }
}

std::optional<core::Playlist> SoundCloudClient::getCachedPlaylist(int64_t playlistId, std::string_view urn) const {
    std::scoped_lock lock(trackCacheMutex_);
    if (!urn.empty()) {
        if (auto it = playlistCache_.find("u:" + std::string(urn)); it != playlistCache_.end()) {
            return it->second;
        }
    }
    if (playlistId > 0) {
        if (auto it = playlistCache_.find("i:" + std::to_string(playlistId)); it != playlistCache_.end()) {
            return it->second;
        }
    }
    return std::nullopt;
}

}  // namespace our::soundcloud
