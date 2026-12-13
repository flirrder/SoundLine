#pragma once

#include <cstdint>
#include <filesystem>
#include <string>

namespace our::platform {

struct LocalAudioMetadata {
    std::string title;
    std::string artist;
    int64_t durationMs = 0;
};

struct AppPaths {
    std::filesystem::path rootDir;
    std::filesystem::path settingsFile;
    std::filesystem::path sessionFile;
    std::filesystem::path historyFile;
    std::filesystem::path recentMixesFile;
    std::filesystem::path customMixesFile;
    std::filesystem::path wavePrefsFile;
    std::filesystem::path playbackStateFile;
    std::filesystem::path queueFile;
    std::filesystem::path statsFile;
    std::filesystem::path offlineIndexFile;
    std::filesystem::path offlineDir;
    std::filesystem::path cacheDir;
    std::filesystem::path webViewDataDir;
};

[[nodiscard]] AppPaths getAppPathsForBase(const std::filesystem::path& baseDir);
[[nodiscard]] AppPaths getAppPaths();
[[nodiscard]] std::filesystem::path getMusicExportDir();
void ensureTasteRefreshScheduled();
[[nodiscard]] bool isSupportedAudioFile(const std::filesystem::path& p);
bool registerOpenWithHandler();
[[nodiscard]] LocalAudioMetadata readLocalAudioMetadata(const std::filesystem::path& p);

}  // namespace our::platform
