#pragma once

#include <cstddef>
#include <cstdint>
#include <filesystem>
#include <optional>
#include <string>
#include <string_view>

namespace our::core {

struct UpdateManifest {
    std::string version;
    std::string commit;
    std::string builtAt;
    std::string sha256;
    uint64_t sizeBytes = 0;
    std::string url;
    std::string notes;
};

struct PulseStats {
    int online = 0;
    int listening = 0;
    int win = 0;
    int android = 0;
    std::string updatedAt;
};

[[nodiscard]] std::optional<UpdateManifest> parseUpdateManifestJson(
    std::string_view jsonText,
    std::string_view platformKey = "windows");

[[nodiscard]] std::optional<PulseStats> parsePulseStatsJson(std::string_view jsonText);

// Returns <0 if a < b, 0 if equal, >0 if a > b. Ignores leading 'v' and suffixes like '-beta'.
[[nodiscard]] int compareSemver(std::string_view a, std::string_view b);

[[nodiscard]] int64_t parseIso8601UtcEpoch(std::string_view iso);

[[nodiscard]] bool isUpdateAvailable(
    const UpdateManifest& remote,
    std::string_view localVersion,
    std::string_view localCommit,
    int64_t localBuildEpoch = 0);

[[nodiscard]] bool isValidSha256Hex(std::string_view hex) noexcept;

[[nodiscard]] std::string sha256Hex(const uint8_t* data, size_t size);
[[nodiscard]] std::string sha256FileHex(const std::filesystem::path& filePath);

// Generates a random ephemeral UUID v4 stored only in memory (never written to disk).
[[nodiscard]] std::string generateEphemeralSessionId();

// Derives a stable, irreversible anonymous device ID (SHA-256 salted hash) from OS machine GUID.
[[nodiscard]] std::string deriveAnonymousDeviceId(std::string_view rawMachineId);

}  // namespace our::core
