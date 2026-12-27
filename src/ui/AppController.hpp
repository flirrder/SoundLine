#pragma once

#include "audio/AudioEngine.hpp"
#include "core/DiskCache.hpp"
#include "core/PlaybackQueue.hpp"
#include "core/Settings.hpp"
#include "platform/DiscordRpc.hpp"
#include "platform/Hotkeys.hpp"
#include "platform/PlatformPaths.hpp"
#include "platform/StreamOverlayServer.hpp"
#include "soundcloud/PulseClient.hpp"
#include "soundcloud/RuBypassProxy.hpp"
#include "soundcloud/SessionStore.hpp"
#include "soundcloud/SoundCloudClient.hpp"

#include <nlohmann/json_fwd.hpp>

#include <atomic>
#include <condition_variable>
#include <deque>
#include <functional>
#include <memory>
#include <mutex>
#include <optional>
#include <string>
#include <string_view>
#include <thread>
#include <unordered_set>

namespace our::ui {

struct SmtcTrackInfo {
    std::string title;
    std::string artist;
    std::string artworkUrl;
};

struct PlaybackContext {
    std::string kind;  // "mix", "playlist", "album", "station", ""
    int64_t id = 0;
    std::string urn;
    std::string title;
    std::string permalinkUrl;
};

struct PendingLikeVerification {
    int64_t trackId = 0;
    bool like = true;
    std::string url;
    std::string oauthToken;
};

struct PendingCommentVerification {
    int64_t trackId = 0;
    std::string url;
    std::string requestBody;
    std::string commentBody;
    int64_t timestampMs = -1;
    std::string oauthToken;
};

struct PendingPasteResume {
    std::vector<int64_t> remainingIds;
    size_t baseDone = 0;
    size_t baseTotal = 0;
    size_t baseAdded = 0;
    size_t baseFailed = 0;
};

class AppController {
public:
    using EmitEnvelopeFn = std::function<void(std::string&& envelopeJson)>;
    using OpenAuthFn = std::function<void(std::string_view url)>;
    using ClearCookiesFn = std::function<void()>;
    using OpenExternalFn = std::function<void(std::string_view url)>;
    using MediaKeysToggleFn = std::function<void(bool enabled)>;
    using SmtcTrackFn = std::function<void(const SmtcTrackInfo& info)>;
    using SmtcStateFn = std::function<void(bool playing, bool paused, double posSec, double durSec)>;
    using WindowCmdFn = std::function<void(std::string_view cmd)>;
    using CopyTextFn = std::function<void(std::string_view text)>;
    using CustomHotkeysFn = std::function<void(const platform::CustomHotkeyBindings& bindings)>;
    using PickFilesFn = std::function<void()>;
    using SilentAuthRefreshFn = std::function<void(bool forceSigninProbe)>;
    using BrowserApiFn = std::function<void(
        const std::string& url,
        const std::string& method,
        const std::string& oauthToken,
        const std::string& body,
        std::function<void(
            int statusCode,
            const std::string& error,
            const std::string& challengeUrl,
            const std::string& responseBody)> done)>;

    AppController();
    ~AppController();

    AppController(const AppController&) = delete;
    AppController& operator=(const AppController&) = delete;

    void setCallbacks(
        EmitEnvelopeFn emitEnvelope,
        OpenAuthFn openAuth,
        ClearCookiesFn clearCookies,
        OpenExternalFn openExternal,
        MediaKeysToggleFn mediaKeysToggle = {},
        SmtcTrackFn smtcTrack = {},
        SmtcStateFn smtcState = {},
        BrowserApiFn browserApi = {},
        WindowCmdFn windowCmd = {},
        CopyTextFn copyText = {},
        CustomHotkeysFn customHotkeys = {},
        PickFilesFn pickFiles = {},
        SilentAuthRefreshFn silentAuthRefresh = {});

    void handleWebMessage(std::string_view rawJson);
    void openLocalFiles(const std::vector<std::string>& filePaths, bool autoPlay = true);
    void onAuthSuccess(const std::string& oauthToken, const std::string& clientId);
    void onBridgeTokenRefreshed(const std::string& oauthToken);
    void onSilentAuthRefreshFailed(bool confirmedSignedOut);
    void onAuthCancelled();
    void onMediaAction(platform::MediaAction action);
    void onNavAction(std::string_view direction);
    void onWindowMaximizedChanged(bool maximized);
    void onWindowVisibilityChanged(bool visible);
    void onMiniModeChanged(bool miniMode);
    void setJustUpdated(bool justUpdated) noexcept { justUpdated_.store(justUpdated); }
    void saveWindowSize(int width, int height);

    [[nodiscard]] std::optional<PendingLikeVerification> peekPendingVerifyLike() const;
    [[nodiscard]] std::optional<PendingCommentVerification> peekPendingVerifyComment() const;
    void onVerifyLikeCompleted(int64_t trackId, bool like, int statusCode, const std::string& err);
    void onVerifyCommentCompleted(int64_t trackId, int statusCode, const std::string& err, const std::string& responseBody);
    void onVerifyLikeCancelled();

    [[nodiscard]] core::AppSettings settings() const;
    [[nodiscard]] const platform::AppPaths& paths() const noexcept { return paths_; }
    [[nodiscard]] soundcloud::RuBypassProxy& bypassProxy() noexcept { return bypassProxy_; }
    [[nodiscard]] std::string currentOAuthToken() const { return scClient_.oauthToken(); }
    [[nodiscard]] bool isCurrentOAuthTokenExpired() const {
        const auto tok = scClient_.oauthToken();
        return !tok.empty() && soundcloud::SoundCloudClient::isJwtTokenExpired(tok);
    }
    [[nodiscard]] bool isRejectedOAuthToken(std::string_view token) const;

private:
    void postTask(std::function<void()> task);
    void workerLoop();
    void progressLoop();

    void handleBootstrap();
    void tryRecoverSessionAsync();
    void requestSilentAuthRefreshAsync(bool forceSigninProbe);
    void handleDiscover(bool forceRefresh);
    void handleStream(const std::string& nextHref, bool forceRefresh = false);
    void handleLoadWave(
        bool append,
        int64_t seedTrackId,
        bool forceRefresh = false,
        const std::vector<int64_t>& uiExcludeIds = {});
    void handleStartWave(int64_t seedTrackId);
    void maybeRefillWaveQueue();
    void handleLikes(const std::string& nextHref);
    void handleLibrary();
    void handleHistory();
    void handleRecentMixes();
    void handleClearHistory();
    void handlePlaylist(int64_t id, const std::string& urn, const std::string& permalinkUrl = {});
    void handlePlayPlaylist(int64_t id, const std::string& urn, const std::string& permalinkUrl = {});
    void handleArtist(int64_t userId);
    void handleStartStation(int64_t trackId);
    void handleLoadRelated(int64_t trackId);
    void handleLoadTrackExtras(int64_t trackId);
    void handleLoadComments(int64_t trackId, const std::string& nextHref);
    void handleSearch(const std::string& query, const std::string& category, const std::string& nextHref);
    void handleResolveUrl(const std::string& url);
    void handleToggleLike(int64_t trackId, bool like, int64_t seq = 0);
    void handleFetchUserLikes(const std::string& target);
    void handlePasteCopiedLikes(
        const std::vector<int64_t>& rawTrackIds,
        size_t baseDone = 0,
        size_t baseTotal = 0,
        size_t baseAdded = 0,
        size_t baseFailed = 0);
    void handleToggleFollow(int64_t artistId, bool follow);
    void handleToggleRepost(int64_t trackId, bool repost);
    void handleDislikeTrack(int64_t trackId, bool disliked);
    void handleLoadDislikedTracks();
    void handleClearDisliked();
    void handlePostComment(int64_t trackId, const std::string& body, int64_t timestampMs);
    void handleDeleteComment(int64_t trackId, int64_t commentId);
    void handleCreatePlaylist(const std::string& title, bool isPublic, int64_t initialTrackId);
    void handleModifyPlaylistTrack(int64_t playlistId, int64_t trackId, bool add);
    void handleDeletePlaylist(int64_t playlistId);
    void handleSaveOffline(int64_t trackId);
    void handleRemoveOffline(int64_t trackId);
    void handleLoadOffline();
    void handleExportTrack(int64_t trackId);
    void handleLoadStats();
    void handleClearStats();
    void handleSearchMixCandidates(const std::string& query);
    void handleGenerateCustomMix(
        const std::string& query,
        const std::vector<int64_t>& seedTrackIds,
        const std::string& customTitle,
        bool autoPlay,
        const std::vector<int64_t>& excludeTrackIds = {},
        bool shuffleOrder = false);
    void handleSaveCustomMix(const std::string& id, const std::string& customTitle);
    void handleDeleteSavedCustomMix(const std::string& id);
    void handleDeleteCustomMixHistory(const std::string& id);
    void handleClearCustomMixHistory();
    void handlePlayCustomMix(const std::string& id, size_t startIndex, bool shuffle);
    void emitCustomMixesState();
    void syncTasteAndEmit(bool forceRefresh);
    void emitTasteProfileState(const soundcloud::TasteProfileSnapshot& snap);
    void ensureBackgroundTasteSyncScheduled();
    void handleUpdateSettings(const nlohmann::json& payload);
    void handleCheckUpdates(bool silent);
    void handleInstallUpdate();
    void emitUpdateState(bool checking, bool installing, int progressPct, const std::string& error);
    void handlePulsePing(bool force, bool notifyOnDone = false);
    void handleLoadChangelog(bool forceRefresh = false);
    void pushStreamOverlayState(const audio::PlaybackProgress& p);
    void handleSetAudioDsp(const nlohmann::json& payload);
    void handleReportUiContext(const nlohmann::json& payload);
    void handleLoadImagePalette(const std::string& url);
    void handleOpenLocalFiles(const std::vector<std::string>& filePaths, bool autoPlay);

    void executeBrowserWrite(
        const std::string& url,
        const std::string& method,
        const std::string& body,
        std::function<void(const std::string& responseBody)> onSuccess,
        std::function<void(int statusCode, const std::string& error)> onError,
        bool suppressErrorToast = false);
    void persistPlaybackState();
    void restorePlaybackState();
    void playCurrentInQueue();
    void playTrackObject(const core::Track& track, bool preferCrossfade = false);
    void persistQueueState();
    void updateExternalIntegrations(const audio::PlaybackProgress& p);
    void pushDiscordPresenceLocked(const std::optional<core::Track>& tr, audio::PlaybackState state, double posSec, double durSec);
    void emitNetworkStatus(const soundcloud::NetworkStatus& st);
    void emitQueueState();
    void emitAuthState();
    void applyTrackLikedState(int64_t trackId, bool like, int64_t seq = 0);
    void applyTrackRepostedState(int64_t trackId, bool repost);
    void applyTrackOfflineState(int64_t trackId, bool offline);
    void emitToast(std::string_view level, std::string_view message, std::string_view actionUrl = {});
    void emit(std::string_view eventName, const nlohmann::json& payload);

    platform::AppPaths paths_;
    core::SettingsStore settingsStore_;
    core::DiskCache cache_;
    soundcloud::SessionStore sessionStore_;
    soundcloud::RuBypassProxy bypassProxy_;
    soundcloud::SoundCloudClient scClient_;
    soundcloud::PulseClient pulseClient_;
    core::PlaybackQueue queue_;
    audio::AudioEngine audio_;
    platform::DiscordRpc discord_;
    platform::StreamOverlayServer overlayServer_;

    mutable std::mutex settingsMutex_;
    core::AppSettings settings_;

    mutable std::mutex userMutex_;
    std::optional<core::User> currentUser_;

    mutable std::mutex activeTrackMutex_;
    std::optional<core::Track> activeTrack_;
    PlaybackContext activeContext_;
    std::string uiViewDetails_;
    std::string uiViewState_;
    int64_t sessionStartEpochSec_ = 0;
    audio::PlaybackState lastExtState_ = audio::PlaybackState::Idle;
    int64_t lastExtTrackId_ = 0;
    int64_t pendingRestoreTrackId_ = 0;
    double pendingRestorePosSec_ = 0.0;

    std::atomic<uint64_t> playGeneration_{0};
    std::atomic<bool> streamCancelFlag_{false};
    std::atomic<bool> shuttingDown_{false};
    std::atomic<bool> bootstrapped_{false};
    std::atomic<bool> explicitSignOut_{false};
    std::atomic<bool> sessionRestorePending_{false};
    std::atomic<bool> authRecoveryBusy_{false};
    std::atomic<bool> silentAuthRefreshBusy_{false};
    std::atomic<bool> autoLoginModalOpenedThisEpisode_{false};
    std::atomic<int64_t> lastSilentRefreshAttemptSec_{0};
    std::atomic<int64_t> lastProactiveRefreshAttemptSec_{0};
    mutable std::mutex rejectedTokenMutex_;
    std::string lastRejectedToken_;
    std::atomic<bool> uiInNowView_{false};
    std::atomic<bool> uiWindowVisible_{true};
    std::atomic<int> fpsLimit_{60};
    std::atomic<bool> waveRefillBusy_{false};
    std::atomic<bool> tasteSyncBusy_{false};
    std::atomic<bool> pasteLikesBusy_{false};
    std::atomic<bool> pasteLikesCancel_{false};
    std::atomic<int> consecutiveTrackErrors_{0};
    std::atomic<uint64_t> lastHandledErrorGen_{0};
    std::atomic<int64_t> lastTastePeriodicCheckSec_{0};
    std::atomic<int64_t> lastPulsePingSec_{0};
    std::atomic<bool> pulsePingBusy_{false};
    std::atomic<bool> pulseHasPinged_{false};
    std::atomic<bool> updateCheckBusy_{false};
    std::atomic<bool> updateInstallBusy_{false};
    std::atomic<bool> justUpdated_{false};
    mutable std::mutex updateMutex_;
    std::optional<core::UpdateManifest> availableUpdate_;
    core::PulseStats lastPulseStats_;
    std::vector<soundcloud::ChangelogEntry> changelogCache_;
    int64_t changelogFetchedSec_ = 0;
    std::mutex playbackTransitionMutex_;

    mutable std::mutex waveMutex_;
    std::unordered_set<int64_t> waveSeenIds_;
    std::deque<int64_t> waveRecentHistory_;

    EmitEnvelopeFn emitEnvelope_;
    OpenAuthFn openAuth_;
    ClearCookiesFn clearCookies_;
    OpenExternalFn openExternal_;
    MediaKeysToggleFn mediaKeysToggle_;
    SmtcTrackFn smtcTrack_;
    SmtcStateFn smtcState_;
    BrowserApiFn browserApi_;
    WindowCmdFn windowCmd_;
    CopyTextFn copyText_;
    CustomHotkeysFn customHotkeys_;
    PickFilesFn pickFiles_;
    SilentAuthRefreshFn silentAuthRefresh_;
    std::mutex cbMutex_;

    std::mutex startupFilesMutex_;
    std::vector<std::string> pendingStartupFiles_;

    mutable std::mutex imagePaletteMutex_;
    std::unordered_map<std::string, std::pair<std::string, std::string>> imagePaletteCache_;

    mutable std::mutex verifyMutex_;
    std::optional<PendingLikeVerification> pendingVerifyLike_;
    std::optional<PendingCommentVerification> pendingVerifyComment_;
    PendingPasteResume pendingPasteResume_;

    std::mutex taskMutex_;
    std::condition_variable taskCv_;
    std::deque<std::function<void()>> tasks_;
    std::vector<std::thread> workers_;
    std::thread progressThread_;
};

}  // namespace our::ui
