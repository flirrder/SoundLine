#include "ui/AppController.hpp"

#include "core/JsonModels.hpp"
#include "platform/UpdateInstaller.hpp"

#ifndef SOUNDLINE_VERSION
#define SOUNDLINE_VERSION "0.1.0"
#endif
#ifndef SOUNDLINE_COMMIT_SHA
#define SOUNDLINE_COMMIT_SHA "dev"
#endif
#ifndef SOUNDLINE_BUILD_EPOCH
#define SOUNDLINE_BUILD_EPOCH 0LL
#endif

#include <nlohmann/json.hpp>

#include <algorithm>
#include <array>
#include <cctype>
#include <chrono>
#include <cmath>
#include <exception>
#include <filesystem>
#include <map>

#include <windows.h>
#include <shlwapi.h>
#include <wincodec.h>
#include <wrl/client.h>

namespace our::ui {

namespace {

std::string sanitizeFilenameUtf8(std::string_view raw) {
    std::string out;
    out.reserve(raw.size());
    for (unsigned char ch : raw) {
        if (ch < 32 || ch == '<' || ch == '>' || ch == ':' || ch == '"' ||
            ch == '/' || ch == '\\' || ch == '|' || ch == '?' || ch == '*') {
            out.push_back('_');
        } else {
            out.push_back(static_cast<char>(ch));
        }
    }
    while (!out.empty() && (out.back() == ' ' || out.back() == '.')) {
        out.pop_back();
    }
    if (out.empty()) {
        return "Soundline Track";
    }
    if (out.size() > 140) {
        out.resize(140);
    }
    return out;
}

std::filesystem::path pathFromUtf8(std::string_view utf8) {
    return std::filesystem::path(std::u8string(
        reinterpret_cast<const char8_t*>(utf8.data()),
        reinterpret_cast<const char8_t*>(utf8.data() + utf8.size())));
}

std::string toLowerAscii(std::string_view s) {
    std::string out(s);
    for (char& c : out) {
        c = static_cast<char>(std::tolower(static_cast<unsigned char>(c)));
    }
    return out;
}

bool looksLikeSoundCloudUrl(std::string_view q) {
    const std::string lower = toLowerAscii(q);
    return lower.find("soundcloud.com/") != std::string::npos;
}

std::pair<std::string, std::string> extractAmbientPaletteFromBytes(const std::string& bytes) {
    if (bytes.empty()) return {};
    const HRESULT hrCo = CoInitializeEx(nullptr, COINIT_MULTITHREADED);
    const bool didInit = SUCCEEDED(hrCo);

    struct PaletteBucket {
        double w = 0.0;
        double r = 0.0;
        double g = 0.0;
        double b = 0.0;
    };
    std::pair<std::string, std::string> result;

    {
        Microsoft::WRL::ComPtr<IWICImagingFactory> factory;
        if (SUCCEEDED(CoCreateInstance(CLSID_WICImagingFactory, nullptr, CLSCTX_INPROC_SERVER, IID_PPV_ARGS(&factory))) && factory) {
            Microsoft::WRL::ComPtr<IStream> stream;
            stream.Attach(SHCreateMemStream(
                reinterpret_cast<const BYTE*>(bytes.data()),
                static_cast<UINT>(bytes.size())));
            Microsoft::WRL::ComPtr<IWICBitmapDecoder> decoder;
            if (stream && SUCCEEDED(factory->CreateDecoderFromStream(stream.Get(), nullptr, WICDecodeMetadataCacheOnDemand, &decoder))) {
                Microsoft::WRL::ComPtr<IWICBitmapFrameDecode> frame;
                if (SUCCEEDED(decoder->GetFrame(0, &frame))) {
                    constexpr UINT kSize = 16;
                    Microsoft::WRL::ComPtr<IWICBitmapScaler> scaler;
                    Microsoft::WRL::ComPtr<IWICFormatConverter> converter;
                    if (SUCCEEDED(factory->CreateBitmapScaler(&scaler)) &&
                        SUCCEEDED(scaler->Initialize(frame.Get(), kSize, kSize, WICBitmapInterpolationModeFant)) &&
                        SUCCEEDED(factory->CreateFormatConverter(&converter)) &&
                        SUCCEEDED(converter->Initialize(
                            scaler.Get(),
                            GUID_WICPixelFormat32bppBGRA,
                            WICBitmapDitherTypeNone,
                            nullptr,
                            0.0,
                            WICBitmapPaletteTypeCustom))) {
                        std::array<BYTE, kSize * kSize * 4> pixels{};
                        if (SUCCEEDED(converter->CopyPixels(nullptr, kSize * 4, static_cast<UINT>(pixels.size()), pixels.data()))) {
                            std::map<std::array<int, 3>, PaletteBucket> chromBuckets;
                            int chromPixels = 0;
                            double lumSum = 0.0;
                            double neutralR = 0.0, neutralG = 0.0, neutralB = 0.0;
                            int neutralCount = 0;

                            for (size_t i = 0; i < pixels.size(); i += 4) {
                                const double b = pixels[i];
                                const double g = pixels[i + 1];
                                const double r = pixels[i + 2];
                                const BYTE a = pixels[i + 3];
                                if (a < 120) continue;

                                const double maxC = std::max({r, g, b});
                                const double minC = std::min({r, g, b});
                                const double delta = maxC - minC;
                                const double sat = (maxC > 0.0) ? (delta / maxC) : 0.0;
                                const double lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;

                                lumSum += lum;
                                neutralR += r;
                                neutralG += g;
                                neutralB += b;
                                ++neutralCount;

                                if (delta >= 18.0 && sat >= 0.14) {
                                    ++chromPixels;
                                    const double w = 1.0 + sat * 4.0 + ((lum > 35.0 && lum < 210.0) ? 1.0 : 0.0);
                                    const std::array<int, 3> key{
                                        static_cast<int>(std::round(r / 32.0)) * 32,
                                        static_cast<int>(std::round(g / 32.0)) * 32,
                                        static_cast<int>(std::round(b / 32.0)) * 32};
                                    auto& bk = chromBuckets[key];
                                    bk.w += w;
                                    bk.r += r * w;
                                    bk.g += g * w;
                                    bk.b += b * w;
                                }
                            }

                            auto fmtRgb = [](double r, double g, double b) -> std::string {
                                const double lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                                if (lum > 185.0 && lum > 1.0) {
                                    const double s = 175.0 / lum;
                                    r *= s; g *= s; b *= s;
                                } else if (lum < 45.0) {
                                    r = std::min(255.0, r + 32.0);
                                    g = std::min(255.0, g + 32.0);
                                    b = std::min(255.0, b + 32.0);
                                }
                                return "rgb(" +
                                       std::to_string(std::clamp(static_cast<int>(std::round(r)), 0, 255)) + ", " +
                                       std::to_string(std::clamp(static_cast<int>(std::round(g)), 0, 255)) + ", " +
                                       std::to_string(std::clamp(static_cast<int>(std::round(b)), 0, 255)) + ")";
                            };

                            if (chromPixels >= 16 && !chromBuckets.empty()) {
                                std::vector<PaletteBucket> ranked;
                                ranked.reserve(chromBuckets.size());
                                for (const auto& kv : chromBuckets) ranked.push_back(kv.second);
                                std::sort(ranked.begin(), ranked.end(), [](const PaletteBucket& x, const PaletteBucket& y) {
                                    return x.w > y.w;
                                });
                                result.first = fmtRgb(ranked[0].r / ranked[0].w, ranked[0].g / ranked[0].w, ranked[0].b / ranked[0].w);
                                if (ranked.size() > 1) {
                                    result.second = fmtRgb(ranked[1].r / ranked[1].w, ranked[1].g / ranked[1].w, ranked[1].b / ranked[1].w);
                                } else {
                                    result.second = result.first;
                                }
                            } else if (neutralCount > 0) {
                                const double avgLum = lumSum / static_cast<double>(neutralCount);
                                const double nr = neutralR / static_cast<double>(neutralCount);
                                const double ng = neutralG / static_cast<double>(neutralCount);
                                const double nb = neutralB / static_cast<double>(neutralCount);
                                // Clean monochrome silver/slate matching light/dark B&W avatars
                                const double targetLum = (avgLum >= 128.0) ? 198.0 : 126.0;
                                const double curLum = std::max(1.0, 0.2126 * nr + 0.7152 * ng + 0.0722 * nb);
                                const double k = targetLum / curLum;
                                result.first = "rgb(" +
                                    std::to_string(std::clamp(static_cast<int>(std::round(nr * k)), 90, 215)) + ", " +
                                    std::to_string(std::clamp(static_cast<int>(std::round(ng * k)), 90, 218)) + ", " +
                                    std::to_string(std::clamp(static_cast<int>(std::round(nb * k)), 95, 224)) + ")";
                                result.second = "rgb(132, 138, 150)";
                            }
                        }
                    }
                }
            }
        }
    }

    if (didInit) CoUninitialize();
    return result;
}

std::string repeatModeToString(core::RepeatMode mode) {
    switch (mode) {
        case core::RepeatMode::All: return "all";
        case core::RepeatMode::One: return "one";
        default: return "off";
    }
}

std::string playbackStateToString(audio::PlaybackState state) {
    switch (state) {
        case audio::PlaybackState::Buffering: return "buffering";
        case audio::PlaybackState::Playing: return "playing";
        case audio::PlaybackState::Paused: return "paused";
        case audio::PlaybackState::Ended: return "ended";
        case audio::PlaybackState::Error: return "error";
        default: return "idle";
    }
}

std::string formatCodecLabel(const soundcloud::ResolvedStream& resolved) {
    if (resolved.protocol == "file") {
        if (resolved.mimeType.find("flac") != std::string::npos) return "Local FLAC · 44.1 kHz";
        if (resolved.mimeType.find("wav") != std::string::npos) return "Local WAV · 44.1 kHz";
        if (resolved.mimeType.find("ogg") != std::string::npos || resolved.mimeType.find("opus") != std::string::npos) return "Local OGG · 44.1 kHz";
        if (resolved.mimeType.find("mp4") != std::string::npos || resolved.mimeType.find("aac") != std::string::npos) return "Local AAC · 44.1 kHz";
        return "Local MP3 · 44.1 kHz";
    }
    if (resolved.mimeType.find("mp4") != std::string::npos) {
        return "HLS AAC · 44.1 kHz";
    }
    if (resolved.protocol == "hls") {
        return "HLS MP3 · 44.1 kHz";
    }
    return "MP3 · 44.1 kHz";
}

int64_t makeLocalFileTrackId(std::string_view utf8Path) {
    uint64_t h = 14695981039346656037ULL;
    for (unsigned char c : utf8Path) {
        h ^= c;
        h *= 1099511628211ULL;
    }
    const uint64_t masked = (h & 0x7FFFFFFFFFFFFFFFULL) | 1ULL;
    return -static_cast<int64_t>(masked);
}

std::string mimeTypeForAudioPath(const std::filesystem::path& p) {
    std::string ext = toLowerAscii(p.extension().string());
    if (ext == ".m4a" || ext == ".mp4") return "audio/mp4";
    if (ext == ".aac") return "audio/aac";
    if (ext == ".flac") return "audio/flac";
    if (ext == ".wav") return "audio/wav";
    if (ext == ".ogg" || ext == ".opus") return "audio/ogg";
    if (ext == ".wma") return "audio/x-ms-wma";
    return "audio/mpeg";
}

bool isLocalFileTrack(const core::Track& t) {
    return t.id < 0 || t.urn.rfind("local:file:", 0) == 0;
}

nlohmann::json contextToJson(const PlaybackContext& ctx) {
    if (ctx.title.empty() && ctx.urn.empty() && ctx.id <= 0) {
        return nullptr;
    }
    return nlohmann::json{
        {"kind", ctx.kind},
        {"id", ctx.id},
        {"urn", ctx.urn},
        {"title", ctx.title},
        {"permalinkUrl", ctx.permalinkUrl},
    };
}

nlohmann::json customMixToUiJson(const soundcloud::CustomMixEntry& entry) {
    nlohmann::json seedsArr = nlohmann::json::array();
    for (const auto& s : entry.seeds) {
        seedsArr.push_back(core::trackToJson(s));
    }
    nlohmann::json tracksArr = nlohmann::json::array();
    for (const auto& t : entry.tracks) {
        tracksArr.push_back(core::trackToJson(t));
    }
    return nlohmann::json{
        {"id", entry.id},
        {"title", entry.title},
        {"query", entry.query},
        {"artworkUrl", entry.artworkUrl},
        {"createdAtSec", entry.createdAtSec},
        {"saved", entry.saved},
        {"seeds", std::move(seedsArr)},
        {"tracks", std::move(tracksArr)},
    };
}

}  // namespace

AppController::AppController()
    : paths_(platform::getAppPaths()),
      settingsStore_(paths_.settingsFile),
      cache_(paths_.cacheDir, 128ULL * 1024ULL * 1024ULL),
      sessionStore_(
          paths_.sessionFile,
          paths_.historyFile,
          paths_.recentMixesFile,
          paths_.queueFile,
          paths_.statsFile,
          paths_.offlineIndexFile,
          paths_.wavePrefsFile,
          paths_.playbackStateFile,
          paths_.customMixesFile),
      scClient_(cache_, sessionStore_, &bypassProxy_),
      audio_(scClient_.httpMut()),
      settings_(settingsStore_.load()) {
    fpsLimit_.store(settings_.fpsLimit, std::memory_order_relaxed);
    cache_.setMaxBytes(static_cast<uint64_t>(settings_.cacheMaxMb) * 1024ULL * 1024ULL);
    scClient_.setTasteSourceConfig({
        settings_.tasteUseLikes,
        settings_.tasteUseHistory,
        settings_.tasteUseStats,
        settings_.tasteUseMixes,
        settings_.waveMinPlays,
    });

    sessionStartEpochSec_ = std::chrono::duration_cast<std::chrono::seconds>(
                                std::chrono::system_clock::now().time_since_epoch())
                                .count();
    uiViewDetails_ = settings_.language == "ru" ? "В главном меню" : "Main menu";
    uiViewState_ = settings_.language == "ru" ? "Обзор и миксы" : "Discover & mixes";

    bypassProxy_.start();
    bypassProxy_.configure(
        soundcloud::networkModeFromString(settings_.networkMode),
        settings_.customProxy);
    bypassProxy_.setStatusCallback([this](const soundcloud::NetworkStatus& st) {
        emitNetworkStatus(st);
        if (st.apiOk && sessionRestorePending_.load() && !explicitSignOut_.load()) {
            if (scClient_.hasAuthToken() && !isCurrentOAuthTokenExpired()) {
                tryRecoverSessionAsync();
            } else if (scClient_.hadAccount() && !autoLoginModalOpenedThisEpisode_.load()) {
                requestSilentAuthRefreshAsync(false);
            }
        }
    });
    scClient_.setSessionExpiredCallback([this](const std::string& expiredToken) {
        if (shuttingDown_.load() || explicitSignOut_.load()) {
            return;
        }
        if (!expiredToken.empty()) {
            std::scoped_lock lock(rejectedTokenMutex_);
            lastRejectedToken_ = expiredToken;
        }
        sessionRestorePending_.store(true);
        if (bootstrapped_.load()) {
            requestSilentAuthRefreshAsync(false);
        }
    });

    audio_.setVolume(settings_.volume);
    audio_.setMuted(settings_.muted);
    audio_.setBoostPercent(settings_.boostPercent);
    if (settings_.eqPreset == "custom") {
        audio_.setEqBandsDb(settings_.eqBandsDb, true);
    } else {
        audio_.setEqPreset(audio::eqPresetFromString(settings_.eqPreset));
        settings_.eqBandsDb = audio_.eqBandsDb();
    }
    audio_.setPlaybackSpeed(settings_.playbackSpeed);
    audio_.setPreservePitch(settings_.preservePitch);
    audio_.setReverbPercent(settings_.reverbPercent);
    audio_.setNormalizeVolume(settings_.normalizeVolume);
    audio_.setCrossfadeSeconds(settings_.crossfadeSeconds);
    if (!settings_.audioDeviceId.empty()) {
        audio_.setOutputDevice(settings_.audioDeviceId);
    }

    discord_.setEnabled(settings_.discordRpc);
    discord_.setClientId(settings_.discordClientId);
    pulseClient_.attachBypassProxy(&bypassProxy_);
    (void)overlayServer_.configure(settings_.streamOverlayEnabled, settings_.streamOverlayPort);

    audio_.setOnCrossfadeNeeded([this]() {
        postTask([this]() {
            if (shuttingDown_.load()) return;
            if (auto next = queue_.next(false)) {
                emitQueueState();
                playTrackObject(*next, true);
                postTask([this]() { maybeRefillWaveQueue(); });
            }
        });
    });

    audio_.setOnTrackEnded([this]() {
        postTask([this]() {
            if (auto next = queue_.next(false)) {
                playTrackObject(*next);
                emitQueueState();
                postTask([this]() { maybeRefillWaveQueue(); });
            } else {
                {
                    std::scoped_lock lock(activeTrackMutex_);
                    activeTrack_.reset();
                    lastExtState_ = audio::PlaybackState::Ended;
                    pushDiscordPresenceLocked(std::nullopt, audio::PlaybackState::Ended, 0.0, 0.0);
                }
                SmtcStateFn stFn;
                {
                    std::scoped_lock lock(cbMutex_);
                    stFn = smtcState_;
                }
                if (stFn) stFn(false, false, 0.0, 0.0);
            }
        });
    });

    for (int i = 0; i < 3; ++i) {
        workers_.emplace_back([this]() { workerLoop(); });
    }
    progressThread_ = std::thread([this]() { progressLoop(); });
}

AppController::~AppController() {
    persistQueueState();
    persistPlaybackState();
    shuttingDown_.store(true);
    streamCancelFlag_.store(true);
    if (pulseHasPinged_.load(std::memory_order_relaxed) && settings().shareOnlinePresence) {
        pulseClient_.sendBye();
    }
    discord_.clearActivity();
    overlayServer_.stop();
    audio_.stop();
    bypassProxy_.stop();
    taskCv_.notify_all();
    for (auto& w : workers_) {
        if (w.joinable()) {
            w.join();
        }
    }
    if (progressThread_.joinable()) {
        progressThread_.join();
    }
}

void AppController::setCallbacks(
    EmitEnvelopeFn emitEnvelope,
    OpenAuthFn openAuth,
    ClearCookiesFn clearCookies,
    OpenExternalFn openExternal,
    MediaKeysToggleFn mediaKeysToggle,
    SmtcTrackFn smtcTrack,
    SmtcStateFn smtcState,
    BrowserApiFn browserApi,
    WindowCmdFn windowCmd,
    CopyTextFn copyText,
    CustomHotkeysFn customHotkeys,
    PickFilesFn pickFiles,
    SilentAuthRefreshFn silentAuthRefresh) {
    std::scoped_lock lock(cbMutex_);
    emitEnvelope_ = std::move(emitEnvelope);
    openAuth_ = std::move(openAuth);
    clearCookies_ = std::move(clearCookies);
    openExternal_ = std::move(openExternal);
    mediaKeysToggle_ = std::move(mediaKeysToggle);
    smtcTrack_ = std::move(smtcTrack);
    smtcState_ = std::move(smtcState);
    browserApi_ = std::move(browserApi);
    windowCmd_ = std::move(windowCmd);
    copyText_ = std::move(copyText);
    customHotkeys_ = std::move(customHotkeys);
    pickFiles_ = std::move(pickFiles);
    silentAuthRefresh_ = std::move(silentAuthRefresh);
}

core::AppSettings AppController::settings() const {
    std::scoped_lock lock(settingsMutex_);
    return settings_;
}

void AppController::saveWindowSize(int width, int height) {
    std::scoped_lock lock(settingsMutex_);
    if (width >= 900 && height >= 600) {
        settings_.windowWidth = width;
        settings_.windowHeight = height;
        settingsStore_.save(settings_);
    }
}

void AppController::postTask(std::function<void()> task) {
    if (shuttingDown_.load()) {
        return;
    }
    {
        std::scoped_lock lock(taskMutex_);
        tasks_.push_back(std::move(task));
    }
    taskCv_.notify_one();
}

void AppController::workerLoop() {
    for (;;) {
        std::function<void()> task;
        {
            std::unique_lock lock(taskMutex_);
            taskCv_.wait(lock, [this]() {
                return shuttingDown_.load() || !tasks_.empty();
            });
            if (shuttingDown_.load() && tasks_.empty()) {
                return;
            }
            task = std::move(tasks_.front());
            tasks_.pop_front();
        }
        if (task) {
            try {
                task();
            } catch (const std::exception& e) {
                emitToast("error", e.what());
            } catch (...) {
                emitToast("error", "Unexpected background error");
            }
        }
    }
}

static void appendQuantizedUnitFloat(std::string& out, float value) {
    const int q = std::clamp(static_cast<int>(value * 1000.0f + 0.5f), 0, 1000);
    if (q == 0) {
        out.push_back('0');
    } else if (q == 1000) {
        out.push_back('1');
    } else {
        out += "0.";
        if (q < 100) out.push_back('0');
        if (q < 10) out.push_back('0');
        out += std::to_string(q);
    }
}

void AppController::progressLoop() {
    int tickCount = 0;
    int progressTickCount = 0;
    bool hadNonZeroSpectrum = false;
    audio::PlaybackState lastEmittedState = audio::PlaybackState::Idle;
    int64_t lastEmittedPosDeci = -1;
    int64_t lastEmittedDurDeci = -1;
    int64_t lastEmittedBufDeci = -1;
    std::string lastEmittedErr;
    while (!shuttingDown_.load()) {
        const bool winVisible = uiWindowVisible_.load(std::memory_order_relaxed);
        const bool inNow = winVisible && uiInNowView_.load(std::memory_order_relaxed);
        const bool overlayActive = overlayServer_.isRunning() && overlayServer_.hasActiveClient();
        const int fps = fpsLimit_.load(std::memory_order_relaxed);
        const int baseSleepMs = !winVisible ? 260 : (inNow ? (fps <= 30 ? 60 : (fps >= 120 ? 33 : 42)) : 220);
        const int sleepMs = overlayActive ? 24 : baseSleepMs;
        std::this_thread::sleep_for(std::chrono::milliseconds(sleepMs));
        if (shuttingDown_.load()) {
            break;
        }
        const int uiTickDiv = overlayActive ? std::max(1, baseSleepMs / 24) : 1;
        try {
            const int64_t nowSec = std::chrono::duration_cast<std::chrono::seconds>(
                                       std::chrono::system_clock::now().time_since_epoch())
                                       .count();
            const int64_t prevCheck = lastTastePeriodicCheckSec_.load(std::memory_order_relaxed);
            if (prevCheck == 0 || (nowSec - prevCheck) >= 60) {
                lastTastePeriodicCheckSec_.store(nowSec, std::memory_order_relaxed);
                if (scClient_.isTasteRefreshDue(soundcloud::SoundCloudClient::kTasteRefreshIntervalSec) &&
                    !tasteSyncBusy_.exchange(true)) {
                    postTask([this]() {
                        syncTasteAndEmit(false);
                        tasteSyncBusy_.store(false);
                    });
                }
            }

            if (bootstrapped_.load(std::memory_order_relaxed)) {
                const int64_t prevPulse = lastPulsePingSec_.load(std::memory_order_relaxed);
                if (prevPulse == 0 || (nowSec - prevPulse) >= 45) {
                    lastPulsePingSec_.store(nowSec, std::memory_order_relaxed);
                    postTask([this]() { handlePulsePing(false); });
                }
            }

            const int nowTickMod = fps <= 30 ? 3 : (fps >= 120 ? 6 : 5);
            const bool wantUiTick = ((tickCount % uiTickDiv) == 0);
            const bool emitProgressTick = wantUiTick && (!inNow || ((tickCount % (uiTickDiv * nowTickMod)) == 0));
            ++tickCount;
            const auto p = (emitProgressTick || inNow || overlayActive) ? audio_.progress() : audio::PlaybackProgress{};
            if (emitProgressTick) {
                ++progressTickCount;
                if (p.state == audio::PlaybackState::Playing) {
                    consecutiveTrackErrors_.store(0, std::memory_order_relaxed);
                } else if (p.state == audio::PlaybackState::Error) {
                    const uint64_t curGen = playGeneration_.load(std::memory_order_relaxed);
                    if (curGen != 0 && lastHandledErrorGen_.exchange(curGen) != curGen) {
                        const int errStreak = consecutiveTrackErrors_.fetch_add(1) + 1;
                        if (errStreak <= 3 && queue_.remainingCount() > 0 && !shuttingDown_.load()) {
                            const std::string errNote = p.errorMessage;
                            postTask([this, errNote]() {
                                if (shuttingDown_.load()) return;
                                if (auto next = queue_.next(false)) {
                                    emitToast("info",
                                        settings().language == "ru"
                                            ? "Трек недоступен — включаем следующий"
                                            : ("Track unavailable, skipping next" + (errNote.empty() ? "" : (" (" + errNote + ")"))));
                                    playTrackObject(*next);
                                    emitQueueState();
                                    postTask([this]() { maybeRefillWaveQueue(); });
                                }
                            });
                        }
                    }
                }
                if (p.state != audio::PlaybackState::Idle) {
                    if (winVisible) {
                        const int64_t posDeci = static_cast<int64_t>(p.positionSec * 10.0);
                        const int64_t durDeci = static_cast<int64_t>(p.durationSec * 10.0);
                        const int64_t bufDeci = static_cast<int64_t>(p.bufferedSec * 10.0);
                        const bool isActivelyMoving =
                            p.state == audio::PlaybackState::Playing ||
                            p.state == audio::PlaybackState::Buffering;
                        const bool progressChanged =
                            p.state != lastEmittedState ||
                            posDeci != lastEmittedPosDeci ||
                            durDeci != lastEmittedDurDeci ||
                            bufDeci != lastEmittedBufDeci ||
                            p.errorMessage != lastEmittedErr;
                        if (isActivelyMoving || progressChanged) {
                            lastEmittedState = p.state;
                            lastEmittedPosDeci = posDeci;
                            lastEmittedDurDeci = durDeci;
                            lastEmittedBufDeci = bufDeci;
                            lastEmittedErr = p.errorMessage;
                            emit("playbackProgress", {
                                {"state", playbackStateToString(p.state)},
                                {"positionSec", p.positionSec},
                                {"durationSec", p.durationSec},
                                {"bufferedSec", p.bufferedSec},
                                {"errorMessage", p.errorMessage},
                            });
                        }
                    }
                } else {
                    lastEmittedState = audio::PlaybackState::Idle;
                }
                if ((progressTickCount % 3) == 0 || p.state != lastExtState_) {
                    updateExternalIntegrations(p);
                }
                if (overlayServer_.isRunning()) {
                    pushStreamOverlayState(p);
                }
                if (p.state == audio::PlaybackState::Playing && (progressTickCount % 28) == 0) {
                    persistPlaybackState();
                }
                if (!explicitSignOut_.load() && (progressTickCount % 18) == 0) {
                    if (sessionRestorePending_.load()) {
                        if (scClient_.hasAuthToken() && !isCurrentOAuthTokenExpired()) {
                            tryRecoverSessionAsync();
                        } else if (scClient_.hadAccount() && !autoLoginModalOpenedThisEpisode_.load()) {
                            requestSilentAuthRefreshAsync(false);
                        }
                    } else if (scClient_.hasAuthToken()) {
                        const std::string tok = scClient_.oauthToken();
                        if (soundcloud::SoundCloudClient::isJwtTokenExpiringSoon(tok, 600)) {
                            const int64_t lastPro = lastProactiveRefreshAttemptSec_.load();
                            if (nowSec - lastPro >= 180) {
                                lastProactiveRefreshAttemptSec_.store(nowSec);
                                requestSilentAuthRefreshAsync(false);
                            }
                        }
                    }
                }
            }
            const bool wantUiSpectrum = inNow && wantUiTick;
            if (wantUiSpectrum || overlayActive) {
                const bool spectrumActive =
                    p.state == audio::PlaybackState::Playing ||
                    p.state == audio::PlaybackState::Buffering ||
                    hadNonZeroSpectrum;
                if (spectrumActive) {
                    const auto bars = audio_.spectrumBands();
                    bool anyNonZero = false;
                    for (float v : bars) {
                        if (v > 0.002f) {
                            anyNonZero = true;
                            break;
                        }
                    }
                    const bool emitUiSpectrum = wantUiSpectrum && (anyNonZero || hadNonZeroSpectrum);
                    if (overlayActive || emitUiSpectrum) {
                        std::string barsJson;
                        barsJson.reserve(bars.size() * 6 + 4);
                        barsJson.push_back('[');
                        for (size_t i = 0; i < bars.size(); ++i) {
                            if (i > 0) barsJson.push_back(',');
                            appendQuantizedUnitFloat(barsJson, bars[i]);
                        }
                        barsJson.push_back(']');
                        if (emitUiSpectrum) {
                            hadNonZeroSpectrum = anyNonZero;
                            const auto beat = audio_.beatSnapshot();
                            EmitEnvelopeFn fn;
                            {
                                std::scoped_lock lock(cbMutex_);
                                fn = emitEnvelope_;
                            }
                            if (fn) {
                                std::string env;
                                env.reserve(barsJson.size() + 88);
                                env += "{\"event\":\"spectrumUpdated\",\"payload\":{\"bars\":";
                                env += barsJson;
                                env += ",\"beat\":";
                                appendQuantizedUnitFloat(env, anyNonZero ? beat.level : 0.0f);
                                env += ",\"beatSeq\":";
                                env += std::to_string(beat.seq);
                                env += "}}";
                                fn(std::move(env));
                            }
                        }
                        if (overlayActive) {
                            overlayServer_.setSpectrumJson(std::move(barsJson));
                        }
                    } else if (anyNonZero) {
                        hadNonZeroSpectrum = true;
                    }
                } else if (overlayActive) {
                    overlayServer_.setSpectrumJson("[]");
                }
            } else {
                hadNonZeroSpectrum = false;
            }
        } catch (...) {
        }
    }
}

void AppController::pushDiscordPresenceLocked(
    const std::optional<core::Track>& tr,
    audio::PlaybackState state,
    double posSec,
    double durSec) {
    const auto cfg = settings();
    platform::DiscordPresenceState ds;
    ds.active = true;
    ds.sessionStartEpochSec = sessionStartEpochSec_;
    ds.viewDetails = uiViewDetails_;
    ds.viewState = uiViewState_;
    ds.statusMode = cfg.discordStatusMode;
    ds.useCustomText = cfg.discordUseCustomText;
    ds.customDetails = cfg.discordCustomDetails;
    ds.customState = cfg.discordCustomState;
    ds.showArtwork = cfg.discordShowArtwork;
    ds.showTimestamps = cfg.discordShowTimestamps;
    ds.showButton = cfg.discordShowButton;

    const bool isPlaying = (state == audio::PlaybackState::Playing || state == audio::PlaybackState::Buffering);
    const bool isPaused = (state == audio::PlaybackState::Paused);
    if (tr && (isPlaying || isPaused)) {
        ds.hasTrack = true;
        ds.playing = isPlaying;
        ds.paused = isPaused;
        ds.title = tr->title;
        ds.artist = tr->artistName;
        ds.contextTitle = activeContext_.title;
        ds.artworkUrl = tr->artworkUrl;
        ds.permalinkUrl = tr->permalinkUrl;
        ds.positionMs = static_cast<int64_t>(std::max(0.0, posSec) * 1000.0);
        ds.durationMs = durSec > 0.0
                            ? static_cast<int64_t>(durSec * 1000.0)
                            : tr->durationMs;
    } else {
        ds.hasTrack = false;
        ds.playing = false;
        ds.paused = false;
    }
    discord_.updateActivity(ds);
}

void AppController::updateExternalIntegrations(const audio::PlaybackProgress& p) {
    std::optional<core::Track> tr;
    bool stateChanged = false;
    bool trackChanged = false;
    {
        std::scoped_lock lock(activeTrackMutex_);
        tr = activeTrack_;
        const int64_t tid = tr ? tr->id : 0;
        stateChanged = (p.state != lastExtState_);
        trackChanged = (tid != lastExtTrackId_);
        lastExtState_ = p.state;
        lastExtTrackId_ = tid;
        if (stateChanged || trackChanged) {
            pushDiscordPresenceLocked(tr, p.state, p.positionSec, p.durationSec);
        }
    }

    const bool isPlaying = (p.state == audio::PlaybackState::Playing || p.state == audio::PlaybackState::Buffering);
    const bool isPaused = (p.state == audio::PlaybackState::Paused);

    SmtcStateFn stFn;
    {
        std::scoped_lock lock(cbMutex_);
        stFn = smtcState_;
    }
    if (stFn && (stateChanged || trackChanged || isPlaying)) {
        stFn(isPlaying, isPaused, p.positionSec, p.durationSec);
    }
}

void AppController::emitNetworkStatus(const soundcloud::NetworkStatus& st) {
    emit("networkStatus", {
        {"mode", st.mode},
        {"bypassActive", st.bypassActive},
        {"customProxyActive", st.customProxyActive},
        {"checked", st.checked},
        {"soundcloudOk", st.soundcloudOk},
        {"apiOk", st.apiOk},
        {"cdnOk", st.cdnOk},
        {"latencyMs", st.latencyMs},
        {"summary", st.summary},
    });
}

void AppController::emit(std::string_view eventName, const nlohmann::json& payload) {
    EmitEnvelopeFn fn;
    {
        std::scoped_lock lock(cbMutex_);
        fn = emitEnvelope_;
    }
    if (fn) {
        nlohmann::json envelope{
            {"event", eventName},
            {"payload", payload},
        };
        fn(core::safeJsonDump(envelope));
    }
}

void AppController::emitToast(std::string_view level, std::string_view message, std::string_view actionUrl) {
    nlohmann::json p{{"level", level}, {"message", message}};
    if (!actionUrl.empty()) {
        p["actionUrl"] = actionUrl;
    }
    emit("toast", p);
}

void AppController::handleWebMessage(std::string_view rawJson) {
    nlohmann::json msg;
    try {
        msg = nlohmann::json::parse(rawJson);
    } catch (...) {
        return;
    }
    if (!msg.is_object()) {
        return;
    }
    const std::string action = msg.value("action", "");
    const nlohmann::json payload = msg.contains("payload") ? msg["payload"] : nlohmann::json::object();

    if (action == "init") {
        postTask([this]() { handleBootstrap(); });
    } else if (action == "signIn") {
        explicitSignOut_.store(false);
        autoLoginModalOpenedThisEpisode_.store(false);
        emit("authModalState", {{"open", true}});
        OpenAuthFn fn;
        {
            std::scoped_lock lock(cbMutex_);
            fn = openAuth_;
        }
        if (fn) fn("https://soundcloud.com/signin");
    } else if (action == "openBrowserCheck") {
        const std::string checkUrl = payload.value("url", "https://soundcloud.com/discover");
        OpenAuthFn fn;
        {
            std::scoped_lock lock(cbMutex_);
            fn = openAuth_;
        }
        if (fn) fn(checkUrl);
    } else if (action == "checkNetwork") {
        postTask([this]() { (void)bypassProxy_.runConnectivityCheck(); });
    } else if (action == "reportUiContext") {
        handleReportUiContext(payload);
    } else if (action == "signInWithToken") {
        explicitSignOut_.store(false);
        autoLoginModalOpenedThisEpisode_.store(false);
        std::string token = payload.value("token", "");
        while (!token.empty() && (token.front() == ' ' || token.front() == '"' || token.front() == '\r' || token.front() == '\n')) {
            token.erase(token.begin());
        }
        while (!token.empty() && (token.back() == ' ' || token.back() == '"' || token.back() == '\r' || token.back() == '\n')) {
            token.pop_back();
        }
        if (token.empty()) {
            emitToast("error", settings().language == "ru" ? "Введите непустой OAuth-токен" : "Enter a valid OAuth token");
            return;
        }
        onAuthSuccess(token, {});
    } else if (action == "signOut") {
        explicitSignOut_.store(true);
        sessionRestorePending_.store(false);
        silentAuthRefreshBusy_.store(false);
        autoLoginModalOpenedThisEpisode_.store(false);
        {
            std::scoped_lock lock(rejectedTokenMutex_);
            lastRejectedToken_.clear();
        }
        postTask([this]() {
            scClient_.clearSession();
            {
                std::scoped_lock lock(userMutex_);
                currentUser_.reset();
            }
            ClearCookiesFn clearFn;
            {
                std::scoped_lock lock(cbMutex_);
                clearFn = clearCookies_;
            }
            if (clearFn) clearFn();
            emitAuthState();
            handleDiscover(true);
        });
    } else if (action == "loadDiscover") {
        const bool force = payload.value("force", false);
        postTask([this, force]() { handleDiscover(force); });
    } else if (action == "loadStream") {
        const std::string nextHref = payload.value("nextHref", "");
        const bool forceRefresh = payload.value("forceRefresh", false);
        postTask([this, nextHref, forceRefresh]() { handleStream(nextHref, forceRefresh); });
    } else if (action == "loadWave") {
        const bool append = payload.value("append", false);
        const int64_t seedTrackId = payload.value("seedTrackId", int64_t{0});
        const bool forceRefresh = payload.value("forceRefresh", false);
        std::vector<int64_t> uiExcludeIds;
        if (payload.contains("excludeIds") && payload["excludeIds"].is_array()) {
            for (const auto& v : payload["excludeIds"]) {
                if (v.is_number_integer()) {
                    const int64_t eid = v.get<int64_t>();
                    if (eid > 0) uiExcludeIds.push_back(eid);
                }
            }
        }
        postTask([this, append, seedTrackId, forceRefresh, uiExcludeIds = std::move(uiExcludeIds)]() {
            handleLoadWave(append, seedTrackId, forceRefresh, uiExcludeIds);
        });
    } else if (action == "startWave") {
        const int64_t seedTrackId = payload.value("seedTrackId", int64_t{0});
        postTask([this, seedTrackId]() { handleStartWave(seedTrackId); });
    } else if (action == "loadLikes") {
        const std::string nextHref = payload.value("nextHref", "");
        postTask([this, nextHref]() { handleLikes(nextHref); });
    } else if (action == "loadLibrary") {
        postTask([this]() { handleLibrary(); });
    } else if (action == "loadHistory") {
        postTask([this]() { handleHistory(); });
    } else if (action == "clearHistory") {
        postTask([this]() { handleClearHistory(); });
    } else if (action == "loadPlaylist") {
        const int64_t id = payload.value("id", int64_t{0});
        const std::string urn = payload.value("urn", "");
        const std::string permalinkUrl = payload.value("permalinkUrl", "");
        postTask([this, id, urn, permalinkUrl]() { handlePlaylist(id, urn, permalinkUrl); });
    } else if (action == "playPlaylist") {
        const int64_t id = payload.value("id", int64_t{0});
        const std::string urn = payload.value("urn", "");
        const std::string permalinkUrl = payload.value("permalinkUrl", "");
        postTask([this, id, urn, permalinkUrl]() { handlePlayPlaylist(id, urn, permalinkUrl); });
    } else if (action == "loadArtist") {
        const int64_t id = payload.value("id", int64_t{0});
        if (id > 0) {
            postTask([this, id]() { handleArtist(id); });
        }
    } else if (action == "startStation") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        if (trackId > 0) {
            postTask([this, trackId]() { handleStartStation(trackId); });
        }
    } else if (action == "loadRelated") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        if (trackId > 0) {
            postTask([this, trackId]() { handleLoadRelated(trackId); });
        }
    } else if (action == "searchMixCandidates") {
        const std::string query = payload.value("query", "");
        postTask([this, query]() { handleSearchMixCandidates(query); });
    } else if (action == "generateCustomMix") {
        const std::string query = payload.value("query", "");
        const std::string customTitle = payload.value("title", "");
        const bool autoPlay = payload.value("autoPlay", false);
        const bool shuffleOrder = payload.value("rebuild", false);
        std::vector<int64_t> seedIds;
        if (payload.contains("seedTrackIds") && payload["seedTrackIds"].is_array()) {
            for (const auto& v : payload["seedTrackIds"]) {
                if (v.is_number_integer()) {
                    const int64_t sid = v.get<int64_t>();
                    if (sid > 0) seedIds.push_back(sid);
                }
            }
        }
        std::vector<int64_t> excludeIds;
        if (payload.contains("excludeTrackIds") && payload["excludeTrackIds"].is_array()) {
            for (const auto& v : payload["excludeTrackIds"]) {
                if (v.is_number_integer()) {
                    const int64_t eid = v.get<int64_t>();
                    if (eid > 0) excludeIds.push_back(eid);
                }
            }
        }
        postTask([this, query, seedIds = std::move(seedIds), customTitle, autoPlay, excludeIds = std::move(excludeIds), shuffleOrder]() {
            handleGenerateCustomMix(query, seedIds, customTitle, autoPlay, excludeIds, shuffleOrder);
        });
    } else if (action == "syncTasteProfile") {
        postTask([this]() { syncTasteAndEmit(true); });
    } else if (action == "saveCustomMix") {
        const std::string id = payload.value("id", "");
        const std::string title = payload.value("title", "");
        if (!id.empty()) {
            postTask([this, id, title]() { handleSaveCustomMix(id, title); });
        }
    } else if (action == "deleteSavedCustomMix") {
        const std::string id = payload.value("id", "");
        if (!id.empty()) {
            postTask([this, id]() { handleDeleteSavedCustomMix(id); });
        }
    } else if (action == "deleteCustomMixHistory") {
        const std::string id = payload.value("id", "");
        if (!id.empty()) {
            postTask([this, id]() { handleDeleteCustomMixHistory(id); });
        }
    } else if (action == "clearCustomMixHistory") {
        postTask([this]() { handleClearCustomMixHistory(); });
    } else if (action == "playCustomMix") {
        const std::string id = payload.value("id", "");
        const size_t startIndex = payload.value("startIndex", size_t{0});
        const bool shuffle = payload.value("shuffle", false);
        if (!id.empty()) {
            postTask([this, id, startIndex, shuffle]() { handlePlayCustomMix(id, startIndex, shuffle); });
        }
    } else if (action == "loadTrackExtras") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        if (trackId > 0) {
            postTask([this, trackId]() { handleLoadTrackExtras(trackId); });
        }
    } else if (action == "loadComments") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        const std::string nextHref = payload.value("nextHref", "");
        if (trackId > 0) {
            postTask([this, trackId, nextHref]() { handleLoadComments(trackId, nextHref); });
        }
    } else if (action == "search") {
        const std::string query = payload.value("query", "");
        const std::string category = payload.value("category", "tracks");
        const std::string nextHref = payload.value("nextHref", "");
        postTask([this, query, category, nextHref]() { handleSearch(query, category, nextHref); });
    } else if (action == "playList") {
        std::vector<core::Track> tracks;
        if (payload.contains("tracks") && payload["tracks"].is_array()) {
            tracks.reserve(payload["tracks"].size());
            for (const auto& item : payload["tracks"]) {
                const int64_t id = item.value("id", int64_t{0});
                if (id <= 0) continue;
                if (auto cached = scClient_.getCachedTrack(id)) {
                    cached->liked = item.value("liked", cached->liked);
                    cached->reposted = item.value("reposted", cached->reposted);
                    tracks.push_back(std::move(*cached));
                } else {
                    core::Track t;
                    t.id = id;
                    t.title = item.value("title", "");
                    t.artistName = item.value("artistName", "");
                    t.artistId = item.value("artistId", int64_t{0});
                    t.artworkUrl = item.value("artworkUrl", "");
                    t.waveformUrl = item.value("waveformUrl", "");
                    t.permalinkUrl = item.value("permalinkUrl", "");
                    t.durationMs = item.value("durationMs", int64_t{0});
                    t.fullDurationMs = item.value("fullDurationMs", t.durationMs);
                    t.policy = item.value("policy", "");
                    t.liked = item.value("liked", false);
                    t.reposted = item.value("reposted", false);
                    t.isSnipped = item.value("isSnipped", false);
                    tracks.push_back(std::move(t));
                }
            }
        }
        const int startIdx = payload.value("startIndex", 0);
        PlaybackContext ctx;
        core::Playlist mixMeta;
        if (payload.contains("context") && payload["context"].is_object()) {
            const auto& cj = payload["context"];
            ctx.kind = cj.value("kind", "");
            ctx.id = cj.value("id", int64_t{0});
            ctx.urn = cj.value("urn", "");
            ctx.title = cj.value("title", "");
            ctx.permalinkUrl = cj.value("permalinkUrl", "");

            mixMeta.id = ctx.id;
            mixMeta.urn = ctx.urn;
            mixMeta.title = ctx.title;
            mixMeta.permalinkUrl = ctx.permalinkUrl;
            mixMeta.artworkUrl = cj.value("artworkUrl", "");
            mixMeta.description = cj.value("description", "");
            mixMeta.creatorName = cj.value("creatorName", "");
            mixMeta.trackingFeatureName = cj.value("trackingFeatureName", "");
            mixMeta.trackCount = cj.value("trackCount", static_cast<int>(tracks.size()));
            mixMeta.isMix = (ctx.kind == "mix");
            mixMeta.isAlbum = (ctx.kind == "album");
        }
        if (!tracks.empty()) {
            consecutiveTrackErrors_.store(0, std::memory_order_relaxed);
            postTask([this, tracks = std::move(tracks), startIdx, ctx = std::move(ctx), mixMeta = std::move(mixMeta)]() mutable {
                if (ctx.urn.rfind("local:custom_mix:", 0) != 0 &&
                    (ctx.kind == "mix" || ctx.kind == "playlist" || ctx.kind == "album") &&
                    !ctx.title.empty()) {
                    if (auto cached = scClient_.getCachedPlaylist(ctx.id, ctx.urn)) {
                        scClient_.recordMixPlay(*cached);
                    } else if (!mixMeta.urn.empty() || mixMeta.id > 0) {
                        scClient_.recordMixPlay(mixMeta);
                    }
                    handleRecentMixes();
                }
                const bool isWaveCtx = (ctx.kind == "wave");
                if (isWaveCtx) {
                    std::scoped_lock waveLock(waveMutex_);
                    for (const auto& t : tracks) {
                        waveSeenIds_.insert(t.id);
                    }
                }
                {
                    std::scoped_lock lock(activeTrackMutex_);
                    activeContext_ = std::move(ctx);
                    pendingRestoreTrackId_ = 0;
                    pendingRestorePosSec_ = 0.0;
                }
                queue_.setQueue(std::move(tracks), startIdx);
                emitQueueState();
                playCurrentInQueue();
                if (isWaveCtx) {
                    postTask([this]() { maybeRefillWaveQueue(); });
                }
            });
        }
    } else if (action == "togglePlayPause") {
        const auto p = audio_.progress();
        if (p.state == audio::PlaybackState::Playing || p.state == audio::PlaybackState::Buffering) {
            audio_.pause();
            persistPlaybackState();
        } else if (p.state == audio::PlaybackState::Paused) {
            audio_.resume();
        } else {
            postTask([this]() { playCurrentInQueue(); });
        }
    } else if (action == "nextTrack") {
        consecutiveTrackErrors_.store(0, std::memory_order_relaxed);
        postTask([this]() {
            if (auto next = queue_.next(true)) {
                {
                    std::scoped_lock lock(activeTrackMutex_);
                    pendingRestoreTrackId_ = 0;
                    pendingRestorePosSec_ = 0.0;
                }
                playTrackObject(*next);
                emitQueueState();
                postTask([this]() { maybeRefillWaveQueue(); });
            }
        });
    } else if (action == "prevTrack") {
        const auto p = audio_.progress();
        if (p.positionSec > 4.0) {
            audio_.seek(0.0);
        } else {
            consecutiveTrackErrors_.store(0, std::memory_order_relaxed);
            postTask([this]() {
                if (auto prev = queue_.previous()) {
                    {
                        std::scoped_lock lock(activeTrackMutex_);
                        pendingRestoreTrackId_ = 0;
                        pendingRestorePosSec_ = 0.0;
                    }
                    playTrackObject(*prev);
                    emitQueueState();
                }
            });
        }
    } else if (action == "seek") {
        const double sec = payload.value("seconds", 0.0);
        const auto p = audio_.progress();
        if (p.state == audio::PlaybackState::Idle) {
            std::optional<core::Track> active;
            {
                std::scoped_lock lock(activeTrackMutex_);
                if (activeTrack_) {
                    pendingRestoreTrackId_ = activeTrack_->id;
                    pendingRestorePosSec_ = std::max(0.0, sec);
                    active = activeTrack_;
                }
            }
            if (active) {
                emit("playbackProgress", {
                    {"state", "paused"},
                    {"positionSec", std::max(0.0, sec)},
                    {"durationSec", static_cast<double>(active->durationMs) / 1000.0},
                    {"bufferedSec", 0.0},
                    {"errorMessage", ""},
                });
                persistPlaybackState();
            }
        } else {
            audio_.seek(sec);
            // Force Discord timestamp re-sync on next progress tick
            std::scoped_lock lock(activeTrackMutex_);
            lastExtState_ = audio::PlaybackState::Buffering;
        }
    } else if (action == "setVolume") {
        const float vol = std::clamp(payload.value("volume", 0.85f), 0.0f, 1.0f);
        audio_.setVolume(vol);
        std::scoped_lock lock(settingsMutex_);
        settings_.volume = vol;
        settingsStore_.save(settings_);
    } else if (action == "setMuted") {
        const bool muted = payload.value("muted", false);
        audio_.setMuted(muted);
        std::scoped_lock lock(settingsMutex_);
        settings_.muted = muted;
        settingsStore_.save(settings_);
    } else if (action == "setAudioDsp") {
        handleSetAudioDsp(payload);
    } else if (action == "toggleShuffle") {
        queue_.setShuffle(!queue_.shuffle());
        emitQueueState();
        persistQueueState();
        postTask([this]() { persistPlaybackState(); });
    } else if (action == "cycleRepeat") {
        const auto cur = queue_.repeat();
        core::RepeatMode nextMode = core::RepeatMode::Off;
        if (cur == core::RepeatMode::Off) nextMode = core::RepeatMode::All;
        else if (cur == core::RepeatMode::All) nextMode = core::RepeatMode::One;
        queue_.setRepeat(nextMode);
        emitQueueState();
        persistQueueState();
        postTask([this]() { persistPlaybackState(); });
    } else if (action == "jumpQueue") {
        const size_t idx = payload.value("index", size_t{0});
        postTask([this, idx]() {
            if (auto t = queue_.jumpTo(idx)) {
                {
                    std::scoped_lock lock(activeTrackMutex_);
                    pendingRestoreTrackId_ = 0;
                    pendingRestorePosSec_ = 0.0;
                }
                playTrackObject(*t);
                emitQueueState();
                persistQueueState();
                postTask([this]() { maybeRefillWaveQueue(); });
            }
        });
    } else if (action == "removeQueue") {
        const size_t idx = payload.value("index", size_t{0});
        queue_.removeAt(idx);
        emitQueueState();
        persistQueueState();
        postTask([this]() { persistPlaybackState(); });
    } else if (action == "reorderQueue") {
        const size_t fromIdx = payload.value("fromIndex", size_t{0});
        const size_t toIdx = payload.value("toIndex", size_t{0});
        if (queue_.moveItem(fromIdx, toIdx)) {
            emitQueueState();
            persistQueueState();
            postTask([this]() { persistPlaybackState(); });
        }
    } else if (action == "clearQueue") {
        audio_.stop();
        queue_.clear();
        {
            std::scoped_lock lock(activeTrackMutex_);
            activeTrack_.reset();
            activeContext_ = PlaybackContext{};
            lastExtState_ = audio::PlaybackState::Idle;
            lastExtTrackId_ = 0;
            pendingRestoreTrackId_ = 0;
            pendingRestorePosSec_ = 0.0;
            pushDiscordPresenceLocked(std::nullopt, audio::PlaybackState::Idle, 0.0, 0.0);
        }
        sessionStore_.clearPlaybackState();
        SmtcStateFn stFn;
        {
            std::scoped_lock lock(cbMutex_);
            stFn = smtcState_;
        }
        if (stFn) stFn(false, false, 0.0, 0.0);
        emitQueueState();
        persistQueueState();
        emit("nowPlaying", {{"track", nullptr}, {"context", nullptr}});
    } else if (action == "enqueueNext") {
        const int64_t id = payload.value("id", int64_t{0});
        if (id > 0) {
            postTask([this, id, payload]() {
                core::Track t;
                if (auto cached = scClient_.getCachedTrack(id)) {
                    t = *cached;
                } else {
                    t.id = id;
                    t.title = payload.value("title", "");
                    t.artistName = payload.value("artistName", "");
                    t.artistId = payload.value("artistId", int64_t{0});
                    t.artworkUrl = payload.value("artworkUrl", "");
                    t.waveformUrl = payload.value("waveformUrl", "");
                    t.permalinkUrl = payload.value("permalinkUrl", "");
                    t.durationMs = payload.value("durationMs", int64_t{0});
                    t.liked = payload.value("liked", false);
                }
                queue_.enqueueNext(t);
                emitQueueState();
                persistQueueState();
                emitToast("info", settings().language == "ru" ? "Добавлено следующим в очередь" : "Added to play next");
            });
        }
    } else if (action == "toggleLike") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        const bool like = payload.value("like", true);
        const int64_t seq = payload.value("seq", int64_t{0});
        if (trackId > 0) {
            postTask([this, trackId, like, seq]() { handleToggleLike(trackId, like, seq); });
        }
    } else if (action == "toggleFollowArtist") {
        const int64_t artistId = payload.value("userId", payload.value("artistId", int64_t{0}));
        const bool follow = payload.value("follow", true);
        if (artistId > 0) {
            postTask([this, artistId, follow]() { handleToggleFollow(artistId, follow); });
        }
    } else if (action == "toggleFollow") {
        const int64_t artistId = payload.value("artistId", payload.value("userId", int64_t{0}));
        const bool follow = payload.value("follow", true);
        if (artistId > 0) {
            postTask([this, artistId, follow]() { handleToggleFollow(artistId, follow); });
        }
    } else if (action == "toggleRepost") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        const bool repost = payload.value("repost", true);
        if (trackId > 0) {
            postTask([this, trackId, repost]() { handleToggleRepost(trackId, repost); });
        }
    } else if (action == "dislikeTrack") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        const bool disliked = payload.value("disliked", true);
        if (trackId > 0) {
            postTask([this, trackId, disliked]() { handleDislikeTrack(trackId, disliked); });
        }
    } else if (action == "loadDislikedTracks") {
        postTask([this]() { handleLoadDislikedTracks(); });
    } else if (action == "loadImagePalette") {
        const std::string url = payload.value("url", "");
        if (!url.empty()) {
            postTask([this, url]() { handleLoadImagePalette(url); });
        }
    } else if (action == "clearDisliked") {
        postTask([this]() { handleClearDisliked(); });
    } else if (action == "postComment") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        const std::string body = payload.value("body", "");
        const int64_t timestampMs = payload.value("timestampMs", int64_t{-1});
        if (trackId > 0 && !body.empty()) {
            postTask([this, trackId, body, timestampMs]() { handlePostComment(trackId, body, timestampMs); });
        }
    } else if (action == "deleteComment") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        const int64_t commentId = payload.value("commentId", int64_t{0});
        if (trackId > 0 && commentId > 0) {
            postTask([this, trackId, commentId]() { handleDeleteComment(trackId, commentId); });
        }
    } else if (action == "createPlaylist") {
        const std::string title = payload.value("title", "");
        const bool isPublic = payload.value("isPublic", true);
        const int64_t initialTrackId = payload.value("trackId", int64_t{0});
        if (!title.empty()) {
            postTask([this, title, isPublic, initialTrackId]() { handleCreatePlaylist(title, isPublic, initialTrackId); });
        }
    } else if (action == "addTrackToPlaylist") {
        const int64_t playlistId = payload.value("playlistId", int64_t{0});
        const int64_t trackId = payload.value("trackId", int64_t{0});
        if (playlistId > 0 && trackId > 0) {
            postTask([this, playlistId, trackId]() { handleModifyPlaylistTrack(playlistId, trackId, true); });
        }
    } else if (action == "removeTrackFromPlaylist") {
        const int64_t playlistId = payload.value("playlistId", int64_t{0});
        const int64_t trackId = payload.value("trackId", int64_t{0});
        if (playlistId > 0 && trackId > 0) {
            postTask([this, playlistId, trackId]() { handleModifyPlaylistTrack(playlistId, trackId, false); });
        }
    } else if (action == "deletePlaylist") {
        const int64_t playlistId = payload.value("playlistId", int64_t{0});
        if (playlistId > 0) {
            postTask([this, playlistId]() { handleDeletePlaylist(playlistId); });
        }
    } else if (action == "saveOffline") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        if (trackId > 0) {
            postTask([this, trackId]() { handleSaveOffline(trackId); });
        }
    } else if (action == "removeOffline") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        if (trackId > 0) {
            postTask([this, trackId]() { handleRemoveOffline(trackId); });
        }
    } else if (action == "loadOffline") {
        postTask([this]() { handleLoadOffline(); });
    } else if (action == "exportTrack") {
        const int64_t trackId = payload.value("trackId", int64_t{0});
        if (trackId > 0) {
            postTask([this, trackId]() { handleExportTrack(trackId); });
        }
    } else if (action == "loadStats") {
        postTask([this]() { handleLoadStats(); });
    } else if (action == "clearStats") {
        postTask([this]() { handleClearStats(); });
    } else if (action == "togglePinPlaylist") {
        const bool pinned = payload.value("pinned", true);
        if (payload.contains("playlist") && payload["playlist"].is_object()) {
            const auto& pj = payload["playlist"];
            core::Playlist pl;
            pl.id = pj.value("id", int64_t{0});
            pl.urn = pj.value("urn", std::string{});
            pl.title = pj.value("title", std::string{});
            pl.shortTitle = pj.value("shortTitle", std::string{});
            pl.description = pj.value("description", std::string{});
            pl.artworkUrl = pj.value("artworkUrl", std::string{});
            pl.permalinkUrl = pj.value("permalinkUrl", std::string{});
            pl.creatorName = pj.value("creatorName", std::string{});
            pl.creatorId = pj.value("creatorId", int64_t{0});
            pl.trackingFeatureName = pj.value("trackingFeatureName", std::string{});
            pl.isAlbum = pj.value("isAlbum", false);
            pl.isMix = pj.value("isMix", false);
            pl.isPublic = pj.value("isPublic", true);
            pl.trackCount = pj.value("trackCount", 0);
            pl.durationMs = pj.value("durationMs", int64_t{0});
            postTask([this, pl = std::move(pl), pinned]() {
                if (sessionStore_.setPlaylistPinned(pl, pinned)) {
                    const auto list = sessionStore_.loadPinnedPlaylists();
                    nlohmann::json arr = nlohmann::json::array();
                    for (const auto& item : list) {
                        arr.push_back(core::playlistToJson(item, false));
                    }
                    emit("pinnedPlaylistsUpdated", {{"playlists", std::move(arr)}});
                    const bool ru = (settings().language == "ru");
                    emitToast("info", pinned ? (ru ? "Плейлист закреплён" : "Playlist pinned")
                                             : (ru ? "Плейлист откреплён" : "Playlist unpinned"));
                }
            });
        }
    } else if (action == "resolveUrl") {
        const std::string url = payload.value("url", "");
        if (!url.empty()) {
            postTask([this, url]() { handleResolveUrl(url); });
        }
    } else if (action == "fetchUserLikes") {
        const std::string target = payload.value("target", "");
        if (!target.empty()) {
            postTask([this, target]() { handleFetchUserLikes(target); });
        }
    } else if (action == "pasteCopiedLikes") {
        std::vector<int64_t> ids;
        if (payload.contains("trackIds") && payload["trackIds"].is_array()) {
            for (const auto& v : payload["trackIds"]) {
                if (v.is_number_integer()) {
                    const int64_t tid = v.get<int64_t>();
                    if (tid > 0) ids.push_back(tid);
                }
            }
        }
        postTask([this, ids = std::move(ids)]() { handlePasteCopiedLikes(ids); });
    } else if (action == "cancelPasteLikes") {
        pasteLikesCancel_.store(true);
    } else if (action == "updateSettings") {
        handleUpdateSettings(payload);
    } else if (action == "checkUpdates") {
        postTask([this]() { handleCheckUpdates(false); });
    } else if (action == "installUpdate") {
        postTask([this]() { handleInstallUpdate(); });
    } else if (action == "refreshOnline") {
        postTask([this]() { handlePulsePing(true, true); });
    } else if (action == "loadChangelog") {
        const bool force = payload.value("force", false);
        postTask([this, force]() { handleLoadChangelog(force); });
    } else if (action == "clearCache") {
        postTask([this]() {
            cache_.clear();
            emit("cacheStats", {{"bytes", cache_.totalBytes()}});
            emitToast("info", settings().language == "ru" ? "Кэш очищен" : "Cache cleared");
        });
    } else if (action == "openExternal") {
        const std::string url = payload.value("url", "");
        if (!url.empty()) {
            OpenExternalFn fn;
            {
                std::scoped_lock lock(cbMutex_);
                fn = openExternal_;
            }
            if (fn) fn(url);
        }
    } else if (action == "openLocalFilePicker") {
        PickFilesFn fn;
        {
            std::scoped_lock lock(cbMutex_);
            fn = pickFiles_;
        }
        if (fn) fn();
    } else if (action == "registerOpenWith") {
        postTask([this]() {
            const bool ok = platform::registerOpenWithHandler();
            const bool ru = (settings().language == "ru");
            emitToast(
                ok ? "info" : "error",
                ok ? (ru ? "Soundline добавлен в меню «Открыть с помощью» Windows" : "Soundline registered in Windows Open With")
                   : (ru ? "Не удалось зарегистрировать в Windows" : "Failed to register Open With"));
        });
    } else if (action == "copyText") {
        const std::string text = payload.value("text", "");
        if (!text.empty()) {
            CopyTextFn fn;
            {
                std::scoped_lock lock(cbMutex_);
                fn = copyText_;
            }
            if (fn) fn(text);
            if (payload.value("notify", true)) {
                emitToast("info", settings().language == "ru" ? "Ссылка скопирована" : "Link copied");
            }
        }
    } else if (action == "winMinimize" || action == "winToggleMaximize" ||
               action == "winClose" || action == "winStartDrag" ||
               action == "winResizeTop" || action == "winResizeLeft" ||
               action == "winResizeRight" || action == "winResizeBottom" ||
               action == "winResizeTopLeft" || action == "winResizeTopRight" ||
               action == "winResizeBottomLeft" || action == "winResizeBottomRight" ||
               action == "toggleMiniMode" || action == "exitApp") {
        WindowCmdFn fn;
        {
            std::scoped_lock lock(cbMutex_);
            fn = windowCmd_;
        }
        if (fn) fn(action);
    }
}

bool AppController::isRejectedOAuthToken(std::string_view token) const {
    if (token.empty()) {
        return false;
    }
    std::scoped_lock lock(rejectedTokenMutex_);
    return !lastRejectedToken_.empty() && lastRejectedToken_ == token;
}

void AppController::requestSilentAuthRefreshAsync(bool forceSigninProbe) {
    if (shuttingDown_.load() || explicitSignOut_.load()) {
        return;
    }
    const int64_t nowSec = std::chrono::duration_cast<std::chrono::seconds>(
                               std::chrono::system_clock::now().time_since_epoch())
                               .count();
    if (silentAuthRefreshBusy_.load()) {
        return;
    }
    const int64_t lastSec = lastSilentRefreshAttemptSec_.load();
    if (!forceSigninProbe && lastSec > 0 && (nowSec - lastSec) < 20) {
        return;
    }
    SilentAuthRefreshFn fn;
    {
        std::scoped_lock lock(cbMutex_);
        fn = silentAuthRefresh_;
    }
    if (!fn) {
        return;
    }
    lastSilentRefreshAttemptSec_.store(nowSec);
    silentAuthRefreshBusy_.store(true);
    fn(forceSigninProbe);
}

void AppController::onAuthSuccess(const std::string& oauthToken, const std::string& clientId) {
    emit("authModalState", {{"open", false}});
    if (oauthToken.empty()) {
        return;
    }
    explicitSignOut_.store(false);
    sessionRestorePending_.store(false);
    silentAuthRefreshBusy_.store(false);
    autoLoginModalOpenedThisEpisode_.store(false);
    {
        std::scoped_lock lock(rejectedTokenMutex_);
        lastRejectedToken_.clear();
    }
    scClient_.setSession(oauthToken, clientId);
    postTask([this, attemptedToken = oauthToken]() {
        (void)scClient_.ensureClientId(false);
        std::string err;
        auto me = scClient_.fetchMe(&err);
        if (me) {
            {
                std::scoped_lock lock(userMutex_);
                currentUser_ = me;
            }
            emitAuthState();
            emitToast("info", settings().language == "ru" ? "Аккаунт SoundCloud подключён" : "Signed in to SoundCloud");

            postTask([this]() {
                scClient_.refreshLikedIds();
                scClient_.refreshFollowedIds();
                scClient_.refreshRepostedIds();
                emit("likedIdsSynced", {{"ids", scClient_.likedTrackIdsSnapshot()}});
                syncTasteAndEmit(true);
                handleDiscover(true);
            });
        } else {
            if (err == "Session expired") {
                {
                    std::scoped_lock lock(rejectedTokenMutex_);
                    lastRejectedToken_ = attemptedToken;
                }
                scClient_.clearExpiredToken();
                {
                    std::scoped_lock lock(userMutex_);
                    currentUser_.reset();
                }
                emitAuthState();
            }
            emitToast("error", err.empty() ? "Failed to verify SoundCloud session" : err);
        }
    });
}

void AppController::onBridgeTokenRefreshed(const std::string& oauthToken) {
    if (explicitSignOut_.load() || shuttingDown_.load() || oauthToken.empty()) {
        return;
    }
    if (soundcloud::SoundCloudClient::isJwtTokenExpired(oauthToken)) {
        return;
    }
    if (isRejectedOAuthToken(oauthToken)) {
        return;
    }
    const bool sameToken = (oauthToken == scClient_.oauthToken());
    bool hasUser = false;
    {
        std::scoped_lock lock(userMutex_);
        hasUser = currentUser_.has_value();
    }
    if (sameToken && hasUser) {
        silentAuthRefreshBusy_.store(false);
        return;
    }
    if (!sameToken) {
        scClient_.setSession(oauthToken, {});
    }
    silentAuthRefreshBusy_.store(false);
    autoLoginModalOpenedThisEpisode_.store(false);
    sessionRestorePending_.store(true);
    tryRecoverSessionAsync();
}

void AppController::onSilentAuthRefreshFailed(bool confirmedSignedOut) {
    silentAuthRefreshBusy_.store(false);
    if (shuttingDown_.load() || explicitSignOut_.load()) {
        return;
    }
    sessionRestorePending_.store(true);
    if (!confirmedSignedOut) {
        return;
    }
    bool hadUser = false;
    {
        std::scoped_lock lock(userMutex_);
        hadUser = currentUser_.has_value();
        currentUser_.reset();
    }
    if (hadUser) {
        emitAuthState();
    }
    if (scClient_.hadAccount() && !autoLoginModalOpenedThisEpisode_.exchange(true)) {
        emit("authModalState", {{"open", true}});
        const bool ru = (settings().language == "ru");
        emitToast("info", ru
            ? "Сессия SoundCloud истекла — открываю окно входа"
            : "SoundCloud session expired — opening sign-in");
        OpenAuthFn fn;
        {
            std::scoped_lock lock(cbMutex_);
            fn = openAuth_;
        }
        if (fn) {
            fn("https://soundcloud.com/signin");
        }
    }
}

void AppController::tryRecoverSessionAsync() {
    if (shuttingDown_.load() || explicitSignOut_.load() || !scClient_.hasAuthToken()) {
        return;
    }
    if (authRecoveryBusy_.exchange(true)) {
        return;
    }
    postTask([this]() {
        struct BusyReset {
            std::atomic<bool>& flag;
            ~BusyReset() { flag.store(false); }
        } resetGuard{authRecoveryBusy_};

        if (shuttingDown_.load() || explicitSignOut_.load() || !scClient_.hasAuthToken()) {
            return;
        }
        const std::string attemptedToken = scClient_.oauthToken();
        if (soundcloud::SoundCloudClient::isJwtTokenExpired(attemptedToken)) {
            {
                std::scoped_lock lock(rejectedTokenMutex_);
                lastRejectedToken_ = attemptedToken;
            }
            scClient_.clearExpiredToken();
            sessionRestorePending_.store(true);
            requestSilentAuthRefreshAsync(false);
            return;
        }
        (void)scClient_.ensureClientId(false);
        std::string err;
        auto me = scClient_.fetchMe(&err);
        if (me) {
            sessionRestorePending_.store(false);
            silentAuthRefreshBusy_.store(false);
            autoLoginModalOpenedThisEpisode_.store(false);
            {
                std::scoped_lock lock(rejectedTokenMutex_);
                lastRejectedToken_.clear();
            }
            {
                std::scoped_lock lock(userMutex_);
                currentUser_ = me;
            }
            emitAuthState();
            scClient_.refreshLikedIds();
            scClient_.refreshFollowedArtistIds();
            scClient_.refreshRepostedTrackIds();
            emit("likedIdsSynced", {{"ids", scClient_.likedTrackIdsSnapshot()}});
            emit("socialIdsSynced", {
                {"followedArtistIds", scClient_.followedArtistIdsSnapshot()},
                {"repostedTrackIds", scClient_.repostedTrackIdsSnapshot()},
            });
            syncTasteAndEmit(true);
            handleDiscover(false);
        } else if (err == "Session expired") {
            {
                std::scoped_lock lock(rejectedTokenMutex_);
                lastRejectedToken_ = attemptedToken;
            }
            sessionRestorePending_.store(true);
            scClient_.clearExpiredToken();
            requestSilentAuthRefreshAsync(false);
        }
    });
}

void AppController::onAuthCancelled() {
    emit("authModalState", {{"open", false}});
}

void AppController::onMediaAction(platform::MediaAction action) {
    switch (action) {
        case platform::MediaAction::PlayPause: {
            const auto p = audio_.progress();
            if (p.state == audio::PlaybackState::Playing || p.state == audio::PlaybackState::Buffering) {
                audio_.pause();
            } else if (p.state == audio::PlaybackState::Paused) {
                audio_.resume();
            } else {
                postTask([this]() { playCurrentInQueue(); });
            }
            break;
        }
        case platform::MediaAction::Next:
            postTask([this]() {
                if (auto next = queue_.next(true)) {
                    playTrackObject(*next);
                    emitQueueState();
                }
            });
            break;
        case platform::MediaAction::Previous:
            postTask([this]() {
                if (auto prev = queue_.previous()) {
                    playTrackObject(*prev);
                    emitQueueState();
                }
            });
            break;
        case platform::MediaAction::Stop:
            audio_.stop();
            {
                std::scoped_lock lock(activeTrackMutex_);
                activeTrack_.reset();
                lastExtState_ = audio::PlaybackState::Idle;
                pushDiscordPresenceLocked(std::nullopt, audio::PlaybackState::Idle, 0.0, 0.0);
            }
            break;
        case platform::MediaAction::LikeCurrent:
            postTask([this]() {
                std::optional<core::Track> tr;
                {
                    std::scoped_lock lock(activeTrackMutex_);
                    tr = activeTrack_;
                }
                if (tr && tr->id > 0) {
                    handleToggleLike(tr->id, !tr->liked);
                }
            });
            break;
        case platform::MediaAction::ToggleMiniPlayer: {
            WindowCmdFn fn;
            {
                std::scoped_lock lock(cbMutex_);
                fn = windowCmd_;
            }
            if (fn) fn("toggleMiniMode");
            break;
        }
    }
}

void AppController::onNavAction(std::string_view direction) {
    emit("navAction", {{"dir", direction}});
}

void AppController::onWindowMaximizedChanged(bool maximized) {
    emit("windowState", {{"maximized", maximized}});
}

void AppController::onWindowVisibilityChanged(bool visible) {
    const bool prev = uiWindowVisible_.exchange(visible, std::memory_order_relaxed);
    if (prev != visible) {
        emit("windowVisibility", {{"visible", visible}});
    }
}

void AppController::onMiniModeChanged(bool miniMode) {
    emit("miniModeUpdated", {{"miniMode", miniMode}});
}

void AppController::handleBootstrap() {
    if (queue_.snapshot().tracks.empty()) {
        const auto savedQ = sessionStore_.loadQueue();
        if (!savedQ.tracks.empty()) {
            queue_.setQueue(savedQ.tracks, savedQ.currentIndex);
            queue_.setShuffle(savedQ.shuffle);
            queue_.setRepeat(savedQ.repeat);
            {
                std::scoped_lock lock(activeTrackMutex_);
                activeContext_ = PlaybackContext{
                    savedQ.contextKind,
                    savedQ.contextId,
                    savedQ.contextUrn,
                    savedQ.contextTitle,
                    savedQ.contextPermalinkUrl,
                };
                if (auto cur = queue_.current()) {
                    activeTrack_ = *cur;
                    lastExtTrackId_ = cur->id;
                    lastExtState_ = audio::PlaybackState::Paused;
                }
            }
        }
    }

    const auto s = settings();
    nlohmann::json devArr = nlohmann::json::array();
    for (const auto& d : audio_.enumerateDevices()) {
        devArr.push_back({{"id", d.id}, {"name", d.name}, {"isDefault", d.isDefault}});
    }
    nlohmann::json pinnedArr = nlohmann::json::array();
    for (const auto& pl : sessionStore_.loadPinnedPlaylists()) {
        pinnedArr.push_back(core::playlistToJson(pl, false));
    }

    emit("bootstrap", {
        {"user", nullptr},
        {"settings", {
            {"volume", s.volume},
            {"muted", s.muted},
            {"boostPercent", s.boostPercent},
            {"eqPreset", s.eqPreset},
            {"eqBands", s.eqBandsDb},
            {"playbackSpeed", s.playbackSpeed},
            {"preservePitch", s.preservePitch},
            {"reverbPercent", s.reverbPercent},
            {"normalizeVolume", s.normalizeVolume},
            {"crossfadeSeconds", s.crossfadeSeconds},
            {"audioDeviceId", s.audioDeviceId},
            {"language", s.language},
            {"theme", s.theme},
            {"iconPack", s.iconPack},
            {"fontFamily", s.fontFamily},
            {"customFontName", s.customFontName},
            {"fpsLimit", s.fpsLimit},
            {"reduceAnimations", s.reduceAnimations},
            {"cacheMaxMb", s.cacheMaxMb},
            {"globalMediaKeys", s.globalMediaKeys},
            {"minimizeToTray", s.minimizeToTray},
            {"customHotkeysEnabled", s.customHotkeysEnabled},
            {"hkPlayPause", s.hkPlayPause},
            {"hkNext", s.hkNext},
            {"hkPrev", s.hkPrev},
            {"hkLike", s.hkLike},
            {"hkMiniMode", s.hkMiniMode},
            {"discordRpc", s.discordRpc},
            {"discordClientId", s.discordClientId},
            {"discordStatusMode", s.discordStatusMode},
            {"discordUseCustomText", s.discordUseCustomText},
            {"discordCustomDetails", s.discordCustomDetails},
            {"discordCustomState", s.discordCustomState},
            {"discordShowArtwork", s.discordShowArtwork},
            {"discordShowTimestamps", s.discordShowTimestamps},
            {"discordShowButton", s.discordShowButton},
            {"autoCheckUpdates", s.autoCheckUpdates},
            {"autoInstallUpdates", s.autoInstallUpdates},
            {"shareOnlinePresence", s.shareOnlinePresence},
            {"streamOverlayEnabled", s.streamOverlayEnabled},
            {"streamOverlayPort", s.streamOverlayPort},
            {"streamOverlayRunning", overlayServer_.isRunning()},
            {"networkMode", s.networkMode},
            {"customProxy", s.customProxy},
            {"tasteUseLikes", s.tasteUseLikes},
            {"tasteUseHistory", s.tasteUseHistory},
            {"tasteUseStats", s.tasteUseStats},
            {"tasteUseMixes", s.tasteUseMixes},
            {"waveMinPlays", s.waveMinPlays},
        }},
        {"appVersion", SOUNDLINE_VERSION},
        {"appCommit", SOUNDLINE_COMMIT_SHA},
        {"audioDevices", std::move(devArr)},
        {"pinnedPlaylists", std::move(pinnedArr)},
        {"cacheBytes", cache_.totalBytes()},
        {"dislikedIds", scClient_.dislikedTrackIdsSnapshot()},
        {"dislikedCount", scClient_.dislikedTracksCount()},
    });

    emitNetworkStatus(bypassProxy_.status());
    {
        std::scoped_lock lock(activeTrackMutex_);
        pushDiscordPresenceLocked(activeTrack_, lastExtState_, 0.0, 0.0);
    }

    restorePlaybackState();
    bootstrapped_.store(true);
    {
        std::vector<std::string> startupFiles;
        {
            std::scoped_lock lock(startupFilesMutex_);
            startupFiles.swap(pendingStartupFiles_);
        }
        if (!startupFiles.empty()) {
            handleOpenLocalFiles(startupFiles, true);
        }
    }
    handleLoadOffline();
    handleLoadStats();
    emitCustomMixesState();
    emitTasteProfileState(scClient_.currentTasteProfile());
    postTask([this]() { ensureBackgroundTasteSyncScheduled(); });
    postTask([this]() { (void)bypassProxy_.runConnectivityCheck(); });
    postTask([this]() {
        std::this_thread::sleep_for(std::chrono::milliseconds(800));
        platform::cleanupStaleUpdateFiles();
    });
    if (s.autoCheckUpdates) {
        postTask([this]() { handleCheckUpdates(true); });
    }
    postTask([this]() { handlePulsePing(true); });

    (void)scClient_.ensureClientId(false);
    if (scClient_.hasAuthToken()) {
        const std::string bootToken = scClient_.oauthToken();
        if (soundcloud::SoundCloudClient::isJwtTokenExpired(bootToken)) {
            {
                std::scoped_lock lock(rejectedTokenMutex_);
                lastRejectedToken_ = bootToken;
            }
            sessionRestorePending_.store(true);
            scClient_.clearExpiredToken();
            requestSilentAuthRefreshAsync(false);
            handleDiscover(false);
        } else {
            std::string err;
            auto me = scClient_.fetchMe(&err);
            if (me) {
                {
                    std::scoped_lock lock(userMutex_);
                    currentUser_ = me;
                }
                emitAuthState();
                scClient_.refreshLikedIds();
                scClient_.refreshFollowedArtistIds();
                scClient_.refreshRepostedTrackIds();
                emit("likedIdsSynced", {{"ids", scClient_.likedTrackIdsSnapshot()}});
                emit("socialIdsSynced", {
                    {"followedArtistIds", scClient_.followedArtistIdsSnapshot()},
                    {"repostedTrackIds", scClient_.repostedTrackIdsSnapshot()},
                });
                {
                    std::optional<core::Track> restored;
                    {
                        std::scoped_lock lock(activeTrackMutex_);
                        if (activeTrack_) {
                            activeTrack_->liked = scClient_.isTrackLikedLocal(activeTrack_->id);
                            activeTrack_->reposted = scClient_.isTrackRepostedLocal(activeTrack_->id);
                            restored = activeTrack_;
                        }
                    }
                    if (restored) {
                        emit("likeUpdated", {{"trackId", restored->id}, {"liked", restored->liked}, {"track", core::trackToJson(*restored)}});
                        emit("repostUpdated", {{"trackId", restored->id}, {"reposted", restored->reposted}});
                    }
                }
                if (soundcloud::SoundCloudClient::isJwtTokenExpiringSoon(bootToken, 600)) {
                    requestSilentAuthRefreshAsync(false);
                }
                handleDiscover(false);
            } else if (err == "Session expired") {
                {
                    std::scoped_lock lock(rejectedTokenMutex_);
                    lastRejectedToken_ = bootToken;
                }
                sessionRestorePending_.store(true);
                scClient_.clearExpiredToken();
                requestSilentAuthRefreshAsync(false);
                handleDiscover(false);
            } else {
                sessionRestorePending_.store(true);
                handleDiscover(false);
            }
        }
    } else if (scClient_.hadAccount() && !explicitSignOut_.load()) {
        sessionRestorePending_.store(true);
        requestSilentAuthRefreshAsync(false);
        handleDiscover(false);
    } else {
        handleDiscover(false);
    }
    if (scClient_.isTasteRefreshDue(soundcloud::SoundCloudClient::kTasteRefreshIntervalSec)) {
        syncTasteAndEmit(true);
    } else if (scClient_.currentTasteProfile().artistNames.empty()) {
        syncTasteAndEmit(false);
    }
}

void AppController::emitAuthState() {
    nlohmann::json userJson = nullptr;
    {
        std::scoped_lock lock(userMutex_);
        if (currentUser_) {
            userJson = core::userToJson(*currentUser_);
        }
    }
    emit("authUpdated", {{"user", userJson}});
}

void AppController::handleDiscover(bool forceRefresh) {
    const auto data = scClient_.fetchDiscover(forceRefresh);
    nlohmann::json sections = nlohmann::json::array();
    for (const auto& sec : data.mixSections) {
        sections.push_back(core::mixSectionToJson(sec));
    }
    nlohmann::json charts = nlohmann::json::array();
    for (const auto& t : data.chartTracks) {
        charts.push_back(core::trackToJson(t));
    }
    emit("discoverLoaded", {
        {"sections", std::move(sections)},
        {"charts", std::move(charts)},
        {"error", data.error},
    });
    handleHistory();
    handleRecentMixes();
}

void AppController::handleStream(const std::string& nextHref, bool forceRefresh) {
    std::string err;
    const auto fc = scClient_.fetchStream(nextHref, &err, forceRefresh);
    nlohmann::json tracks = nlohmann::json::array();
    for (const auto& t : fc.tracks) {
        tracks.push_back(core::trackToJson(t));
    }
    nlohmann::json playlists = nlohmann::json::array();
    for (const auto& p : fc.playlists) {
        playlists.push_back(core::playlistToJson(p, false));
    }
    emit("streamLoaded", {
        {"tracks", std::move(tracks)},
        {"playlists", std::move(playlists)},
        {"nextHref", fc.nextHref},
        {"append", !nextHref.empty()},
        {"error", err},
    });
}

void AppController::handleLoadWave(
    bool append,
    int64_t seedTrackId,
    bool forceRefresh,
    const std::vector<int64_t>& uiExcludeIds) {
    std::vector<int64_t> excludeIds;
    {
        std::scoped_lock lock(waveMutex_);
        if (!append) {
            for (int64_t id : uiExcludeIds) {
                if (id > 0 && std::find(waveRecentHistory_.begin(), waveRecentHistory_.end(), id) == waveRecentHistory_.end()) {
                    waveRecentHistory_.push_back(id);
                }
            }
            while (waveRecentHistory_.size() > 75) {
                waveRecentHistory_.pop_front();
            }
            excludeIds.assign(waveRecentHistory_.begin(), waveRecentHistory_.end());
            waveSeenIds_.clear();
            waveSeenIds_.insert(waveRecentHistory_.begin(), waveRecentHistory_.end());
        } else {
            excludeIds.assign(waveSeenIds_.begin(), waveSeenIds_.end());
        }
    }

    int64_t effectiveSeed = seedTrackId;
    if (effectiveSeed <= 0) {
        std::scoped_lock lock(activeTrackMutex_);
        if (activeTrack_) effectiveSeed = activeTrack_->id;
    }

    auto batch = scClient_.fetchWaveBatch(excludeIds, effectiveSeed, nullptr, forceRefresh);
    if (!append && batch.tracks.size() < 10 && excludeIds.size() > uiExcludeIds.size()) {
        // Pool exhausted under 75-track exclusion window -> relax to exclude only currently displayed tracks
        batch = scClient_.fetchWaveBatch(uiExcludeIds, effectiveSeed, nullptr, true);
        std::scoped_lock lock(waveMutex_);
        waveRecentHistory_.clear();
    }
    {
        std::scoped_lock lock(waveMutex_);
        for (const auto& t : batch.tracks) {
            waveSeenIds_.insert(t.id);
            if (!append) {
                waveRecentHistory_.push_back(t.id);
                while (waveRecentHistory_.size() > 75) {
                    waveRecentHistory_.pop_front();
                }
            }
        }
    }

    nlohmann::json tracks = nlohmann::json::array();
    for (const auto& t : batch.tracks) {
        tracks.push_back(core::trackToJson(t));
    }
    emit("waveLoaded", {
        {"tracks", std::move(tracks)},
        {"basis", batch.basis},
        {"tasteArtists", batch.tasteArtists},
        {"tasteGenres", batch.tasteGenres},
        {"append", append},
        {"error", batch.error},
    });
    emitTasteProfileState(scClient_.currentTasteProfile());
}

void AppController::handleStartWave(int64_t seedTrackId) {
    {
        std::scoped_lock lock(waveMutex_);
        waveSeenIds_.clear();
    }

    int64_t effectiveSeed = seedTrackId;
    if (effectiveSeed <= 0) {
        std::scoped_lock lock(activeTrackMutex_);
        if (activeTrack_) effectiveSeed = activeTrack_->id;
    }

    const auto batch = scClient_.fetchWaveBatch({}, effectiveSeed, nullptr, true);
    if (batch.tracks.empty()) {
        emit("waveLoaded", {
            {"tracks", nlohmann::json::array()},
            {"basis", batch.basis},
            {"tasteArtists", batch.tasteArtists},
            {"tasteGenres", batch.tasteGenres},
            {"append", false},
            {"error", batch.error},
        });
        emitTasteProfileState(scClient_.currentTasteProfile());
        return;
    }

    {
        std::scoped_lock lock(waveMutex_);
        for (const auto& t : batch.tracks) {
            waveSeenIds_.insert(t.id);
            waveRecentHistory_.push_back(t.id);
            while (waveRecentHistory_.size() > 75) {
                waveRecentHistory_.pop_front();
            }
        }
    }

    nlohmann::json tracksJson = nlohmann::json::array();
    for (const auto& t : batch.tracks) {
        tracksJson.push_back(core::trackToJson(t));
    }

    PlaybackContext ctx;
    ctx.kind = "wave";
    ctx.title = "Моя волна";
    {
        std::scoped_lock lock(activeTrackMutex_);
        activeContext_ = std::move(ctx);
    }
    queue_.setQueue(batch.tracks, 0);
    emit("waveLoaded", {
        {"tracks", std::move(tracksJson)},
        {"basis", batch.basis},
        {"tasteArtists", batch.tasteArtists},
        {"tasteGenres", batch.tasteGenres},
        {"append", false},
        {"error", batch.error},
    });
    emitTasteProfileState(scClient_.currentTasteProfile());
    emitQueueState();
    playCurrentInQueue();
}

void AppController::maybeRefillWaveQueue() {
    if (shuttingDown_.load()) return;

    int64_t seedTrackId = 0;
    {
        std::scoped_lock lock(activeTrackMutex_);
        if (activeContext_.kind != "wave") return;
        if (activeTrack_) seedTrackId = activeTrack_->id;
    }

    if (queue_.remainingCount() > 4) return;
    if (waveRefillBusy_.exchange(true)) return;

    std::vector<int64_t> excludeIds;
    {
        std::scoped_lock lock(waveMutex_);
        excludeIds.assign(waveSeenIds_.begin(), waveSeenIds_.end());
    }
    for (const auto& qt : queue_.snapshot().tracks) {
        excludeIds.push_back(qt.id);
    }

    const auto batch = scClient_.fetchWaveBatch(excludeIds, seedTrackId);
    waveRefillBusy_.store(false);

    if (shuttingDown_.load() || batch.tracks.empty()) return;

    {
        std::scoped_lock lock(activeTrackMutex_);
        if (activeContext_.kind != "wave") return;
    }

    const auto appended = queue_.appendBatch(batch.tracks);
    if (appended.empty()) return;

    {
        std::scoped_lock lock(waveMutex_);
        for (const auto& t : appended) {
            waveSeenIds_.insert(t.id);
        }
    }

    nlohmann::json tracksJson = nlohmann::json::array();
    for (const auto& t : appended) {
        tracksJson.push_back(core::trackToJson(t));
    }

    emitQueueState();
    emit("waveLoaded", {
        {"tracks", std::move(tracksJson)},
        {"basis", batch.basis},
        {"append", true},
        {"error", ""},
    });
}

void AppController::handleLikes(const std::string& nextHref) {
    std::string err;
    const auto fc = scClient_.fetchLikes(nextHref, &err);
    nlohmann::json tracks = nlohmann::json::array();
    for (const auto& t : fc.tracks) {
        tracks.push_back(core::trackToJson(t));
    }
    if (nextHref.empty() && err.empty()) {
        emit("likedIdsSynced", {{"ids", scClient_.likedTrackIdsSnapshot()}});
        std::optional<core::Track> active;
        {
            std::scoped_lock lock(activeTrackMutex_);
            active = activeTrack_;
        }
        if (active) {
            const bool syncedLike = scClient_.isTrackLikedLocal(active->id);
            if (syncedLike != active->liked) {
                {
                    std::scoped_lock lock(activeTrackMutex_);
                    if (activeTrack_ && activeTrack_->id == active->id) {
                        activeTrack_->liked = syncedLike;
                    }
                }
                queue_.updateTrackLike(active->id, syncedLike);
                emit("likeUpdated", {{"trackId", active->id}, {"liked", syncedLike}});
            }
        }
    }
    emit("likesLoaded", {
        {"tracks", std::move(tracks)},
        {"nextHref", fc.nextHref},
        {"append", !nextHref.empty()},
        {"error", err},
    });
}

void AppController::handleLibrary() {
    std::string err;
    const auto playlists = scClient_.fetchLibraryPlaylists(&err);
    nlohmann::json arr = nlohmann::json::array();
    for (const auto& pl : playlists) {
        arr.push_back(core::playlistToJson(pl, false));
    }
    emit("libraryLoaded", {
        {"playlists", std::move(arr)},
        {"error", err},
    });
}

void AppController::handleHistory() {
    std::string err;
    const auto tracks = scClient_.fetchPlayHistory(&err);
    nlohmann::json arr = nlohmann::json::array();
    for (const auto& t : tracks) {
        arr.push_back(core::trackToJson(t));
    }
    emit("historyLoaded", {
        {"tracks", std::move(arr)},
        {"error", err},
    });
}

void AppController::handleRecentMixes() {
    std::string err;
    const auto mixes = scClient_.fetchRecentMixes(&err);
    nlohmann::json arr = nlohmann::json::array();
    for (const auto& m : mixes) {
        arr.push_back(core::playlistToJson(m, false));
    }
    emit("recentMixesLoaded", {
        {"mixes", std::move(arr)},
        {"error", err},
    });
}

void AppController::handleClearHistory() {
    scClient_.clearPlayHistory();
    handleHistory();
    handleRecentMixes();
    emitToast("info", settings().language == "ru" ? "История очищена" : "History cleared");
}

void AppController::handlePlaylist(int64_t id, const std::string& urn, const std::string& permalinkUrl) {
    if (urn.rfind("local:custom_mix:", 0) == 0) {
        const std::string cid = urn.substr(17);
        const auto data = sessionStore_.loadCustomMixes();
        for (const auto& s : data.savedMixes) {
            if (s.id == cid) {
                emit("customMixGenerated", {{"mix", customMixToUiJson(s)}, {"error", ""}});
                return;
            }
        }
        for (const auto& h : data.mixHistory) {
            if (h.id == cid) {
                emit("customMixGenerated", {{"mix", customMixToUiJson(h)}, {"error", ""}});
                return;
            }
        }
    }
    std::string err;
    const auto pl = scClient_.fetchPlaylistDetail(id, urn, &err, permalinkUrl);
    if (!pl) {
        emit("playlistLoaded", {{"playlist", nullptr}, {"error", err}});
        return;
    }
    emit("playlistLoaded", {{"playlist", core::playlistToJson(*pl, true)}, {"error", ""}});
}

void AppController::handlePlayPlaylist(int64_t id, const std::string& urn, const std::string& permalinkUrl) {
    if (urn.rfind("local:custom_mix:", 0) == 0) {
        handlePlayCustomMix(urn.substr(17), 0, false);
        return;
    }
    std::string err;
    const auto pl = scClient_.fetchPlaylistDetail(id, urn, &err, permalinkUrl);
    if (!pl || pl->tracks.empty()) {
        emitToast("error", err.empty() ? (settings().language == "ru" ? "Плейлист пуст или недоступен" : "Playlist is empty or unavailable") : err);
        return;
    }
    consecutiveTrackErrors_.store(0, std::memory_order_relaxed);
    scClient_.recordMixPlay(*pl);
    handleRecentMixes();
    {
        std::scoped_lock lock(activeTrackMutex_);
        activeContext_ = PlaybackContext{
            pl->isMix ? "mix" : (pl->isAlbum ? "album" : "playlist"),
            pl->id,
            pl->urn,
            pl->title,
            pl->permalinkUrl,
        };
    }
    queue_.setQueue(pl->tracks, 0);
    emitQueueState();
    playCurrentInQueue();
}

void AppController::handleArtist(int64_t userId) {
    const auto data = scClient_.fetchUserDetail(userId);
    nlohmann::json tracks = nlohmann::json::array();
    for (const auto& t : data.tracks) {
        tracks.push_back(core::trackToJson(t));
    }
    nlohmann::json likes = nlohmann::json::array();
    for (const auto& t : data.likes) {
        likes.push_back(core::trackToJson(t));
    }
    nlohmann::json reposts = nlohmann::json::array();
    for (const auto& t : data.reposts) {
        reposts.push_back(core::trackToJson(t));
    }
    nlohmann::json playlists = nlohmann::json::array();
    for (const auto& pl : data.playlists) {
        playlists.push_back(core::playlistToJson(pl, false));
    }
    emit("artistLoaded", {
        {"user", core::userToJson(data.user)},
        {"tracks", std::move(tracks)},
        {"likes", std::move(likes)},
        {"reposts", std::move(reposts)},
        {"playlists", std::move(playlists)},
        {"followed", scClient_.isArtistFollowedLocal(userId)},
        {"error", data.error},
    });
}

void AppController::handleStartStation(int64_t trackId) {
    std::string err;
    auto related = scClient_.fetchRelatedTracks(trackId, &err);
    if (related.empty()) {
        emitToast("error", err.empty() ? "No related tracks found for station" : err);
        return;
    }
    std::string stTitle = settings().language == "ru" ? "Радио по треку" : "Track station";
    if (auto src = scClient_.getCachedTrack(trackId); src && !src->title.empty()) {
        stTitle = (settings().language == "ru" ? "Радио: " : "Station: ") + src->title;
    }
    {
        std::scoped_lock lock(activeTrackMutex_);
        activeContext_ = PlaybackContext{"station", trackId, "", stTitle, ""};
    }
    queue_.setQueue(std::move(related), 0);
    emitQueueState();
    playCurrentInQueue();
    emitToast("info", settings().language == "ru" ? "Запущено радио по треку" : "Started track station");
}

void AppController::handleLoadRelated(int64_t trackId) {
    if (trackId <= 0) {
        emit("relatedLoaded", {{"trackId", trackId}, {"tracks", nlohmann::json::array()}, {"error", ""}});
        return;
    }
    std::string err;
    const auto related = scClient_.fetchRelatedTracks(trackId, &err);
    nlohmann::json arr = nlohmann::json::array();
    for (const auto& t : related) {
        arr.push_back(core::trackToJson(t));
    }
    emit("relatedLoaded", {
        {"trackId", trackId},
        {"tracks", std::move(arr)},
        {"error", err},
    });
}

void AppController::emitTasteProfileState(const soundcloud::TasteProfileSnapshot& snap) {
    emit("tasteProfileUpdated", {
        {"updatedAtSec", snap.updatedAtSec},
        {"nextRefreshSec", snap.updatedAtSec > 0 ? (snap.updatedAtSec + soundcloud::SoundCloudClient::kTasteRefreshIntervalSec) : 0},
        {"intervalHours", 12},
        {"artists", snap.artistNames},
        {"genres", snap.genres},
    });
}

void AppController::syncTasteAndEmit(bool forceRefresh) {
    const auto snap = scClient_.refreshTasteProfile(forceRefresh);
    emitTasteProfileState(snap);
}

void AppController::ensureBackgroundTasteSyncScheduled() {
    platform::ensureTasteRefreshScheduled();
}

void AppController::emitCustomMixesState() {
    const auto data = sessionStore_.loadCustomMixes();
    nlohmann::json savedArr = nlohmann::json::array();
    for (const auto& m : data.savedMixes) {
        savedArr.push_back(customMixToUiJson(m));
    }
    nlohmann::json histArr = nlohmann::json::array();
    for (const auto& m : data.mixHistory) {
        histArr.push_back(customMixToUiJson(m));
    }
    emit("customMixesUpdated", {
        {"savedMixes", std::move(savedArr)},
        {"mixHistory", std::move(histArr)},
    });
}

void AppController::handleSearchMixCandidates(const std::string& query) {
    if (query.empty()) {
        emit("mixCandidatesLoaded", {{"query", ""}, {"tracks", nlohmann::json::array()}, {"error", ""}});
        return;
    }
    std::string err;
    const auto fc = scClient_.search(query, "tracks", "", &err);
    std::vector<core::Track> combined;
    std::unordered_set<int64_t> seenIds;

    const std::string lowerQ = toLowerAscii(query);
    for (const auto& ht : sessionStore_.loadLocalHistory()) {
        const std::string hay = toLowerAscii(ht.title + " " + ht.artistName);
        if (ht.id > 0 && ht.isPlayable() && hay.find(lowerQ) != std::string::npos && seenIds.insert(ht.id).second) {
            combined.push_back(ht);
            if (combined.size() >= 3) break;
        }
    }
    for (const auto& t : fc.tracks) {
        if (t.id > 0 && t.isPlayable() && seenIds.insert(t.id).second) {
            combined.push_back(t);
            if (combined.size() >= 10) break;
        }
    }

    nlohmann::json arr = nlohmann::json::array();
    for (const auto& t : combined) {
        arr.push_back(core::trackToJson(t));
    }
    emit("mixCandidatesLoaded", {
        {"query", query},
        {"tracks", std::move(arr)},
        {"error", combined.empty() ? err : ""},
    });
}

void AppController::handleGenerateCustomMix(
    const std::string& query,
    const std::vector<int64_t>& seedTrackIds,
    const std::string& customTitle,
    bool autoPlay,
    const std::vector<int64_t>& excludeTrackIds,
    bool shuffleOrder) {
    auto built = scClient_.buildTrackStyleMix(seedTrackIds, query, 28, excludeTrackIds, shuffleOrder);
    if (built.tracks.empty()) {
        const std::string errMsg = !built.error.empty()
            ? built.error
            : (settings().language == "ru" ? "Не удалось найти похожие треки" : "Could not build mix for this track");
        emit("customMixGenerated", {{"mix", nullptr}, {"error", errMsg}});
        emitToast("error", errMsg);
        return;
    }

    const auto nowMs = std::chrono::duration_cast<std::chrono::milliseconds>(
                           std::chrono::system_clock::now().time_since_epoch())
                           .count();
    soundcloud::CustomMixEntry entry;
    entry.id = "cmix_" + std::to_string(nowMs);
    entry.query = built.resolvedQuery;
    entry.seeds = std::move(built.seeds);
    entry.tracks = std::move(built.tracks);
    entry.createdAtSec = nowMs / 1000;
    entry.saved = false;

    if (!customTitle.empty()) {
        entry.title = customTitle;
    } else if (!entry.seeds.empty()) {
        entry.title = entry.seeds[0].title;
    } else {
        entry.title = !entry.query.empty() ? entry.query : "Custom Mix";
    }

    for (const auto& s : entry.seeds) {
        if (!s.artworkUrl.empty()) {
            entry.artworkUrl = s.artworkUrl;
            break;
        }
    }
    if (entry.artworkUrl.empty()) {
        for (const auto& t : entry.tracks) {
            if (!t.artworkUrl.empty()) {
                entry.artworkUrl = t.artworkUrl;
                break;
            }
        }
    }

    sessionStore_.recordCustomMixHistory(entry);
    emit("customMixGenerated", {
        {"mix", customMixToUiJson(entry)},
        {"error", ""},
    });
    emitCustomMixesState();

    if (autoPlay) {
        handlePlayCustomMix(entry.id, 0, false);
    }
}

void AppController::handleSaveCustomMix(const std::string& id, const std::string& customTitle) {
    const auto data = sessionStore_.loadCustomMixes();
    std::optional<soundcloud::CustomMixEntry> target;
    for (const auto& h : data.mixHistory) {
        if (h.id == id) {
            target = h;
            break;
        }
    }
    if (!target) {
        for (const auto& s : data.savedMixes) {
            if (s.id == id) {
                target = s;
                break;
            }
        }
    }
    if (!target) {
        emitToast("error", settings().language == "ru" ? "Сборник не найден" : "Mix not found");
        return;
    }
    if (!customTitle.empty()) {
        target->title = customTitle;
    }
    if (sessionStore_.saveCustomMix(*target)) {
        emitCustomMixesState();
        emitToast("info", settings().language == "ru" ? "Сборник сохранён" : "Collection saved");
    }
}

void AppController::handleDeleteSavedCustomMix(const std::string& id) {
    if (sessionStore_.removeSavedCustomMix(id)) {
        emitCustomMixesState();
        emitToast("info", settings().language == "ru" ? "Удалено из сохранённых" : "Removed from saved");
    }
}

void AppController::handleDeleteCustomMixHistory(const std::string& id) {
    if (sessionStore_.removeCustomMixHistoryItem(id)) {
        emitCustomMixesState();
    }
}

void AppController::handleClearCustomMixHistory() {
    sessionStore_.clearCustomMixHistory();
    emitCustomMixesState();
    emitToast("info", settings().language == "ru" ? "История сборок очищена" : "Mix history cleared");
}

void AppController::handlePlayCustomMix(const std::string& id, size_t startIndex, bool shuffle) {
    const auto data = sessionStore_.loadCustomMixes();
    std::optional<soundcloud::CustomMixEntry> target;
    for (const auto& s : data.savedMixes) {
        if (s.id == id) {
            target = s;
            break;
        }
    }
    if (!target) {
        for (const auto& h : data.mixHistory) {
            if (h.id == id) {
                target = h;
                break;
            }
        }
    }
    if (!target || target->tracks.empty()) {
        emitToast("error", settings().language == "ru" ? "Сборник пуст или не найден" : "Collection is empty");
        return;
    }
    const size_t safeIdx = startIndex < target->tracks.size() ? startIndex : 0;
    if (shuffle) {
        queue_.setShuffle(true);
    }
    {
        std::scoped_lock lock(activeTrackMutex_);
        activeContext_ = PlaybackContext{"mix", 0, "local:custom_mix:" + target->id, target->title, ""};
        pendingRestoreTrackId_ = 0;
        pendingRestorePosSec_ = 0.0;
    }
    queue_.setQueue(target->tracks, static_cast<int>(safeIdx));
    emitQueueState();
    playCurrentInQueue();
}

void AppController::handleLoadTrackExtras(int64_t trackId) {
    if (trackId <= 0) {
        emit("relatedLoaded", {{"trackId", trackId}, {"tracks", nlohmann::json::array()}, {"error", ""}});
        emit("commentsLoaded", {{"trackId", trackId}, {"comments", nlohmann::json::array()}, {"nextHref", ""}, {"append", false}, {"error", ""}});
        return;
    }
    auto detail = scClient_.fetchTrackDetail(trackId);
    if (detail && detail->id > 0) {
        {
            std::scoped_lock lock(activeTrackMutex_);
            if (activeTrack_ && activeTrack_->id == detail->id) {
                detail->liked = activeTrack_->liked || detail->liked;
                detail->reposted = activeTrack_->reposted || detail->reposted || scClient_.isTrackRepostedLocal(detail->id);
                detail->offlineCached = activeTrack_->offlineCached || scClient_.isTrackOfflineLocal(detail->id);
                *activeTrack_ = *detail;
            }
        }
        emit("trackDetailLoaded", {
            {"track", core::trackToJson(*detail)},
            {"artistFollowed", scClient_.isArtistFollowedLocal(detail->artistId)},
        });
    }
    handleLoadRelated(trackId);
    handleLoadComments(trackId, "");
}

void AppController::handleLoadComments(int64_t trackId, const std::string& nextHref) {
    if (trackId <= 0) {
        emit("commentsLoaded", {{"trackId", trackId}, {"comments", nlohmann::json::array()}, {"nextHref", ""}, {"append", false}, {"error", ""}});
        return;
    }
    std::string err;
    const auto cc = scClient_.fetchTrackComments(trackId, nextHref, &err);
    nlohmann::json arr = nlohmann::json::array();
    for (const auto& c : cc.comments) {
        arr.push_back(core::commentToJson(c));
    }
    emit("commentsLoaded", {
        {"trackId", trackId},
        {"comments", std::move(arr)},
        {"nextHref", cc.nextHref},
        {"append", !nextHref.empty()},
        {"error", err},
    });
}

void AppController::handleSearch(const std::string& query, const std::string& category, const std::string& nextHref) {
    if (nextHref.empty() && looksLikeSoundCloudUrl(query)) {
        handleResolveUrl(query);
        return;
    }
    std::string err;
    const auto fc = scClient_.search(query, category, nextHref, &err);
    nlohmann::json tracks = nlohmann::json::array();
    for (const auto& t : fc.tracks) tracks.push_back(core::trackToJson(t));
    nlohmann::json playlists = nlohmann::json::array();
    for (const auto& p : fc.playlists) playlists.push_back(core::playlistToJson(p, false));
    nlohmann::json users = nlohmann::json::array();
    for (const auto& u : fc.users) users.push_back(core::userToJson(u));

    emit("searchLoaded", {
        {"query", query},
        {"category", category},
        {"tracks", std::move(tracks)},
        {"playlists", std::move(playlists)},
        {"users", std::move(users)},
        {"nextHref", fc.nextHref},
        {"append", !nextHref.empty()},
        {"error", err},
    });
}

void AppController::handleResolveUrl(const std::string& url) {
    const auto res = scClient_.resolveUrl(url);
    if (!res.error.empty() || res.kind.empty()) {
        emitToast("error", res.error.empty() ? (settings().language == "ru" ? "Не удалось открыть ссылку SoundCloud" : "Could not open SoundCloud link") : res.error);
        return;
    }
    if (res.kind == "track" && res.track) {
        {
            std::scoped_lock lock(activeTrackMutex_);
            activeContext_ = PlaybackContext{"url", res.track->id, res.track->urn, res.track->title, res.track->permalinkUrl};
        }
        queue_.setQueue({*res.track}, 0);
        emitQueueState();
        persistQueueState();
        emit("urlResolved", {{"kind", "track"}, {"track", core::trackToJson(*res.track)}});
        playCurrentInQueue();
    } else if (res.kind == "playlist" && res.playlist) {
        emit("playlistLoaded", {{"playlist", core::playlistToJson(*res.playlist, true)}, {"error", ""}});
        emit("urlResolved", {{"kind", "playlist"}, {"playlist", core::playlistToJson(*res.playlist, false)}});
    } else if (res.kind == "user" && res.userDetail) {
        nlohmann::json tracks = nlohmann::json::array();
        for (const auto& t : res.userDetail->tracks) tracks.push_back(core::trackToJson(t));
        nlohmann::json likes = nlohmann::json::array();
        for (const auto& t : res.userDetail->likes) likes.push_back(core::trackToJson(t));
        nlohmann::json reposts = nlohmann::json::array();
        for (const auto& t : res.userDetail->reposts) reposts.push_back(core::trackToJson(t));
        nlohmann::json playlists = nlohmann::json::array();
        for (const auto& pl : res.userDetail->playlists) playlists.push_back(core::playlistToJson(pl, false));
        emit("artistLoaded", {
            {"user", core::userToJson(res.userDetail->user)},
            {"tracks", std::move(tracks)},
            {"likes", std::move(likes)},
            {"reposts", std::move(reposts)},
            {"playlists", std::move(playlists)},
            {"followed", scClient_.isArtistFollowedLocal(res.userDetail->user.id)},
            {"error", res.userDetail->error},
        });
        emit("urlResolved", {{"kind", "user"}, {"user", core::userToJson(res.userDetail->user)}});
    }
}

void AppController::applyTrackLikedState(int64_t trackId, bool like, int64_t seq) {
    scClient_.markTrackLikedLocal(trackId, like);
    queue_.updateTrackLike(trackId, like);
    nlohmann::json trJson = nullptr;
    {
        std::scoped_lock lock(activeTrackMutex_);
        if (activeTrack_ && activeTrack_->id == trackId) {
            activeTrack_->liked = like;
            trJson = core::trackToJson(*activeTrack_);
        }
    }
    if (trJson.is_null()) {
        if (auto cached = scClient_.getCachedTrack(trackId)) {
            cached->liked = like;
            trJson = core::trackToJson(*cached);
        }
    }
    emit("likeUpdated", {
        {"trackId", trackId},
        {"liked", like},
        {"seq", seq},
        {"track", trJson},
    });
}

std::optional<PendingLikeVerification> AppController::peekPendingVerifyLike() const {
    std::scoped_lock lock(verifyMutex_);
    return pendingVerifyLike_;
}

std::optional<PendingCommentVerification> AppController::peekPendingVerifyComment() const {
    std::scoped_lock lock(verifyMutex_);
    return pendingVerifyComment_;
}

void AppController::onVerifyLikeCompleted(int64_t trackId, bool like, int statusCode, const std::string& err) {
    PendingPasteResume resume;
    bool hasPasteResume = false;
    {
        std::scoped_lock lock(verifyMutex_);
        if (pendingVerifyLike_ && pendingVerifyLike_->trackId == trackId) {
            pendingVerifyLike_.reset();
        }
        if (pendingPasteResume_.baseTotal > 0) {
            resume = std::move(pendingPasteResume_);
            pendingPasteResume_ = {};
            hasPasteResume = true;
        }
    }
    if (statusCode >= 200 && statusCode < 300) {
        applyTrackLikedState(trackId, like);
        if (hasPasteResume) {
            const size_t nextDone = resume.baseDone + 1;
            const size_t nextAdded = resume.baseAdded + 1;
            if (!resume.remainingIds.empty()) {
                emit("pasteLikesProgress", {
                    {"done", nextDone}, {"total", resume.baseTotal}, {"added", nextAdded}, {"failed", resume.baseFailed},
                    {"finished", false}, {"cancelled", false},
                });
                postTask([this, resume = std::move(resume), nextDone, nextAdded]() {
                    for (int step = 0; step < 14; ++step) {
                        if (shuttingDown_.load()) return;
                        std::this_thread::sleep_for(std::chrono::milliseconds(100));
                    }
                    handlePasteCopiedLikes(resume.remainingIds, nextDone, resume.baseTotal, nextAdded, resume.baseFailed);
                });
            } else {
                emit("pasteLikesProgress", {
                    {"done", nextDone}, {"total", resume.baseTotal}, {"added", nextAdded}, {"failed", resume.baseFailed},
                    {"finished", true}, {"cancelled", false},
                });
                handleLikes("");
                const bool ru = (settings().language == "ru");
                emitToast("info", ru ? ("Добавлено треков в лайки: " + std::to_string(nextAdded))
                                     : ("Added liked tracks: " + std::to_string(nextAdded)));
            }
            return;
        }
        emitToast("info", settings().language == "ru"
                              ? (like ? "Лайк поставлен" : "Лайк убран")
                              : (like ? "Track liked" : "Like removed"));
    } else {
        if (hasPasteResume) {
            emit("pasteLikesProgress", {
                {"done", resume.baseDone}, {"total", resume.baseTotal}, {"added", resume.baseAdded}, {"failed", resume.baseFailed + 1},
                {"finished", true}, {"cancelled", false},
            });
        }
        emit("likeFailed", {{"trackId", trackId}});
        if (statusCode > 0 || !err.empty()) {
            emitToast("error", err.empty() ? ("HTTP " + std::to_string(statusCode)) : err);
        }
    }
}

void AppController::onVerifyLikeCancelled() {
    int64_t tid = 0;
    int64_t commentTid = 0;
    PendingPasteResume resume;
    bool hadResume = false;
    {
        std::scoped_lock lock(verifyMutex_);
        if (pendingVerifyLike_) {
            tid = pendingVerifyLike_->trackId;
            pendingVerifyLike_.reset();
        }
        if (pendingVerifyComment_) {
            commentTid = pendingVerifyComment_->trackId;
            pendingVerifyComment_.reset();
        }
        if (pendingPasteResume_.baseTotal > 0) {
            resume = std::move(pendingPasteResume_);
            pendingPasteResume_ = {};
            hadResume = true;
        }
    }
    if (tid > 0) {
        emit("likeFailed", {{"trackId", tid}});
    }
    if (commentTid > 0) {
        emit("commentPostFailed", {{"trackId", commentTid}});
    }
    if (hadResume) {
        emit("pasteLikesProgress", {
            {"done", resume.baseDone}, {"total", resume.baseTotal}, {"added", resume.baseAdded}, {"failed", resume.baseFailed},
            {"finished", true}, {"cancelled", true},
        });
    }
}

void AppController::applyTrackRepostedState(int64_t trackId, bool reposted) {
    scClient_.markTrackRepostedLocal(trackId, reposted);
    queue_.updateTrackRepost(trackId, reposted);
    {
        std::scoped_lock lock(activeTrackMutex_);
        if (activeTrack_ && activeTrack_->id == trackId) {
            activeTrack_->reposted = reposted;
        }
    }
    emit("repostUpdated", {{"trackId", trackId}, {"reposted", reposted}});
}

void AppController::applyTrackOfflineState(int64_t trackId, bool offline) {
    scClient_.markTrackOfflineLocal(trackId, offline);
    queue_.updateTrackOffline(trackId, offline);
    {
        std::scoped_lock lock(activeTrackMutex_);
        if (activeTrack_ && activeTrack_->id == trackId) {
            activeTrack_->offlineCached = offline;
        }
    }
}

void AppController::handleToggleLike(int64_t trackId, bool like, int64_t seq) {
    int64_t meId = 0;
    {
        std::scoped_lock lock(userMutex_);
        if (currentUser_) {
            meId = currentUser_->id;
        }
    }
    if (meId <= 0) {
        emit("likeFailed", {{"trackId", trackId}, {"seq", seq}});
        emitToast("info", settings().language == "ru" ? "Войдите в аккаунт SoundCloud, чтобы ставить лайки" : "Sign in to like tracks");
        return;
    }

    const std::string likeUrl = scClient_.buildLikeUrl(meId, trackId);
    const std::string token = scClient_.oauthToken();
    BrowserApiFn apiFn;
    {
        std::scoped_lock lock(cbMutex_);
        apiFn = browserApi_;
    }

    if (apiFn) {
        apiFn(likeUrl, like ? "PUT" : "DELETE", token, "",
            [this, trackId, like, seq, likeUrl, token](int statusCode, const std::string& err, const std::string& /*challengeUrl*/, const std::string& /*respBody*/) {
                if (statusCode >= 200 && statusCode < 300) {
                    {
                        std::scoped_lock lock(verifyMutex_);
                        if (pendingVerifyLike_ && pendingVerifyLike_->trackId == trackId) {
                            pendingVerifyLike_.reset();
                        }
                    }
                    applyTrackLikedState(trackId, like, seq);
                } else if (statusCode == 403) {
                    {
                        std::scoped_lock lock(verifyMutex_);
                        pendingVerifyLike_ = PendingLikeVerification{trackId, like, likeUrl, token};
                    }
                    emit("likeFailed", {{"trackId", trackId}, {"seq", seq}});
                    const std::string msg = settings().language == "ru"
                                                ? "SoundCloud запросил проверку браузера. Нажмите «Проверить» для подтверждения лайка."
                                                : "SoundCloud requested browser verification. Click Verify to complete your like.";
                    emitToast("error", msg, "https://soundcloud.com/discover");
                } else {
                    emit("likeFailed", {{"trackId", trackId}, {"seq", seq}});
                    const std::string msg = err.empty() ? ("HTTP " + std::to_string(statusCode)) : err;
                    emitToast("error", msg);
                }
            });
        return;
    }

    std::string err;
    if (scClient_.setTrackLike(meId, trackId, like, &err)) {
        applyTrackLikedState(trackId, like, seq);
    } else {
        emit("likeFailed", {{"trackId", trackId}, {"seq", seq}});
        emitToast("error", err.empty() ? "Failed to update like" : err);
    }
}

void AppController::handleFetchUserLikes(const std::string& target) {
    const auto res = scClient_.fetchUserLikesByQuery(target, 300);
    if (!res.error.empty() || res.user.id <= 0) {
        const bool ru = (settings().language == "ru");
        const std::string msg = res.error == "User not found on SoundCloud"
            ? (ru ? "Пользователь SoundCloud не найден" : "SoundCloud user not found")
            : (res.error.empty() ? (ru ? "Не удалось загрузить лайки пользователя" : "Failed to load user likes") : res.error);
        emit("userLikesFetched", {
            {"user", nullptr},
            {"tracks", nlohmann::json::array()},
            {"error", msg},
        });
        return;
    }

    nlohmann::json tracksArr = nlohmann::json::array();
    for (const auto& t : res.tracks) {
        tracksArr.push_back(core::trackToJson(t));
    }
    emit("userLikesFetched", {
        {"user", core::userToJson(res.user)},
        {"tracks", std::move(tracksArr)},
        {"error", ""},
    });
}

void AppController::handlePasteCopiedLikes(
    const std::vector<int64_t>& rawTrackIds,
    size_t baseDone,
    size_t baseTotal,
    size_t baseAdded,
    size_t baseFailed) {
    const bool ru = (settings().language == "ru");
    if (pasteLikesBusy_.exchange(true)) {
        emitToast("info", ru ? "Вставка лайков уже выполняется" : "Already pasting likes");
        return;
    }
    struct BusyReset {
        std::atomic<bool>& flag;
        ~BusyReset() { flag.store(false); }
    } busyGuard{pasteLikesBusy_};
    pasteLikesCancel_.store(false);

    int64_t meId = 0;
    {
        std::scoped_lock lock(userMutex_);
        if (currentUser_) {
            meId = currentUser_->id;
        }
    }
    if (meId <= 0) {
        emit("pasteLikesProgress", {
            {"done", 0}, {"total", 0}, {"added", 0}, {"failed", 0},
            {"finished", true}, {"cancelled", false},
        });
        emitToast("info", ru ? "Войдите в аккаунт SoundCloud, чтобы вставить лайки" : "Sign in to SoundCloud to paste likes");
        return;
    }

    std::vector<int64_t> todo;
    todo.reserve(rawTrackIds.size());
    std::unordered_set<int64_t> seen;
    for (int64_t tid : rawTrackIds) {
        if (tid > 0 && seen.insert(tid).second && !scClient_.isTrackLikedLocal(tid)) {
            todo.push_back(tid);
        }
    }

    if (todo.empty()) {
        if (baseTotal > 0 && baseAdded > 0) {
            handleLikes("");
            emitToast("info", ru ? ("Добавлено треков в лайки: " + std::to_string(baseAdded))
                                 : ("Added liked tracks: " + std::to_string(baseAdded)));
        } else {
            emitToast("info", ru ? "Все эти треки уже есть в ваших лайках" : "All these tracks are already in your likes");
        }
        emit("pasteLikesProgress", {
            {"done", baseDone}, {"total", baseTotal}, {"added", baseAdded}, {"failed", baseFailed},
            {"finished", true}, {"cancelled", false},
        });
        return;
    }

    {
        std::scoped_lock lock(verifyMutex_);
        pendingPasteResume_ = {};
    }

    BrowserApiFn apiFn;
    OpenAuthFn authFn;
    {
        std::scoped_lock lock(cbMutex_);
        apiFn = browserApi_;
        authFn = openAuth_;
    }

    size_t done = baseDone;
    size_t added = baseAdded;
    size_t failed = baseFailed;
    bool cancelled = false;
    bool challenge = false;
    const size_t total = baseTotal > 0 ? baseTotal : todo.size();

    emit("pasteLikesProgress", {
        {"done", done}, {"total", total}, {"added", added}, {"failed", failed},
        {"finished", false}, {"cancelled", false},
    });

    for (size_t i = 0; i < todo.size(); ++i) {
        if (shuttingDown_.load() || pasteLikesCancel_.load()) {
            cancelled = true;
            break;
        }

        const int64_t tid = todo[i];
        const std::string likeUrl = scClient_.buildLikeUrl(meId, tid);
        const std::string token = scClient_.oauthToken();
        int statusCode = 0;
        if (apiFn) {
            struct WaitState {
                std::mutex mtx;
                std::condition_variable cv;
                bool done = false;
                int status = 0;
            };
            auto ws = std::make_shared<WaitState>();
            apiFn(likeUrl, "PUT", token, "",
                [ws](int st, const std::string& /*err*/, const std::string& /*chUrl*/, const std::string& /*body*/) {
                    {
                        std::scoped_lock lk(ws->mtx);
                        ws->status = st;
                        ws->done = true;
                    }
                    ws->cv.notify_all();
                });
            std::unique_lock lk(ws->mtx);
            ws->cv.wait_for(lk, std::chrono::seconds(15), [&ws]() { return ws->done; });
            statusCode = ws->done ? ws->status : 0;
        } else {
            std::string err;
            statusCode = scClient_.setTrackLike(meId, tid, true, &err) ? 200 : 500;
        }

        if (statusCode >= 200 && statusCode < 300) {
            ++added;
            ++done;
            applyTrackLikedState(tid, true);
        } else if (statusCode == 403) {
            challenge = true;
            {
                std::scoped_lock lock(verifyMutex_);
                pendingVerifyLike_ = PendingLikeVerification{tid, true, likeUrl, token};
                pendingPasteResume_.remainingIds.assign(todo.begin() + static_cast<ptrdiff_t>(i + 1), todo.end());
                pendingPasteResume_.baseDone = done;
                pendingPasteResume_.baseTotal = total;
                pendingPasteResume_.baseAdded = added;
                pendingPasteResume_.baseFailed = failed;
            }
            emitToast("error",
                ru ? "Пройдите проверку SoundCloud в открывшемся окне — вставка продолжится автоматически."
                   : "Complete SoundCloud verification in the popup — pasting will resume automatically.",
                "https://soundcloud.com/discover");
            if (authFn) {
                authFn("https://soundcloud.com/discover");
            }
            break;
        } else {
            ++failed;
            ++done;
        }

        emit("pasteLikesProgress", {
            {"done", done}, {"total", total}, {"added", added}, {"failed", failed},
            {"finished", false}, {"cancelled", false},
        });

        for (int step = 0; step < 9; ++step) {
            if (shuttingDown_.load() || pasteLikesCancel_.load()) break;
            std::this_thread::sleep_for(std::chrono::milliseconds(55));
        }
    }

    if (pasteLikesCancel_.load() && !challenge) {
        cancelled = true;
    }

    if (challenge) {
        // Keep progress UI visible as paused/waiting while verification window is open
        emit("pasteLikesProgress", {
            {"done", done}, {"total", total}, {"added", added}, {"failed", failed},
            {"finished", true}, {"cancelled", false}, {"stoppedByChallenge", true},
        });
        return;
    }

    emit("pasteLikesProgress", {
        {"done", done}, {"total", total}, {"added", added}, {"failed", failed},
        {"finished", true}, {"cancelled", cancelled}, {"stoppedByChallenge", false},
    });

    if (added > 0) {
        handleLikes("");
        if (!cancelled) {
            emitToast("info",
                ru ? ("Добавлено треков в лайки: " + std::to_string(added))
                   : ("Added liked tracks: " + std::to_string(added)));
        }
    } else if (!cancelled) {
        emitToast("error", ru ? "Не удалось добавить треки в лайки" : "Could not add liked tracks");
    }
}

void AppController::handleSaveOffline(int64_t trackId) {
    std::optional<core::Track> target = scClient_.getCachedTrack(trackId);
    if (!target) {
        target = scClient_.fetchTrackDetail(trackId);
    }
    if (!target || target->id <= 0) {
        emitToast("error", settings().language == "ru" ? "Трек недоступен для сохранения" : "Track unavailable for offline save");
        return;
    }
    const auto destNoExt = paths_.offlineDir / std::to_wstring(trackId);
    std::filesystem::path savedPath;
    std::string fmt;
    std::string err;
    if (!scClient_.downloadTrackToFile(*target, destNoExt, savedPath, fmt, err)) {
        emitToast("error", err.empty() ? "Download failed" : err);
        return;
    }
    std::error_code ec;
    const int64_t sizeBytes = static_cast<int64_t>(std::filesystem::file_size(savedPath, ec));
    const auto u8Path = savedPath.u8string();
    std::string utf8Path(reinterpret_cast<const char*>(u8Path.data()), u8Path.size());

    soundcloud::OfflineTrackEntry entry;
    entry.track = *target;
    entry.track.offlineCached = true;
    entry.localPath = std::move(utf8Path);
    entry.format = fmt;
    entry.sizeBytes = sizeBytes;
    sessionStore_.saveOfflineTrack(entry);

    applyTrackOfflineState(trackId, true);
    handleLoadOffline();
    emit("offlineTrackChanged", {{"trackId", trackId}, {"offline", true}});
    emitToast("info", settings().language == "ru" ? "Сохранено офлайн" : "Saved for offline playback");
}

void AppController::handleRemoveOffline(int64_t trackId) {
    if (sessionStore_.removeOfflineTrack(trackId)) {
        applyTrackOfflineState(trackId, false);
        handleLoadOffline();
        emit("offlineTrackChanged", {{"trackId", trackId}, {"offline", false}});
        emitToast("info", settings().language == "ru" ? "Удалено из офлайн-библиотеки" : "Removed from offline library");
    }
}

void AppController::handleLoadOffline() {
    const auto entries = sessionStore_.loadOfflineTracks();
    nlohmann::json arr = nlohmann::json::array();
    int64_t totalBytes = 0;
    for (const auto& e : entries) {
        totalBytes += e.sizeBytes;
        core::Track tr = e.track;
        tr.liked = scClient_.isTrackLikedLocal(tr.id);
        tr.reposted = scClient_.isTrackRepostedLocal(tr.id);
        tr.offlineCached = true;
        nlohmann::json tj = core::trackToJson(tr);
        tj["offlineFormat"] = e.format;
        tj["offlineSizeBytes"] = e.sizeBytes;
        arr.push_back(std::move(tj));
    }
    emit("offlineLoaded", {
        {"tracks", std::move(arr)},
        {"totalBytes", totalBytes},
    });
}

void AppController::handleExportTrack(int64_t trackId) {
    std::optional<core::Track> target = scClient_.getCachedTrack(trackId);
    if (!target) {
        target = scClient_.fetchTrackDetail(trackId);
    }
    if (!target || target->id <= 0) {
        emitToast("error", settings().language == "ru" ? "Не удалось экспортировать трек" : "Unable to export track");
        return;
    }
    const auto exportDir = platform::getMusicExportDir();
    const std::string baseName = sanitizeFilenameUtf8(
        target->artistName.empty() ? target->title : (target->artistName + " - " + target->title));
    const auto targetNoExt = exportDir / pathFromUtf8(baseName);

    std::filesystem::path savedPath;
    std::string fmt;
    std::string err;
    if (auto off = sessionStore_.findOfflineTrack(trackId)) {
        fmt = off->format.empty() ? "mp3" : off->format;
        savedPath = std::filesystem::path(targetNoExt.wstring() + (fmt == "m4a" ? L".m4a" : L".mp3"));
        std::error_code ec;
        std::filesystem::copy_file(pathFromUtf8(off->localPath), savedPath,
                                   std::filesystem::copy_options::overwrite_existing, ec);
        if (ec) err = "Failed to copy offline file";
    } else {
        (void)scClient_.downloadTrackToFile(*target, targetNoExt, savedPath, fmt, err);
    }

    if (!err.empty() || savedPath.empty()) {
        emitToast("error", err.empty() ? "Export failed" : err);
        return;
    }
    emitToast("info", (settings().language == "ru" ? "Экспортировано в Музыка\\Soundline: " : "Exported to Music\\Soundline: ") +
                          baseName + "." + fmt);
}

void AppController::handleLoadStats() {
    const auto st = sessionStore_.loadStats();
    auto serializePeriod = [](int64_t totalPlays, int64_t totalDur, size_t uniqTr, size_t uniqAr,
                              const std::vector<soundcloud::StatTrackEntry>& trs,
                              const std::vector<soundcloud::StatArtistEntry>& ars) {
        nlohmann::json tArr = nlohmann::json::array();
        for (const auto& t : trs) {
            nlohmann::json tj = core::trackToJson(t.track);
            tj["playCount"] = t.playCount;
            tArr.push_back(std::move(tj));
        }
        nlohmann::json aArr = nlohmann::json::array();
        for (const auto& a : ars) {
            aArr.push_back({
                {"artistId", a.artistId},
                {"artistName", a.artistName},
                {"avatarUrl", a.avatarUrl},
                {"playCount", a.playCount},
                {"durationMs", a.durationMs},
            });
        }
        return nlohmann::json{
            {"totalPlays", totalPlays},
            {"totalDurationMs", totalDur},
            {"uniqueTracks", uniqTr},
            {"uniqueArtists", uniqAr},
            {"topTracks", std::move(tArr)},
            {"topArtists", std::move(aArr)},
        };
    };

    nlohmann::json allPeriod = serializePeriod(
        st.totalPlays, st.totalDurationMs, st.uniqueTracks, st.uniqueArtists, st.topTracks, st.topArtists);
    nlohmann::json dayPeriod = serializePeriod(
        st.day.totalPlays, st.day.totalDurationMs, st.day.uniqueTracks, st.day.uniqueArtists, st.day.topTracks, st.day.topArtists);
    nlohmann::json weekPeriod = serializePeriod(
        st.week.totalPlays, st.week.totalDurationMs, st.week.uniqueTracks, st.week.uniqueArtists, st.week.topTracks, st.week.topArtists);
    nlohmann::json monthPeriod = serializePeriod(
        st.month.totalPlays, st.month.totalDurationMs, st.month.uniqueTracks, st.month.uniqueArtists, st.month.topTracks, st.month.topArtists);

    nlohmann::json mixesArr = nlohmann::json::array();
    for (const auto& m : st.topMixes) {
        mixesArr.push_back({
            {"id", m.id},
            {"urn", m.urn},
            {"title", m.title},
            {"artworkUrl", m.artworkUrl},
            {"isAlbum", m.isAlbum},
            {"isMix", m.isMix},
            {"playCount", m.playCount},
        });
    }
    emit("statsLoaded", {
        {"totalPlays", st.totalPlays},
        {"totalDurationMs", st.totalDurationMs},
        {"uniqueTracks", st.uniqueTracks},
        {"uniqueArtists", st.uniqueArtists},
        {"topTracks", allPeriod["topTracks"]},
        {"topArtists", allPeriod["topArtists"]},
        {"topMixes", std::move(mixesArr)},
        {"periods", {
            {"day", std::move(dayPeriod)},
            {"week", std::move(weekPeriod)},
            {"month", std::move(monthPeriod)},
            {"all", std::move(allPeriod)},
        }},
    });
}

void AppController::handleClearStats() {
    sessionStore_.clearStats();
    handleLoadStats();
    emitToast("info", settings().language == "ru" ? "Статистика очищена" : "Listening stats cleared");
}

static bool isBrowserChallenge403(const std::string& challengeUrl, const std::string& respBody) {
    if (!challengeUrl.empty()) {
        return true;
    }
    const size_t firstNonWs = respBody.find_first_not_of(" \t\r\n");
    if (firstNonWs == std::string::npos) {
        return true;
    }
    std::string lower;
    lower.reserve(respBody.size());
    for (unsigned char ch : respBody) {
        lower.push_back(static_cast<char>(std::tolower(ch)));
    }
    if (lower.find("captcha-delivery") != std::string::npos ||
        lower.find("datadome") != std::string::npos) {
        return true;
    }
    const auto j = nlohmann::json::parse(respBody, nullptr, false);
    if (j.is_object()) {
        const bool hasApiErr = j.contains("errors") || j.contains("error_message") || j.contains("message");
        if (!hasApiErr && j.contains("url")) {
            return true;
        }
    }
    return false;
}

static std::string formatBrowserApiError(int statusCode, const std::string& err, const std::string& respBody) {
    std::string detail;
    if (!respBody.empty()) {
        const auto j = nlohmann::json::parse(respBody, nullptr, false);
        if (j.is_object()) {
            if (j.contains("errors") && j["errors"].is_array() && !j["errors"].empty()) {
                const auto& e0 = j["errors"][0];
                if (e0.is_object()) {
                    detail = e0.value("error_message", e0.value("message", ""));
                } else if (e0.is_string()) {
                    detail = e0.get<std::string>();
                }
            } else if (j.contains("error") && j["error"].is_string()) {
                detail = j["error"].get<std::string>();
            } else if (j.contains("message") && j["message"].is_string()) {
                detail = j["message"].get<std::string>();
            }
        }
    }
    std::string base = err.empty() ? ("HTTP " + std::to_string(statusCode)) : err;
    if (!detail.empty()) {
        return base + ": " + detail;
    }
    return base;
}

void AppController::executeBrowserWrite(
    const std::string& url,
    const std::string& method,
    const std::string& body,
    std::function<void(const std::string& responseBody)> onSuccess,
    std::function<void(int statusCode, const std::string& error)> onError,
    bool suppressErrorToast) {
    const std::string token = scClient_.oauthToken();
    BrowserApiFn apiFn;
    {
        std::scoped_lock lock(cbMutex_);
        apiFn = browserApi_;
    }

    if (apiFn) {
        apiFn(url, method, token, body,
            [this, token, onSuccess = std::move(onSuccess), onError = std::move(onError), suppressErrorToast](
                int statusCode,
                const std::string& err,
                const std::string& challengeUrl,
                const std::string& respBody) {
                if (statusCode >= 200 && statusCode < 300) {
                    if (onSuccess) onSuccess(respBody);
                } else if (statusCode == 401 && !explicitSignOut_.load()) {
                    if (!token.empty()) {
                        std::scoped_lock lock(rejectedTokenMutex_);
                        lastRejectedToken_ = token;
                    }
                    sessionRestorePending_.store(true);
                    scClient_.clearExpiredToken();
                    requestSilentAuthRefreshAsync(false);
                    const std::string msg = settings().language == "ru"
                                                ? "Обновляю сессию SoundCloud, повторите действие через пару секунд."
                                                : "Refreshing SoundCloud session, please retry in a moment.";
                    if (onError) onError(statusCode, msg);
                    if (!suppressErrorToast) {
                        emitToast("info", msg);
                    }
                } else if (statusCode == 403) {
                    const bool isChallenge = isBrowserChallenge403(challengeUrl, respBody);
                    const std::string detail = formatBrowserApiError(statusCode, err, respBody);
                    const bool hasSpecificError = !isChallenge && !detail.empty() && detail != err && detail != "HTTP 403";
                    if (hasSpecificError) {
                        if (onError) onError(statusCode, detail);
                        if (!suppressErrorToast) {
                            emitToast("error", detail);
                        }
                    } else {
                        if (onError) onError(statusCode, detail);
                        if (!suppressErrorToast) {
                            const std::string msg = settings().language == "ru"
                                                        ? "SoundCloud запросил проверку браузера. Нажмите «Проверить» и повторите действие."
                                                        : "SoundCloud requested browser verification. Click Verify and retry.";
                            emitToast("error", msg, "https://soundcloud.com/discover");
                        }
                    }
                } else {
                    const std::string msg = formatBrowserApiError(statusCode, err, respBody);
                    if (onError) onError(statusCode, msg);
                    if (!suppressErrorToast) {
                        emitToast("error", msg);
                    }
                }
            });
        return;
    }

    std::string respBody;
    std::string err;
    if (scClient_.sendJsonRequest(method, url, body, &respBody, &err)) {
        if (onSuccess) onSuccess(respBody);
    } else {
        if (onError) onError(0, err);
        if (!suppressErrorToast) {
            emitToast("error", err.empty() ? "Request failed" : err);
        }
    }
}

void AppController::handleToggleFollow(int64_t artistId, bool follow) {
    int64_t meId = 0;
    {
        std::scoped_lock lock(userMutex_);
        if (currentUser_) meId = currentUser_->id;
    }
    if (meId <= 0) {
        emitToast("info", settings().language == "ru" ? "Войдите в аккаунт SoundCloud, чтобы подписываться на артистов" : "Sign in to follow artists");
        return;
    }
    executeBrowserWrite(
        scClient_.buildFollowUrl(artistId),
        follow ? "PUT" : "DELETE",
        follow ? "{}" : "",
        [this, artistId, follow](const std::string&) {
            scClient_.markArtistFollowedLocal(artistId, follow);
            emit("followUpdated", {{"artistId", artistId}, {"userId", artistId}, {"followed", follow}});
            emitToast("info", settings().language == "ru"
                                  ? (follow ? "Вы подписались на артиста" : "Подписка отменена")
                                  : (follow ? "Artist followed" : "Unfollowed"));
        },
        [this, artistId](int, const std::string&) {
            emit("followFailed", {{"artistId", artistId}});
        });
}

void AppController::handleToggleRepost(int64_t trackId, bool repost) {
    int64_t meId = 0;
    {
        std::scoped_lock lock(userMutex_);
        if (currentUser_) meId = currentUser_->id;
    }
    if (meId <= 0) {
        emitToast("info", settings().language == "ru" ? "Войдите в аккаунт SoundCloud, чтобы делать репосты" : "Sign in to repost tracks");
        return;
    }
    executeBrowserWrite(
        scClient_.buildRepostUrl(trackId),
        repost ? "PUT" : "DELETE",
        repost ? "{}" : "",
        [this, trackId, repost](const std::string&) {
            applyTrackRepostedState(trackId, repost);
            emitToast("info", settings().language == "ru"
                                  ? (repost ? "Трек репостнут" : "Репост удалён")
                                  : (repost ? "Track reposted" : "Repost removed"));
        },
        [this, trackId](int, const std::string&) {
            emit("repostFailed", {{"trackId", trackId}});
        });
}

void AppController::handleDislikeTrack(int64_t trackId, bool disliked) {
    std::optional<core::Track> meta;
    if (disliked) {
        {
            std::scoped_lock lock(activeTrackMutex_);
            if (activeTrack_ && activeTrack_->id == trackId) {
                meta = *activeTrack_;
            }
        }
        if (!meta) {
            const auto snap = queue_.snapshot();
            for (const auto& qt : snap.tracks) {
                if (qt.id == trackId) {
                    meta = qt;
                    break;
                }
            }
        }
        if (!meta) {
            meta = scClient_.getCachedTrack(trackId);
        }
        if (!meta) {
            meta = scClient_.fetchTrackDetail(trackId);
        }
    }
    scClient_.setTrackDisliked(trackId, disliked, meta);
    nlohmann::json trJson = nullptr;
    if (meta && meta->id == trackId && !meta->title.empty()) {
        trJson = core::trackToJson(*meta);
    }
    emit("dislikeUpdated", {
        {"trackId", trackId},
        {"disliked", disliked},
        {"dislikedCount", scClient_.dislikedTracksCount()},
        {"track", std::move(trJson)},
    });

    if (disliked) {
        bool isWaveCtx = false;
        int64_t activeId = 0;
        {
            std::scoped_lock lock(activeTrackMutex_);
            isWaveCtx = (activeContext_.kind == "wave");
            if (activeTrack_) activeId = activeTrack_->id;
        }

        if (isWaveCtx || activeId == trackId) {
            bool skipped = false;
            if (activeId == trackId) {
                if (auto next = queue_.next(true)) {
                    playTrackObject(*next);
                    skipped = true;
                }
            }
            const auto snap = queue_.snapshot();
            for (int i = static_cast<int>(snap.tracks.size()) - 1; i >= 0; --i) {
                if (snap.tracks[static_cast<size_t>(i)].id == trackId) {
                    queue_.removeAt(static_cast<size_t>(i));
                }
            }
            emitQueueState();
            if (!skipped && activeId == trackId) {
                if (isWaveCtx) {
                    handleStartWave(0);
                } else {
                    audio_.stop();
                }
            } else if (isWaveCtx) {
                postTask([this]() { maybeRefillWaveQueue(); });
            }
        }
        emitToast("info", settings().language == "ru" ? "Трек скрыт из рекомендаций" : "Track hidden from My Wave");
    } else {
        emitToast("info", settings().language == "ru" ? "Ограничение для трека снято" : "Track unhidden");
    }
}

void AppController::handleLoadDislikedTracks() {
    const auto list = scClient_.dislikedTracksSnapshot();
    nlohmann::json tracks = nlohmann::json::array();
    for (const auto& t : list) {
        tracks.push_back(core::trackToJson(t));
    }
    emit("dislikedTracksLoaded", {
        {"tracks", std::move(tracks)},
        {"dislikedCount", list.size()},
    });
}

void AppController::handleLoadImagePalette(const std::string& url) {
    if (url.empty()) return;
    {
        std::scoped_lock lock(imagePaletteMutex_);
        if (const auto it = imagePaletteCache_.find(url); it != imagePaletteCache_.end()) {
            emit("imagePaletteLoaded", {
                {"url", url},
                {"c1", it->second.first},
                {"c2", it->second.second},
            });
            return;
        }
    }

    const auto resp = scClient_.http().get(url);
    if (!resp.ok() || resp.body.empty()) {
        return;
    }
    auto palette = extractAmbientPaletteFromBytes(resp.body);
    if (palette.first.empty()) {
        return;
    }
    {
        std::scoped_lock lock(imagePaletteMutex_);
        if (imagePaletteCache_.size() > 160) {
            imagePaletteCache_.clear();
        }
        imagePaletteCache_[url] = palette;
    }
    emit("imagePaletteLoaded", {
        {"url", url},
        {"c1", palette.first},
        {"c2", palette.second},
    });
}

void AppController::handleClearDisliked() {
    scClient_.clearDislikedTracks();
    emit("dislikedCleared", {{"dislikedCount", 0}});
    emitToast("info", settings().language == "ru" ? "Список скрытых треков очищен" : "Hidden tracks cleared");
}

void AppController::onVerifyCommentCompleted(
    int64_t trackId,
    int statusCode,
    const std::string& err,
    const std::string& responseBody) {
    std::optional<PendingCommentVerification> pending;
    {
        std::scoped_lock lock(verifyMutex_);
        if (pendingVerifyComment_ && (trackId <= 0 || pendingVerifyComment_->trackId == trackId)) {
            pending = std::move(pendingVerifyComment_);
            pendingVerifyComment_.reset();
        }
    }
    const int64_t targetTrackId = pending ? pending->trackId : trackId;
    if (statusCode >= 200 && statusCode < 300) {
        std::optional<core::User> meCopy;
        {
            std::scoped_lock lock(userMutex_);
            meCopy = currentUser_;
        }
        core::Comment c;
        try {
            c = core::parseCommentJson(nlohmann::json::parse(responseBody));
        } catch (...) {
        }
        if (c.body.empty() && pending) c.body = pending->commentBody;
        if (c.timestampMs < 0 && pending && pending->timestampMs >= 0) c.timestampMs = pending->timestampMs;
        if (meCopy) {
            if (c.userId <= 0) c.userId = meCopy->id;
            if (c.username.empty()) c.username = meCopy->username;
            if (c.avatarUrl.empty()) c.avatarUrl = meCopy->avatarUrl;
        }
        {
            std::scoped_lock lock(activeTrackMutex_);
            if (activeTrack_ && activeTrack_->id == targetTrackId) {
                activeTrack_->commentCount += 1;
            }
        }
        emit("commentAdded", {{"trackId", targetTrackId}, {"comment", core::commentToJson(c)}});
        emitToast("info", settings().language == "ru" ? "Комментарий опубликован" : "Comment posted");
        return;
    }

    emit("commentPostFailed", {{"trackId", targetTrackId}});
    const std::string msg = formatBrowserApiError(statusCode, err, responseBody);
    if (statusCode > 0 || !msg.empty()) {
        emitToast("error", msg);
    }
}

void AppController::handlePostComment(int64_t trackId, const std::string& body, int64_t timestampMs) {
    std::optional<core::User> meCopy;
    {
        std::scoped_lock lock(userMutex_);
        meCopy = currentUser_;
    }
    if (!meCopy || meCopy->id <= 0) {
        emitToast("info", settings().language == "ru" ? "Войдите в аккаунт SoundCloud, чтобы оставлять комментарии" : "Sign in to post comments");
        emit("commentPostFailed", {{"trackId", trackId}});
        return;
    }

    int64_t clampedTsMs = timestampMs;
    if (clampedTsMs >= 0) {
        std::scoped_lock lock(activeTrackMutex_);
        if (activeTrack_ && activeTrack_->id == trackId && activeTrack_->durationMs > 0) {
            clampedTsMs = std::min(clampedTsMs, activeTrack_->durationMs);
        }
    }

    // SoundCloud web frontend posts comments to api-v2 as application/x-www-form-urlencoded (body=...&timestamp=...),
    // with a flat JSON fallback if form encoding is rejected.
    std::string formBody = "body=" + soundcloud::HttpClient::urlEncode(body);
    if (clampedTsMs >= 0) {
        formBody += "&timestamp=" + std::to_string(clampedTsMs);
    }
    nlohmann::json v2Body{{"body", body}};
    if (clampedTsMs >= 0) {
        v2Body["timestamp"] = clampedTsMs;
    }
    const std::string jsonBody = core::safeJsonDump(v2Body);

    auto onPosted = [this, trackId, body, clampedTsMs, meCopy](const std::string& respBody) {
        {
            std::scoped_lock lock(verifyMutex_);
            if (pendingVerifyComment_ && pendingVerifyComment_->trackId == trackId) {
                pendingVerifyComment_.reset();
            }
        }
        core::Comment c;
        try {
            c = core::parseCommentJson(nlohmann::json::parse(respBody));
        } catch (...) {
        }
        if (c.body.empty()) c.body = body;
        if (c.timestampMs < 0 && clampedTsMs >= 0) c.timestampMs = clampedTsMs;
        if (c.userId <= 0) c.userId = meCopy->id;
        if (c.username.empty()) c.username = meCopy->username;
        if (c.avatarUrl.empty()) c.avatarUrl = meCopy->avatarUrl;

        {
            std::scoped_lock lock(activeTrackMutex_);
            if (activeTrack_ && activeTrack_->id == trackId) {
                activeTrack_->commentCount += 1;
            }
        }
        emit("commentAdded", {{"trackId", trackId}, {"comment", core::commentToJson(c)}});
        emitToast("info", settings().language == "ru" ? "Комментарий опубликован" : "Comment posted");
    };

    const std::string postUrl = scClient_.buildPostCommentUrl(trackId);
    const std::string token = scClient_.oauthToken();
    BrowserApiFn apiFn;
    {
        std::scoped_lock lock(cbMutex_);
        apiFn = browserApi_;
    }

    auto handle403 = [this, trackId, postUrl, body, clampedTsMs, token](
                         int statusCode,
                         const std::string& reqBody,
                         const std::string& err,
                         const std::string& challengeUrl,
                         const std::string& respBody) {
        const bool isChallenge = isBrowserChallenge403(challengeUrl, respBody);
        const std::string detail = formatBrowserApiError(statusCode, err, respBody);
        if (!isChallenge && !detail.empty() && detail != err && detail != "HTTP 403") {
            emitToast("error", detail);
            emit("commentPostFailed", {{"trackId", trackId}});
            return;
        }
        {
            std::scoped_lock lock(verifyMutex_);
            pendingVerifyComment_ = PendingCommentVerification{trackId, postUrl, reqBody, body, clampedTsMs, token};
        }
        emit("commentPostFailed", {{"trackId", trackId}});
        const std::string msg = settings().language == "ru"
                                    ? "SoundCloud запросил проверку браузера. Нажмите «Проверить», чтобы опубликовать комментарий."
                                    : "SoundCloud requested browser verification. Click Verify to post your comment.";
        emitToast("error", msg, "https://soundcloud.com/discover");
    };

    if (apiFn) {
        apiFn(postUrl, "POST", token, formBody,
            [this, apiFn, postUrl, token, formBody, jsonBody, onPosted, handle403, trackId](
                int statusCode,
                const std::string& err,
                const std::string& challengeUrl,
                const std::string& respBody) {
                if (statusCode >= 200 && statusCode < 300) {
                    onPosted(respBody);
                    return;
                }
                if (statusCode == 401 && !explicitSignOut_.load()) {
                    if (!token.empty()) {
                        std::scoped_lock lock(rejectedTokenMutex_);
                        lastRejectedToken_ = token;
                    }
                    sessionRestorePending_.store(true);
                    scClient_.clearExpiredToken();
                    requestSilentAuthRefreshAsync(false);
                    const std::string msg = settings().language == "ru"
                                                ? "Обновляю сессию SoundCloud, повторите действие через пару секунд."
                                                : "Refreshing SoundCloud session, please retry in a moment.";
                    emitToast("info", msg);
                    emit("commentPostFailed", {{"trackId", trackId}});
                    return;
                }
                const std::string detail = formatBrowserApiError(statusCode, err, respBody);
                const bool generic403 = (statusCode == 403) &&
                                        !isBrowserChallenge403(challengeUrl, respBody) &&
                                        (detail.empty() || detail == err || detail == "HTTP 403");
                if (statusCode == 400 || statusCode == 422 || generic403) {
                    apiFn(postUrl, "POST", token, jsonBody,
                        [this, onPosted, handle403, jsonBody, trackId, token](
                            int retryStatus,
                            const std::string& retryErr,
                            const std::string& retryChUrl,
                            const std::string& retryBody) {
                            if (retryStatus >= 200 && retryStatus < 300) {
                                onPosted(retryBody);
                                return;
                            }
                            if (retryStatus == 401 && !explicitSignOut_.load()) {
                                if (!token.empty()) {
                                    std::scoped_lock lock(rejectedTokenMutex_);
                                    lastRejectedToken_ = token;
                                }
                                sessionRestorePending_.store(true);
                                scClient_.clearExpiredToken();
                                requestSilentAuthRefreshAsync(false);
                                const std::string msg = settings().language == "ru"
                                                            ? "Обновляю сессию SoundCloud, повторите действие через пару секунд."
                                                            : "Refreshing SoundCloud session, please retry in a moment.";
                                emitToast("info", msg);
                                emit("commentPostFailed", {{"trackId", trackId}});
                                return;
                            }
                            if (retryStatus == 403) {
                                handle403(retryStatus, jsonBody, retryErr, retryChUrl, retryBody);
                                return;
                            }
                            emitToast("error", formatBrowserApiError(retryStatus, retryErr, retryBody));
                            emit("commentPostFailed", {{"trackId", trackId}});
                        });
                    return;
                }
                if (statusCode == 403) {
                    handle403(statusCode, formBody, err, challengeUrl, respBody);
                    return;
                }
                emitToast("error", detail);
                emit("commentPostFailed", {{"trackId", trackId}});
            });
        return;
    }

    std::string respBody;
    std::string err;
    if (scClient_.sendJsonRequest("POST", postUrl, formBody, &respBody, &err) ||
        scClient_.sendJsonRequest("POST", postUrl, jsonBody, &respBody, &err)) {
        onPosted(respBody);
    } else {
        emitToast("error", err.empty() ? "Request failed" : err);
        emit("commentPostFailed", {{"trackId", trackId}});
    }
}

void AppController::handleDeleteComment(int64_t trackId, int64_t commentId) {
    executeBrowserWrite(
        scClient_.buildDeleteCommentUrl(commentId),
        "DELETE",
        "",
        [this, trackId, commentId](const std::string&) {
            {
                std::scoped_lock lock(activeTrackMutex_);
                if (activeTrack_ && activeTrack_->id == trackId && activeTrack_->commentCount > 0) {
                    activeTrack_->commentCount -= 1;
                }
            }
            emit("commentDeleted", {{"trackId", trackId}, {"commentId", commentId}});
            emitToast("info", settings().language == "ru" ? "Комментарий удалён" : "Comment deleted");
        },
        [](int, const std::string&) {});
}

void AppController::handleCreatePlaylist(const std::string& title, bool isPublic, int64_t initialTrackId) {
    int64_t meId = 0;
    {
        std::scoped_lock lock(userMutex_);
        if (currentUser_) meId = currentUser_->id;
    }
    if (meId <= 0) {
        emitToast("info", settings().language == "ru" ? "Войдите в аккаунт SoundCloud" : "Sign in required");
        return;
    }

    std::vector<int64_t> ids;
    if (initialTrackId > 0) ids.push_back(initialTrackId);

    nlohmann::json reqBody{
        {"playlist", {
            {"title", title},
            {"sharing", isPublic ? "public" : "private"},
            {"tracks", ids},
        }},
    };

    executeBrowserWrite(
        scClient_.buildCreatePlaylistUrl(),
        "POST",
        core::safeJsonDump(reqBody),
        [this, title, initialTrackId](const std::string& respBody) {
            core::Playlist created;
            try {
                created = core::parsePlaylistJson(nlohmann::json::parse(respBody));
            } catch (...) {
            }
            if (created.id > 0) {
                emit("playlistCreated", {{"playlist", core::playlistToJson(created, true)}});
            }
            handleLibrary();
            const bool ru = (settings().language == "ru");
            if (initialTrackId > 0) {
                emitToast("info", ru ? ("Плейлист «" + title + "» создан и трек добавлен") : ("Playlist created & track added"));
            } else {
                emitToast("info", ru ? ("Плейлист «" + title + "» создан") : ("Playlist created"));
            }
        },
        [](int, const std::string&) {});
}

void AppController::handleModifyPlaylistTrack(int64_t playlistId, int64_t trackId, bool add) {
    std::string err;
    const auto pl = scClient_.fetchPlaylistDetail(playlistId, "", &err);
    if (!pl) {
        emitToast("error", err.empty() ? "Failed to load playlist" : err);
        return;
    }

    std::vector<int64_t> ids;
    bool alreadyExists = false;
    for (const auto& t : pl->tracks) {
        if (t.id <= 0) continue;
        if (t.id == trackId) {
            alreadyExists = true;
            if (!add) continue;
        }
        ids.push_back(t.id);
    }
    if (add && alreadyExists) {
        emitToast("info", settings().language == "ru" ? "Трек уже в этом плейлисте" : "Track is already in this playlist");
        return;
    }
    if (add) {
        ids.push_back(trackId);
    }

    nlohmann::json reqBody{{"playlist", {{"tracks", ids}}}};
    executeBrowserWrite(
        scClient_.buildPlaylistUrl(playlistId),
        "PUT",
        core::safeJsonDump(reqBody),
        [this, playlistId, add](const std::string&) {
            scClient_.invalidatePlaylistCache(playlistId);
            handlePlaylist(playlistId, "");
            handleLibrary();
            emitToast("info", settings().language == "ru"
                                  ? (add ? "Трек добавлен в плейлист" : "Трек удалён из плейлиста")
                                  : (add ? "Added to playlist" : "Removed from playlist"));
        },
        [](int, const std::string&) {});
}

void AppController::handleDeletePlaylist(int64_t playlistId) {
    executeBrowserWrite(
        scClient_.buildPlaylistUrl(playlistId),
        "DELETE",
        "",
        [this, playlistId](const std::string&) {
            scClient_.invalidatePlaylistCache(playlistId);
            handleLibrary();
            emit("playlistDeleted", {{"playlistId", playlistId}});
            emitToast("info", settings().language == "ru" ? "Плейлист удалён" : "Playlist deleted");
        },
        [](int, const std::string&) {});
}

void AppController::persistPlaybackState() {
    const auto snap = queue_.snapshot();
    if (snap.tracks.empty() || snap.currentIndex < 0) {
        return;
    }
    soundcloud::SavedPlaybackState state;
    state.tracks = snap.tracks;
    state.currentIndex = snap.currentIndex;
    state.shuffle = snap.shuffle;
    state.repeatMode = repeatModeToString(snap.repeat);

    const auto prog = audio_.progress();
    if (prog.state != audio::PlaybackState::Idle) {
        state.positionSec = prog.positionSec;
    } else {
        std::scoped_lock lock(activeTrackMutex_);
        if (pendingRestoreTrackId_ > 0) {
            state.positionSec = pendingRestorePosSec_;
        }
    }

    {
        std::scoped_lock lock(activeTrackMutex_);
        state.ctxKind = activeContext_.kind;
        state.ctxId = activeContext_.id;
        state.ctxUrn = activeContext_.urn;
        state.ctxTitle = activeContext_.title;
        state.ctxPermalinkUrl = activeContext_.permalinkUrl;
    }
    (void)scClient_.sessionStoreMut().savePlaybackState(state);
}

void AppController::restorePlaybackState() {
    auto saved = scClient_.sessionStoreMut().loadPlaybackState();
    if (saved.tracks.empty() || saved.currentIndex < 0 ||
        saved.currentIndex >= static_cast<int>(saved.tracks.size())) {
        emitQueueState();
        return;
    }

    PlaybackContext ctx;
    ctx.kind = saved.ctxKind;
    ctx.id = saved.ctxId;
    ctx.urn = saved.ctxUrn;
    ctx.title = saved.ctxTitle;
    ctx.permalinkUrl = saved.ctxPermalinkUrl;

    if (ctx.kind == "wave") {
        std::scoped_lock waveLock(waveMutex_);
        for (const auto& t : saved.tracks) {
            waveSeenIds_.insert(t.id);
        }
    }

    core::Track restoredTrack = saved.tracks[static_cast<size_t>(saved.currentIndex)];
    {
        std::scoped_lock lock(activeTrackMutex_);
        activeContext_ = ctx;
        activeTrack_ = restoredTrack;
        pendingRestoreTrackId_ = restoredTrack.id;
        pendingRestorePosSec_ = saved.positionSec;
        lastExtState_ = audio::PlaybackState::Paused;
        lastExtTrackId_ = restoredTrack.id;
    }

    queue_.setQueue(std::move(saved.tracks), saved.currentIndex);
    queue_.setShuffle(saved.shuffle);
    if (saved.repeatMode == "all") queue_.setRepeat(core::RepeatMode::All);
    else if (saved.repeatMode == "one") queue_.setRepeat(core::RepeatMode::One);
    else queue_.setRepeat(core::RepeatMode::Off);

    emitQueueState();
    emit("nowPlaying", {
        {"track", core::trackToJson(restoredTrack)},
        {"isSnipped", restoredTrack.isSnipped},
        {"codecLabel", ""},
        {"context", contextToJson(ctx)},
    });

    const double durSec = static_cast<double>(restoredTrack.durationMs) / 1000.0;
    emit("playbackProgress", {
        {"state", "paused"},
        {"positionSec", std::min(saved.positionSec, durSec > 0.0 ? durSec : saved.positionSec)},
        {"durationSec", durSec},
        {"bufferedSec", 0.0},
        {"errorMessage", ""},
    });

    if (!restoredTrack.waveformUrl.empty()) {
        const std::string wfUrl = restoredTrack.waveformUrl;
        const int64_t wfTrackId = restoredTrack.id;
        postTask([this, wfUrl, wfTrackId]() {
            const auto wf = scClient_.fetchWaveform(wfUrl);
            if (!wf.samples.empty()) {
                emit("waveformLoaded", {
                    {"trackId", wfTrackId},
                    {"samples", wf.samples},
                });
            }
        });
    }
}

void AppController::handleReportUiContext(const nlohmann::json& payload) {
    const std::string view = payload.value("view", "discover");
    const std::string title = payload.value("title", "");
    const std::string query = payload.value("query", "");
    const bool ru = (settings().language == "ru");

    std::string details = ru ? "В главном меню" : "Main menu";
    std::string st = ru ? "Обзор и миксы" : "Discover & mixes";
    if (view == "discover") {
        details = ru ? "В главном меню" : "Main menu";
        st = ru ? "Обзор и миксы" : "Discover & mixes";
    } else if (view == "stream") {
        details = ru ? "Просматривает ленту" : "Browsing Stream";
        st = ru ? "Подписки и репосты" : "Feed & reposts";
    } else if (view == "likes") {
        details = ru ? "Просматривает лайки" : "Browsing Likes";
        st = ru ? "Понравившиеся треки" : "Liked tracks";
    } else if (view == "library") {
        details = ru ? "В медиатеке" : "In Library";
        st = ru ? "Плейлисты и альбомы" : "Playlists & albums";
    } else if (view == "history") {
        details = ru ? "Просматривает историю" : "Viewing History";
        st = ru ? "Недавно прослушанное" : "Recently played tracks";
    } else if (view == "offline") {
        details = ru ? "Офлайн-библиотека" : "Offline library";
        st = ru ? "Сохранённые треки" : "Saved local tracks";
    } else if (view == "stats") {
        details = ru ? "Статистика прослушиваний" : "Listening stats";
        st = ru ? "Топ треков и артистов" : "Top tracks & artists";
    } else if (view == "search") {
        details = ru ? "Ищет музыку" : "Searching music";
        st = !query.empty() ? (std::string(ru ? "Запрос: " : "Query: ") + query) : (ru ? "Поиск в Soundline" : "Soundline Search");
    } else if (view == "playlist") {
        details = ru ? "Просматривает микс/плейлист" : "Viewing mix/playlist";
        st = !title.empty() ? title : (ru ? "Треклист" : "Tracklist");
    } else if (view == "artist") {
        details = ru ? "Профиль исполнителя" : "Viewing artist profile";
        st = !title.empty() ? title : "Soundline";
    } else if (view == "settings") {
        details = ru ? "В настройках" : "In Settings";
        st = ru ? "Настройка звука и обхода" : "Audio & network setup";
    } else if (view == "now") {
        details = ru ? "Экран трека" : "Now playing view";
        st = !title.empty() ? title : "Soundline";
    }
    uiInNowView_.store(view == "now", std::memory_order_relaxed);

    const auto prog = audio_.progress();
    std::scoped_lock lock(activeTrackMutex_);
    uiViewDetails_ = std::move(details);
    uiViewState_ = std::move(st);
    pushDiscordPresenceLocked(activeTrack_, prog.state, prog.positionSec, prog.durationSec);
}

void AppController::handleSetAudioDsp(const nlohmann::json& payload) {
    {
        std::scoped_lock lock(settingsMutex_);
        if (payload.contains("boostPercent") && payload["boostPercent"].is_number_integer()) {
            settings_.boostPercent = std::clamp(payload["boostPercent"].get<int>(), 0, 600);
            audio_.setBoostPercent(settings_.boostPercent);
        }
        bool appliedNamedPreset = false;
        if (payload.contains("eqPreset") && payload["eqPreset"].is_string()) {
            const auto presetStr = payload["eqPreset"].get<std::string>();
            if (presetStr == "default" || presetStr == "voice" || presetStr == "bass" ||
                presetStr == "club" || presetStr == "custom") {
                settings_.eqPreset = presetStr;
                if (presetStr != "custom") {
                    audio_.setEqPreset(audio::eqPresetFromString(presetStr));
                    settings_.eqBandsDb = audio_.eqBandsDb();
                    appliedNamedPreset = true;
                }
            }
        }
        if (!appliedNamedPreset && payload.contains("eqBands") && payload["eqBands"].is_array()) {
            const auto& arr = payload["eqBands"];
            for (size_t i = 0; i < settings_.eqBandsDb.size() && i < arr.size(); ++i) {
                if (arr[i].is_number()) {
                    const float val = arr[i].get<float>();
                    settings_.eqBandsDb[i] = std::isfinite(val) ? std::clamp(val, -12.0f, 12.0f) : 0.0f;
                }
            }
            settings_.eqPreset = "custom";
            audio_.setEqBandsDb(settings_.eqBandsDb, true);
        } else if (settings_.eqPreset == "custom" && payload.contains("eqPreset")) {
            audio_.setEqBandsDb(settings_.eqBandsDb, true);
        }
        if (payload.contains("playbackSpeed") && payload["playbackSpeed"].is_number()) {
            const float sp = payload["playbackSpeed"].get<float>();
            if (std::isfinite(sp)) {
                settings_.playbackSpeed = std::clamp(sp, 0.50f, 1.50f);
                audio_.setPlaybackSpeed(settings_.playbackSpeed);
            }
        }
        if (payload.contains("preservePitch") && payload["preservePitch"].is_boolean()) {
            settings_.preservePitch = payload["preservePitch"].get<bool>();
            audio_.setPreservePitch(settings_.preservePitch);
        }
        if (payload.contains("reverbPercent") && payload["reverbPercent"].is_number_integer()) {
            settings_.reverbPercent = std::clamp(payload["reverbPercent"].get<int>(), 0, 100);
            audio_.setReverbPercent(settings_.reverbPercent);
        }
        if (payload.contains("normalizeVolume") && payload["normalizeVolume"].is_boolean()) {
            settings_.normalizeVolume = payload["normalizeVolume"].get<bool>();
            audio_.setNormalizeVolume(settings_.normalizeVolume);
        }
        if (payload.contains("crossfadeSeconds") && payload["crossfadeSeconds"].is_number_integer()) {
            settings_.crossfadeSeconds = std::clamp(payload["crossfadeSeconds"].get<int>(), 0, 8);
            audio_.setCrossfadeSeconds(settings_.crossfadeSeconds);
        }
        settingsStore_.save(settings_);
    }
    const auto s = settings();
    emit("dspUpdated", {
        {"boostPercent", s.boostPercent},
        {"eqPreset", s.eqPreset},
        {"eqBands", s.eqBandsDb},
        {"playbackSpeed", s.playbackSpeed},
        {"preservePitch", s.preservePitch},
        {"reverbPercent", s.reverbPercent},
        {"normalizeVolume", s.normalizeVolume},
        {"crossfadeSeconds", s.crossfadeSeconds},
    });
}

void AppController::handleUpdateSettings(const nlohmann::json& payload) {
    bool deviceChanged = false;
    bool networkChanged = false;
    bool overlayChanged = false;
    bool tasteSourcesChanged = false;
    bool waveFilterChanged = false;
    std::string newDeviceId;
    {
        std::scoped_lock lock(settingsMutex_);
        if (payload.contains("language") && payload["language"].is_string()) {
            const auto lang = payload["language"].get<std::string>();
            if (lang == "ru" || lang == "en") {
                settings_.language = lang;
            }
        }
        if (payload.contains("theme") && payload["theme"].is_string()) {
            const auto th = payload["theme"].get<std::string>();
            if (th == "studio-warm" || th == "obsidian" || th == "midnight-ink" ||
                th == "forest-tape" || th == "daylight" || th == "rose-pink" ||
                th == "monochrome") {
                settings_.theme = th;
            }
        }
        if (payload.contains("iconPack") && payload["iconPack"].is_string()) {
            const auto ip = payload["iconPack"].get<std::string>();
            if (ip == "auto" || ip == "rounded" || ip == "sharp" ||
                ip == "duotone" || ip == "minimal" || ip == "solid") {
                settings_.iconPack = ip;
            }
        }
        if (payload.contains("fontFamily") && payload["fontFamily"].is_string()) {
            const auto ff = payload["fontFamily"].get<std::string>();
            if (ff == "segoe" || ff == "bahnschrift" || ff == "trebuchet" ||
                ff == "candara" || ff == "serif" || ff == "mono" ||
                ff == "tahoma" || ff == "custom") {
                settings_.fontFamily = ff;
            }
        }
        if (payload.contains("customFontName") && payload["customFontName"].is_string()) {
            settings_.customFontName = payload["customFontName"].get<std::string>();
        }
        if (payload.contains("fpsLimit") && payload["fpsLimit"].is_number_integer()) {
            const int fps = payload["fpsLimit"].get<int>();
            settings_.fpsLimit = fps <= 30 ? 30 : (fps <= 60 ? 60 : (fps <= 120 ? 120 : 240));
            fpsLimit_.store(settings_.fpsLimit, std::memory_order_relaxed);
        }
        if (payload.contains("reduceAnimations") && payload["reduceAnimations"].is_boolean()) {
            settings_.reduceAnimations = payload["reduceAnimations"].get<bool>();
        }
        if (payload.contains("audioDeviceId") && payload["audioDeviceId"].is_string()) {
            newDeviceId = payload["audioDeviceId"].get<std::string>();
            if (newDeviceId != settings_.audioDeviceId) {
                settings_.audioDeviceId = newDeviceId;
                deviceChanged = true;
            }
        }
        if (payload.contains("cacheMaxMb") && payload["cacheMaxMb"].is_number_integer()) {
            settings_.cacheMaxMb = std::clamp(payload["cacheMaxMb"].get<int>(), 16, 2048);
            cache_.setMaxBytes(static_cast<uint64_t>(settings_.cacheMaxMb) * 1024ULL * 1024ULL);
        }
        if (payload.contains("globalMediaKeys") && payload["globalMediaKeys"].is_boolean()) {
            settings_.globalMediaKeys = payload["globalMediaKeys"].get<bool>();
        }
        bool customHkChanged = false;
        if (payload.contains("minimizeToTray") && payload["minimizeToTray"].is_boolean()) {
            settings_.minimizeToTray = payload["minimizeToTray"].get<bool>();
        }
        if (payload.contains("customHotkeysEnabled") && payload["customHotkeysEnabled"].is_boolean()) {
            settings_.customHotkeysEnabled = payload["customHotkeysEnabled"].get<bool>();
            customHkChanged = true;
        }
        auto updateHkField = [&](const char* key, std::string& field) {
            if (payload.contains(key) && payload[key].is_string()) {
                const auto val = payload[key].get<std::string>();
                if (val != field) {
                    field = val;
                    customHkChanged = true;
                }
            }
        };
        updateHkField("hkPlayPause", settings_.hkPlayPause);
        updateHkField("hkNext", settings_.hkNext);
        updateHkField("hkPrev", settings_.hkPrev);
        updateHkField("hkLike", settings_.hkLike);
        updateHkField("hkMiniMode", settings_.hkMiniMode);
        bool discordChanged = false;
        if (payload.contains("discordRpc") && payload["discordRpc"].is_boolean()) {
            settings_.discordRpc = payload["discordRpc"].get<bool>();
            discord_.setEnabled(settings_.discordRpc);
            discordChanged = true;
        }
        if (payload.contains("discordClientId") && payload["discordClientId"].is_string()) {
            const auto cid = payload["discordClientId"].get<std::string>();
            if (!cid.empty()) {
                settings_.discordClientId = cid;
                discord_.setClientId(cid);
                discordChanged = true;
            }
        }
        if (payload.contains("discordStatusMode") && payload["discordStatusMode"].is_string()) {
            const auto sm = payload["discordStatusMode"].get<std::string>();
            if ((sm == "app" || sm == "track" || sm == "artist") && sm != settings_.discordStatusMode) {
                settings_.discordStatusMode = sm;
                discordChanged = true;
            }
        }
        if (payload.contains("discordUseCustomText") && payload["discordUseCustomText"].is_boolean()) {
            const bool val = payload["discordUseCustomText"].get<bool>();
            if (val != settings_.discordUseCustomText) {
                settings_.discordUseCustomText = val;
                discordChanged = true;
            }
        }
        if (payload.contains("discordCustomDetails") && payload["discordCustomDetails"].is_string()) {
            const auto val = payload["discordCustomDetails"].get<std::string>();
            if (val != settings_.discordCustomDetails) {
                settings_.discordCustomDetails = val;
                discordChanged = true;
            }
        }
        if (payload.contains("discordCustomState") && payload["discordCustomState"].is_string()) {
            const auto val = payload["discordCustomState"].get<std::string>();
            if (val != settings_.discordCustomState) {
                settings_.discordCustomState = val;
                discordChanged = true;
            }
        }
        if (payload.contains("discordShowArtwork") && payload["discordShowArtwork"].is_boolean()) {
            const bool val = payload["discordShowArtwork"].get<bool>();
            if (val != settings_.discordShowArtwork) {
                settings_.discordShowArtwork = val;
                discordChanged = true;
            }
        }
        if (payload.contains("discordShowTimestamps") && payload["discordShowTimestamps"].is_boolean()) {
            const bool val = payload["discordShowTimestamps"].get<bool>();
            if (val != settings_.discordShowTimestamps) {
                settings_.discordShowTimestamps = val;
                discordChanged = true;
            }
        }
        if (payload.contains("discordShowButton") && payload["discordShowButton"].is_boolean()) {
            const bool val = payload["discordShowButton"].get<bool>();
            if (val != settings_.discordShowButton) {
                settings_.discordShowButton = val;
                discordChanged = true;
            }
        }
        if (payload.contains("autoCheckUpdates") && payload["autoCheckUpdates"].is_boolean()) {
            settings_.autoCheckUpdates = payload["autoCheckUpdates"].get<bool>();
        }
        if (payload.contains("autoInstallUpdates") && payload["autoInstallUpdates"].is_boolean()) {
            settings_.autoInstallUpdates = payload["autoInstallUpdates"].get<bool>();
        }
        if (payload.contains("shareOnlinePresence") && payload["shareOnlinePresence"].is_boolean()) {
            settings_.shareOnlinePresence = payload["shareOnlinePresence"].get<bool>();
        }
        if (payload.contains("streamOverlayEnabled") && payload["streamOverlayEnabled"].is_boolean()) {
            const bool val = payload["streamOverlayEnabled"].get<bool>();
            if (val != settings_.streamOverlayEnabled) {
                settings_.streamOverlayEnabled = val;
                overlayChanged = true;
            }
        }
        if (payload.contains("streamOverlayPort") && payload["streamOverlayPort"].is_number_integer()) {
            const int port = std::clamp(payload["streamOverlayPort"].get<int>(), 1024, 65535);
            if (port != settings_.streamOverlayPort) {
                settings_.streamOverlayPort = port;
                overlayChanged = true;
            }
        }
        if (payload.contains("networkMode") && payload["networkMode"].is_string()) {
            const auto nm = payload["networkMode"].get<std::string>();
            if (nm == "auto" || nm == "bypass" || nm == "direct" || nm == "custom") {
                if (nm != settings_.networkMode) {
                    settings_.networkMode = nm;
                    networkChanged = true;
                }
            }
        }
        if (payload.contains("customProxy") && payload["customProxy"].is_string()) {
            const auto cp = payload["customProxy"].get<std::string>();
            if (cp != settings_.customProxy) {
                settings_.customProxy = cp;
                networkChanged = true;
            }
        }
        auto updateTasteFlag = [&](const char* key, bool& field) {
            if (payload.contains(key) && payload[key].is_boolean()) {
                const bool val = payload[key].get<bool>();
                if (val != field) {
                    field = val;
                    tasteSourcesChanged = true;
                }
            }
        };
        updateTasteFlag("tasteUseLikes", settings_.tasteUseLikes);
        updateTasteFlag("tasteUseHistory", settings_.tasteUseHistory);
        updateTasteFlag("tasteUseStats", settings_.tasteUseStats);
        updateTasteFlag("tasteUseMixes", settings_.tasteUseMixes);
        if (!settings_.tasteUseLikes && !settings_.tasteUseHistory &&
            !settings_.tasteUseStats && !settings_.tasteUseMixes) {
            settings_.tasteUseLikes = true;
        }
        if (payload.contains("waveMinPlays") && payload["waveMinPlays"].is_number_integer()) {
            const int mp = std::clamp(payload["waveMinPlays"].get<int>(), 0, 1000000);
            if (mp != settings_.waveMinPlays) {
                settings_.waveMinPlays = mp;
                waveFilterChanged = true;
            }
        }
        settingsStore_.save(settings_);
    }

    if (deviceChanged) {
        audio_.setOutputDevice(newDeviceId);
    }

    const auto s = settings();
    if (tasteSourcesChanged || waveFilterChanged) {
        scClient_.setTasteSourceConfig({
            s.tasteUseLikes,
            s.tasteUseHistory,
            s.tasteUseStats,
            s.tasteUseMixes,
            s.waveMinPlays,
        });
        if (tasteSourcesChanged && payload.value("refreshTaste", true)) {
            postTask([this]() { syncTasteAndEmit(true); });
        }
    }
    if (networkChanged) {
        bypassProxy_.configure(soundcloud::networkModeFromString(s.networkMode), s.customProxy);
        postTask([this]() { (void)bypassProxy_.runConnectivityCheck(); });
    }
    if (payload.contains("shareOnlinePresence") && payload["shareOnlinePresence"].is_boolean()) {
        const bool enabled = payload["shareOnlinePresence"].get<bool>();
        if (enabled) {
            postTask([this]() { handlePulsePing(true); });
        } else {
            postTask([this]() { pulseClient_.sendBye(); });
        }
    }
    if (overlayChanged) {
        (void)overlayServer_.configure(s.streamOverlayEnabled, s.streamOverlayPort);
    }
    {
        MediaKeysToggleFn toggleFn;
        CustomHotkeysFn hkFn;
        {
            std::scoped_lock lock(cbMutex_);
            toggleFn = mediaKeysToggle_;
            hkFn = customHotkeys_;
        }
        if (toggleFn) toggleFn(s.globalMediaKeys);
        if (hkFn) {
            hkFn(platform::CustomHotkeyBindings{
                s.customHotkeysEnabled, s.hkPlayPause, s.hkNext, s.hkPrev, s.hkLike, s.hkMiniMode
            });
        }
    }
    emit("settingsUpdated", {
        {"volume", s.volume},
        {"muted", s.muted},
        {"boostPercent", s.boostPercent},
        {"eqPreset", s.eqPreset},
        {"eqBands", s.eqBandsDb},
        {"playbackSpeed", s.playbackSpeed},
        {"preservePitch", s.preservePitch},
        {"reverbPercent", s.reverbPercent},
        {"normalizeVolume", s.normalizeVolume},
        {"crossfadeSeconds", s.crossfadeSeconds},
        {"audioDeviceId", s.audioDeviceId},
        {"language", s.language},
        {"theme", s.theme},
        {"iconPack", s.iconPack},
        {"fontFamily", s.fontFamily},
        {"customFontName", s.customFontName},
        {"fpsLimit", s.fpsLimit},
        {"reduceAnimations", s.reduceAnimations},
        {"cacheMaxMb", s.cacheMaxMb},
        {"globalMediaKeys", s.globalMediaKeys},
        {"minimizeToTray", s.minimizeToTray},
        {"customHotkeysEnabled", s.customHotkeysEnabled},
        {"hkPlayPause", s.hkPlayPause},
        {"hkNext", s.hkNext},
        {"hkPrev", s.hkPrev},
        {"hkLike", s.hkLike},
        {"hkMiniMode", s.hkMiniMode},
        {"discordRpc", s.discordRpc},
        {"discordClientId", s.discordClientId},
        {"discordStatusMode", s.discordStatusMode},
        {"discordUseCustomText", s.discordUseCustomText},
        {"discordCustomDetails", s.discordCustomDetails},
        {"discordCustomState", s.discordCustomState},
        {"discordShowArtwork", s.discordShowArtwork},
        {"discordShowTimestamps", s.discordShowTimestamps},
        {"discordShowButton", s.discordShowButton},
        {"autoCheckUpdates", s.autoCheckUpdates},
        {"autoInstallUpdates", s.autoInstallUpdates},
        {"shareOnlinePresence", s.shareOnlinePresence},
        {"streamOverlayEnabled", s.streamOverlayEnabled},
        {"streamOverlayPort", s.streamOverlayPort},
        {"streamOverlayRunning", overlayServer_.isRunning()},
        {"networkMode", s.networkMode},
        {"customProxy", s.customProxy},
        {"tasteUseLikes", s.tasteUseLikes},
        {"tasteUseHistory", s.tasteUseHistory},
        {"tasteUseStats", s.tasteUseStats},
        {"tasteUseMixes", s.tasteUseMixes},
        {"waveMinPlays", s.waveMinPlays},
    });
    if (s.discordRpc) {
        const auto p = audio_.progress();
        std::scoped_lock lock(activeTrackMutex_);
        pushDiscordPresenceLocked(activeTrack_, p.state, p.positionSec, p.durationSec);
    }
    if (overlayServer_.isRunning()) {
        pushStreamOverlayState(audio_.progress());
    }
}

void AppController::pushStreamOverlayState(const audio::PlaybackProgress& p) {
    std::optional<core::Track> tr;
    {
        std::scoped_lock lock(activeTrackMutex_);
        tr = activeTrack_;
    }
    const auto s = settings();
    const bool isPlaying = (p.state == audio::PlaybackState::Playing);
    const std::string stStr = playbackStateToString(p.state);

    nlohmann::json specArr = nlohmann::json::array();
    if (isPlaying) {
        const auto bands = audio_.spectrumBands();
        // Downsample 64 bins into 16 clean bars for the overlay equalizer
        for (size_t i = 0; i < 16; ++i) {
            float peak = 0.0f;
            const size_t start = i * 4;
            for (size_t k = 0; k < 4 && (start + k) < bands.size(); ++k) {
                peak = std::max(peak, bands[start + k]);
            }
            specArr.push_back(std::clamp(peak, 0.0f, 1.0f));
        }
    }

    nlohmann::json trackJson = nullptr;
    if (tr && !tr->title.empty()) {
        trackJson = {
            {"id", tr->id},
            {"title", tr->title},
            {"artist", tr->artistName},
            {"artworkUrl", tr->artworkUrl},
            {"genre", tr->genre},
            {"durationSec", static_cast<double>(tr->durationMs) / 1000.0},
        };
    }

    const nlohmann::json payload{
        {"playing", isPlaying || p.state == audio::PlaybackState::Buffering},
        {"state", stStr},
        {"track", std::move(trackJson)},
        {"positionSec", std::max(0.0, p.positionSec)},
        {"durationSec", std::max(0.0, p.durationSec > 0.0 ? p.durationSec : (tr ? static_cast<double>(tr->durationMs) / 1000.0 : 0.0))},
        {"playbackSpeed", s.playbackSpeed},
        {"liked", tr ? tr->liked : false},
        {"theme", s.theme},
        {"fontFamily", s.fontFamily},
        {"customFontName", s.customFontName},
        {"language", s.language},
        {"spectrum", std::move(specArr)},
    };
    overlayServer_.setStateJson(core::safeJsonDump(payload));
}

void AppController::handleLoadChangelog(bool forceRefresh) {
    const int64_t nowSec = std::chrono::duration_cast<std::chrono::seconds>(
                               std::chrono::system_clock::now().time_since_epoch())
                               .count();
    std::vector<soundcloud::ChangelogEntry> cached;
    int64_t fetchedAt = 0;
    {
        std::scoped_lock lock(updateMutex_);
        cached = changelogCache_;
        fetchedAt = changelogFetchedSec_;
    }

    auto emitList = [this](bool ok, const std::vector<soundcloud::ChangelogEntry>& list, const std::string& err) {
        nlohmann::json arr = nlohmann::json::array();
        for (const auto& item : list) {
            arr.push_back({
                {"sha", item.sha},
                {"message", item.message},
                {"date", item.date},
                {"url", item.url},
            });
        }
        emit("changelogLoaded", {
            {"ok", ok},
            {"items", std::move(arr)},
            {"error", err},
        });
    };

    if (!forceRefresh && !cached.empty() && (nowSec - fetchedAt) < 300) {
        emitList(true, cached, "");
        return;
    }

    std::string err;
    auto fresh = pulseClient_.fetchChangelog(&shuttingDown_, &err);
    if (shuttingDown_.load()) {
        return;
    }
    if (!fresh.empty()) {
        {
            std::scoped_lock lock(updateMutex_);
            changelogCache_ = fresh;
            changelogFetchedSec_ = nowSec;
        }
        emitList(true, fresh, "");
    } else if (!cached.empty()) {
        emitList(true, cached, err);
    } else {
        emitList(false, {}, err.empty() ? "Changelog unavailable" : err);
    }
}

void AppController::emitUpdateState(bool checking, bool installing, int progressPct, const std::string& error) {
    std::optional<core::UpdateManifest> upd;
    {
        std::scoped_lock lock(updateMutex_);
        upd = availableUpdate_;
    }
    nlohmann::json payload{
        {"checking", checking},
        {"installing", installing},
        {"progress", progressPct},
        {"error", error},
        {"currentVersion", SOUNDLINE_VERSION},
        {"currentCommit", SOUNDLINE_COMMIT_SHA},
        {"available", upd.has_value()},
    };
    if (upd) {
        payload["version"] = upd->version;
        payload["commit"] = upd->commit;
        payload["builtAt"] = upd->builtAt;
        payload["notes"] = upd->notes;
        payload["url"] = upd->url;
        payload["sizeBytes"] = upd->sizeBytes;
    }
    emit("updateState", payload);
}

void AppController::handleCheckUpdates(bool silent) {
    if (shuttingDown_.load() || updateCheckBusy_.exchange(true)) {
        return;
    }
    emitUpdateState(true, false, 0, "");
    const auto res = pulseClient_.checkForUpdates(SOUNDLINE_VERSION, SOUNDLINE_COMMIT_SHA, &shuttingDown_, SOUNDLINE_BUILD_EPOCH);
    updateCheckBusy_.store(false);
    if (shuttingDown_.load()) {
        return;
    }

    const bool ru = (settings().language == "ru");
    if (!res.ok) {
        emitUpdateState(false, false, 0, res.error);
        if (!silent) {
            emitToast("error", (ru ? "Не удалось проверить обновления: " : "Update check failed: ") + res.error);
        }
        return;
    }

    if (res.updateAvailable) {
        {
            std::scoped_lock lock(updateMutex_);
            availableUpdate_ = res.remote;
        }
        emitUpdateState(false, false, 0, "");
        if (silent && !justUpdated_.load() && settings().autoInstallUpdates &&
            core::isValidSha256Hex(res.remote.sha256)) {
            const std::string tag = res.remote.commit.empty()
                ? res.remote.version
                : (res.remote.version + " · " + res.remote.commit.substr(0, 7));
            emitToast(
                "info",
                ru ? ("Найдено обновление (" + tag + ") — скачиваем и устанавливаем…")
                   : ("Update found (" + tag + ") — downloading and installing…"));
            handleInstallUpdate();
        }
    } else {
        {
            std::scoped_lock lock(updateMutex_);
            availableUpdate_.reset();
        }
        emitUpdateState(false, false, 0, "");
        if (!silent) {
            emitToast("info", ru ? "У вас последняя версия Soundline" : "Soundline is up to date");
        }
    }
}

void AppController::handleInstallUpdate() {
    if (shuttingDown_.load() || updateInstallBusy_.exchange(true)) {
        return;
    }
    std::optional<core::UpdateManifest> upd;
    {
        std::scoped_lock lock(updateMutex_);
        upd = availableUpdate_;
    }
    const bool ru = (settings().language == "ru");
    if (!upd) {
        updateInstallBusy_.store(false);
        handleCheckUpdates(false);
        return;
    }

    const auto exePath = platform::currentExecutablePath();
    if (exePath.empty()) {
        updateInstallBusy_.store(false);
        emitUpdateState(false, false, 0, "Executable path unavailable");
        return;
    }
    const std::filesystem::path stagingPath(exePath.wstring() + L".new");

    emitUpdateState(false, true, 1, "");
    std::string dlErr;
    bool downloaded = pulseClient_.downloadUpdate(
        *upd,
        stagingPath,
        [this](int pct) {
            emitUpdateState(false, true, pct, "");
        },
        &shuttingDown_,
        &dlErr);

    // If the cached manifest went stale while a new CI build landed, refresh it once and retry.
    if (!downloaded && dlErr.find("SHA-256") != std::string::npos && !shuttingDown_.load()) {
        const auto fresh = pulseClient_.checkForUpdates(SOUNDLINE_VERSION, SOUNDLINE_COMMIT_SHA, &shuttingDown_, SOUNDLINE_BUILD_EPOCH);
        if (fresh.ok && fresh.updateAvailable && core::isValidSha256Hex(fresh.remote.sha256)) {
            {
                std::scoped_lock lock(updateMutex_);
                availableUpdate_ = fresh.remote;
            }
            upd = fresh.remote;
            emitUpdateState(false, true, 1, "");
            dlErr.clear();
            downloaded = pulseClient_.downloadUpdate(
                *upd,
                stagingPath,
                [this](int pct) {
                    emitUpdateState(false, true, pct, "");
                },
                &shuttingDown_,
                &dlErr);
        } else if (fresh.ok && !fresh.updateAvailable) {
            {
                std::scoped_lock lock(updateMutex_);
                availableUpdate_.reset();
            }
            updateInstallBusy_.store(false);
            emitUpdateState(false, false, 0, "");
            emitToast("info", ru ? "У вас последняя версия Soundline" : "Soundline is up to date");
            return;
        }
    }

    if (!downloaded) {
        updateInstallBusy_.store(false);
        emitUpdateState(false, false, 0, dlErr);
        emitToast(
            "error",
            (ru ? "Не удалось скачать обновление: " : "Update download failed: ") + dlErr);
        return;
    }

    std::string installErr;
    if (!platform::installUpdateAndLaunch(stagingPath, &installErr)) {
        updateInstallBusy_.store(false);
        emitUpdateState(false, false, 0, installErr);
        emitToast(
            "error",
            (ru ? "Не удалось установить обновление: " : "Update install failed: ") + installErr);
        return;
    }

    updateInstallBusy_.store(false);
    WindowCmdFn wFn;
    {
        std::scoped_lock lock(cbMutex_);
        wFn = windowCmd_;
    }
    if (wFn) {
        wFn("exitApp");
    }
}

void AppController::handlePulsePing(bool force, bool notifyOnDone) {
    if (shuttingDown_.load()) {
        return;
    }
    if (pulsePingBusy_.exchange(true)) {
        return;
    }
    const auto s = settings();
    const bool ru = (s.language == "ru");
    std::optional<core::PulseStats> st;
    if (s.shareOnlinePresence) {
        const auto p = audio_.progress();
        const bool listening = (p.state == audio::PlaybackState::Playing);
        st = pulseClient_.sendPing(listening, SOUNDLINE_VERSION, &shuttingDown_);
        if (st) {
            pulseHasPinged_.store(true, std::memory_order_relaxed);
        }
    } else if (force) {
        st = pulseClient_.fetchStats(&shuttingDown_);
    }
    pulsePingBusy_.store(false);

    if (shuttingDown_.load()) {
        return;
    }
    if (st) {
        {
            std::scoped_lock lock(updateMutex_);
            lastPulseStats_ = *st;
        }
        emit("pulseStats", {
            {"ok", true},
            {"refreshed", notifyOnDone},
            {"online", st->online},
            {"listening", st->listening},
            {"win", st->win},
            {"android", st->android},
            {"updatedAt", st->updatedAt},
        });
    } else if (notifyOnDone) {
        emit("pulseStats", {{"ok", false}, {"refreshed", true}});
        emitToast("error", ru ? "Не удалось обновить онлайн" : "Failed to refresh online count");
    }
}

void AppController::persistQueueState() {
    const auto snap = queue_.snapshot();
    const auto prog = audio_.progress();
    PlaybackContext ctxCopy;
    {
        std::scoped_lock lock(activeTrackMutex_);
        ctxCopy = activeContext_;
    }
    soundcloud::PersistedQueueData pq;
    pq.tracks = snap.tracks;
    pq.currentIndex = snap.currentIndex;
    pq.shuffle = snap.shuffle;
    pq.repeat = snap.repeat;
    pq.positionSec = prog.positionSec;
    pq.contextKind = ctxCopy.kind;
    pq.contextId = ctxCopy.id;
    pq.contextUrn = ctxCopy.urn;
    pq.contextTitle = ctxCopy.title;
    pq.contextPermalinkUrl = ctxCopy.permalinkUrl;
    sessionStore_.saveQueue(pq);
}

void AppController::openLocalFiles(const std::vector<std::string>& filePaths, bool autoPlay) {
    if (filePaths.empty()) {
        return;
    }
    if (!bootstrapped_.load()) {
        std::scoped_lock lock(startupFilesMutex_);
        pendingStartupFiles_.insert(pendingStartupFiles_.end(), filePaths.begin(), filePaths.end());
        return;
    }
    postTask([this, filePaths, autoPlay]() {
        handleOpenLocalFiles(filePaths, autoPlay);
    });
}

void AppController::handleOpenLocalFiles(const std::vector<std::string>& filePaths, bool autoPlay) {
    std::vector<core::Track> localTracks;
    localTracks.reserve(filePaths.size());
    const bool ru = (settings().language == "ru");

    for (const auto& utf8Path : filePaths) {
        if (utf8Path.empty()) continue;
        const std::filesystem::path fsPath = pathFromUtf8(utf8Path);
        if (!platform::isSupportedAudioFile(fsPath)) {
            continue;
        }
        const auto meta = platform::readLocalAudioMetadata(fsPath);
        core::Track tr;
        tr.id = makeLocalFileTrackId(utf8Path);
        tr.urn = "local:file:" + utf8Path;
        if (!meta.title.empty()) {
            tr.title = meta.title;
        } else {
            const auto stemU8 = fsPath.stem().u8string();
            tr.title.assign(reinterpret_cast<const char*>(stemU8.data()), stemU8.size());
        }
        tr.artistName = !meta.artist.empty() ? meta.artist : (ru ? "Локальный файл" : "Local file");
        tr.durationMs = meta.durationMs;
        tr.fullDurationMs = meta.durationMs;
        tr.policy = "ALLOW";
        core::Transcoding tc;
        tc.url = utf8Path;
        tc.protocol = "file";
        tc.mimeType = mimeTypeForAudioPath(fsPath);
        tc.preset = "local";
        tc.quality = "hq";
        tr.transcodings.push_back(std::move(tc));
        localTracks.push_back(std::move(tr));
    }

    if (localTracks.empty()) {
        emitToast("error", ru ? "Не удалось открыть аудиофайл" : "Unable to open audio file");
        return;
    }

    {
        std::scoped_lock lock(activeTrackMutex_);
        activeContext_ = PlaybackContext{"local", 0, "local:files", ru ? "Файлы с ПК" : "Local files", ""};
        pendingRestoreTrackId_ = 0;
        pendingRestorePosSec_ = 0.0;
    }

    queue_.setQueue(localTracks, 0);
    emitQueueState();
    if (autoPlay) {
        playCurrentInQueue();
    }
    emit("localFilesOpened", {
        {"count", localTracks.size()},
        {"title", localTracks.front().title},
    });
}

void AppController::playCurrentInQueue() {
    if (auto current = queue_.current()) {
        playTrackObject(*current, false);
    }
}

void AppController::playTrackObject(const core::Track& track, bool preferCrossfade) {
    const uint64_t gen = playGeneration_.fetch_add(1) + 1;
    {
        std::scoped_lock transLock(playbackTransitionMutex_);
        if (!preferCrossfade) {
            streamCancelFlag_.store(true);
            audio_.stop();
            streamCancelFlag_.store(false);
        }
    }

    PlaybackContext ctxCopy;
    double initialPosSec = 0.0;
    {
        std::scoped_lock lock(activeTrackMutex_);
        if (!preferCrossfade) {
            activeTrack_ = track;
            lastExtState_ = audio::PlaybackState::Buffering;
            lastExtTrackId_ = track.id;
            if (pendingRestoreTrackId_ == track.id && pendingRestorePosSec_ > 0.5) {
                initialPosSec = pendingRestorePosSec_;
            }
        }
        ctxCopy = activeContext_;
    }

    SmtcTrackFn smtcFn;
    {
        std::scoped_lock lock(cbMutex_);
        smtcFn = smtcTrack_;
    }
    if (!preferCrossfade) {
        if (smtcFn) {
            smtcFn(SmtcTrackInfo{track.title, track.artistName, track.artworkUrl});
        }
        emit("nowPlaying", {
            {"track", core::trackToJson(track)},
            {"isSnipped", track.isSnipped},
            {"codecLabel", ""},
            {"context", contextToJson(ctxCopy)},
        });
        emit("playbackProgress", {
            {"state", "buffering"},
            {"positionSec", initialPosSec},
            {"durationSec", static_cast<double>(track.durationMs) / 1000.0},
            {"bufferedSec", 0.0},
            {"errorMessage", ""},
        });
    }

    core::Track fullTrack = track;
    bool fetchedFresh = false;
    const bool isLocal = isLocalFileTrack(fullTrack);
    if (!isLocal && fullTrack.transcodings.empty()) {
        if (auto cached = scClient_.getCachedTrack(fullTrack.id)) {
            cached->liked = fullTrack.liked || cached->liked;
            cached->reposted = fullTrack.reposted || cached->reposted;
            fullTrack = std::move(*cached);
        } else if (auto parsed = scClient_.fetchTrackDetail(fullTrack.id, &streamCancelFlag_)) {
            parsed->liked = fullTrack.liked || parsed->liked;
            parsed->reposted = fullTrack.reposted || parsed->reposted;
            fullTrack = std::move(*parsed);
            fetchedFresh = true;
        }
    }

    if (playGeneration_.load() != gen || shuttingDown_.load()) {
        return;
    }

    auto resolved = scClient_.resolveStream(fullTrack, &streamCancelFlag_);
    if ((!resolved.error.empty() || resolved.url.empty()) &&
        resolved.error != "Cancelled" &&
        !fetchedFresh &&
        !isLocal &&
        fullTrack.id > 0 &&
        playGeneration_.load() == gen &&
        !shuttingDown_.load()) {
        // Cached or playlist transcodings / track_authorization can go stale; re-hydrate track once
        if (auto fresh = scClient_.fetchTrackDetail(fullTrack.id, &streamCancelFlag_)) {
            fresh->liked = fullTrack.liked || fresh->liked;
            fresh->reposted = fullTrack.reposted || fresh->reposted;
            fullTrack = std::move(*fresh);
            resolved = scClient_.resolveStream(fullTrack, &streamCancelFlag_);
        }
    }
    if (playGeneration_.load() != gen || shuttingDown_.load()) {
        return;
    }
    if (!resolved.error.empty() || resolved.url.empty()) {
        if (preferCrossfade) {
            audio_.stop();
        }
        if (resolved.error != "Cancelled" &&
            queue_.remainingCount() > 0 &&
            consecutiveTrackErrors_.fetch_add(1) < 3) {
            const std::string skipNote = resolved.error;
            postTask([this, skipNote]() {
                if (shuttingDown_.load()) return;
                if (auto next = queue_.next(false)) {
                    emitToast("info",
                        settings().language == "ru"
                            ? "Трек недоступен — включаем следующий"
                            : ("Track unavailable, skipping next (" + skipNote + ")"));
                    playTrackObject(*next);
                    emitQueueState();
                    postTask([this]() { maybeRefillWaveQueue(); });
                }
            });
            return;
        }
        emitToast("error", resolved.error.empty() ? "Track stream unavailable" : resolved.error);
        emit("playbackProgress", {
            {"state", "error"},
            {"positionSec", 0.0},
            {"durationSec", static_cast<double>(fullTrack.durationMs) / 1000.0},
            {"bufferedSec", 0.0},
            {"errorMessage", resolved.error},
        });
        {
            std::scoped_lock lock(activeTrackMutex_);
            activeTrack_.reset();
            lastExtState_ = audio::PlaybackState::Error;
            pushDiscordPresenceLocked(std::nullopt, audio::PlaybackState::Error, 0.0, 0.0);
        }
        return;
    }

    if (!fullTrack.waveformUrl.empty()) {
        const std::string wfUrl = fullTrack.waveformUrl;
        const int64_t wfTrackId = fullTrack.id;
        postTask([this, wfUrl, wfTrackId, gen]() {
            if (playGeneration_.load() != gen) return;
            const auto wf = scClient_.fetchWaveform(wfUrl, &streamCancelFlag_);
            if (playGeneration_.load() != gen || wf.samples.empty()) return;
            emit("waveformLoaded", {
                {"trackId", wfTrackId},
                {"samples", wf.samples},
            });
        });
    }

    const double durSec = static_cast<double>(fullTrack.durationMs) / 1000.0;
    double resumeSeekSec = 0.0;
    {
        std::scoped_lock transLock(playbackTransitionMutex_);
        if (playGeneration_.load() != gen || shuttingDown_.load()) {
            return;
        }
        {
            std::scoped_lock lock(activeTrackMutex_);
            activeTrack_ = fullTrack;
            if (preferCrossfade) {
                lastExtState_ = audio::PlaybackState::Playing;
                lastExtTrackId_ = fullTrack.id;
            }
            if (!preferCrossfade && pendingRestoreTrackId_ == fullTrack.id && pendingRestorePosSec_ > 0.5) {
                resumeSeekSec = pendingRestorePosSec_;
            }
            pendingRestoreTrackId_ = 0;
            pendingRestorePosSec_ = 0.0;
        }
        if (smtcFn) {
            smtcFn(SmtcTrackInfo{fullTrack.title, fullTrack.artistName, fullTrack.artworkUrl});
        }
        emit("nowPlaying", {
            {"track", core::trackToJson(fullTrack)},
            {"isSnipped", resolved.isSnipped},
            {"codecLabel", formatCodecLabel(resolved)},
            {"context", contextToJson(ctxCopy)},
        });

        auto refreshCb = [this, fullTrack]() {
            if (fullTrack.id > 0) {
                if (auto fresh = scClient_.fetchTrackDetail(fullTrack.id, &streamCancelFlag_)) {
                    return scClient_.resolveStream(*fresh, &streamCancelFlag_);
                }
            }
            return scClient_.resolveStream(fullTrack, &streamCancelFlag_);
        };
        if (preferCrossfade) {
            audio_.crossfadeTo(resolved, durSec, std::move(refreshCb));
        } else {
            audio_.play(resolved, durSec, std::move(refreshCb));
            if (resumeSeekSec > 0.5 && (durSec <= 0.0 || resumeSeekSec < durSec - 1.0)) {
                audio_.seek(resumeSeekSec);
            }
        }
    }
    consecutiveTrackErrors_.store(0, std::memory_order_relaxed);
    {
        const auto pNow = audio_.progress();
        emit("playbackProgress", {
            {"state", playbackStateToString(pNow.state == audio::PlaybackState::Idle ? audio::PlaybackState::Buffering : pNow.state)},
            {"positionSec", pNow.positionSec},
            {"durationSec", pNow.durationSec > 0.0 ? pNow.durationSec : durSec},
            {"bufferedSec", pNow.bufferedSec},
            {"errorMessage", pNow.errorMessage},
        });
    }

    if (!isLocal) {
        scClient_.recordPlay(fullTrack, ctxCopy.urn);
        persistQueueState();
        persistPlaybackState();
        if (!ctxCopy.urn.empty()) {
            handleRecentMixes();
        }
    }
}

void AppController::emitQueueState() {
    const auto snap = queue_.snapshot();
    nlohmann::json tracks = nlohmann::json::array();
    for (const auto& t : snap.tracks) {
        tracks.push_back(core::trackToJson(t));
    }
    PlaybackContext ctxCopy;
    {
        std::scoped_lock lock(activeTrackMutex_);
        ctxCopy = activeContext_;
    }
    emit("queueUpdated", {
        {"tracks", std::move(tracks)},
        {"currentIndex", snap.currentIndex},
        {"shuffle", snap.shuffle},
        {"repeat", repeatModeToString(snap.repeat)},
        {"context", contextToJson(ctxCopy)},
    });
}

}  // namespace our::ui
