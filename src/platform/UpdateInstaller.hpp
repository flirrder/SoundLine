#pragma once

#include <filesystem>
#include <string>

namespace our::platform {

[[nodiscard]] std::filesystem::path currentExecutablePath();

// Reads the Windows Cryptography MachineGuid (without admin rights) for anonymous hashing.
[[nodiscard]] std::string readOsMachineGuid();

// Removes stale .old / .new files left by a previous self-update.
void cleanupStaleUpdateFiles();

// Safely replaces the running portable executable using Windows rename semantics
// and launches the updated instance with `--updated`.
[[nodiscard]] bool installUpdateAndLaunch(
    const std::filesystem::path& downloadedExePath,
    std::string* outError = nullptr);

}  // namespace our::platform
