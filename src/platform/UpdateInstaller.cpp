#include "platform/UpdateInstaller.hpp"

#include <Windows.h>

#include <system_error>
#include <vector>

namespace our::platform {

std::filesystem::path currentExecutablePath() {
    std::vector<wchar_t> buf(MAX_PATH, L'\0');
    for (;;) {
        const DWORD len = GetModuleFileNameW(nullptr, buf.data(), static_cast<DWORD>(buf.size()));
        if (len == 0) {
            return {};
        }
        if (len < buf.size() - 1) {
            return std::filesystem::path(std::wstring(buf.data(), len));
        }
        if (buf.size() >= 32768) {
            return {};
        }
        buf.resize(buf.size() * 2, L'\0');
    }
}

std::string readOsMachineGuid() {
    HKEY hKey = nullptr;
    if (RegOpenKeyExW(
            HKEY_LOCAL_MACHINE,
            L"SOFTWARE\\Microsoft\\Cryptography",
            0,
            KEY_READ | KEY_WOW64_64KEY,
            &hKey) != ERROR_SUCCESS || !hKey) {
        return {};
    }
    wchar_t value[256]{};
    DWORD sizeBytes = sizeof(value) - sizeof(wchar_t);
    DWORD type = 0;
    const LONG status = RegQueryValueExW(
        hKey,
        L"MachineGuid",
        nullptr,
        &type,
        reinterpret_cast<LPBYTE>(value),
        &sizeBytes);
    RegCloseKey(hKey);
    if (status != ERROR_SUCCESS || (type != REG_SZ && type != REG_EXPAND_SZ)) {
        return {};
    }
    const int wideLen = static_cast<int>(wcsnlen(value, 255));
    if (wideLen <= 0) {
        return {};
    }
    const int utf8Len = WideCharToMultiByte(CP_UTF8, 0, value, wideLen, nullptr, 0, nullptr, nullptr);
    if (utf8Len <= 0) {
        return {};
    }
    std::string out(static_cast<size_t>(utf8Len), '\0');
    WideCharToMultiByte(CP_UTF8, 0, value, wideLen, out.data(), utf8Len, nullptr, nullptr);
    return out;
}

void cleanupStaleUpdateFiles() {
    const auto exe = currentExecutablePath();
    if (exe.empty()) {
        return;
    }
    std::error_code ec;
    const std::filesystem::path oldPath(exe.wstring() + L".old");
    const std::filesystem::path newPath(exe.wstring() + L".new");
    if (std::filesystem::exists(oldPath, ec)) {
        std::filesystem::remove(oldPath, ec);
    }
    ec.clear();
    if (std::filesystem::exists(newPath, ec)) {
        std::filesystem::remove(newPath, ec);
    }
}

bool installUpdateAndLaunch(
    const std::filesystem::path& downloadedExePath,
    std::string* outError) {
    const auto exe = currentExecutablePath();
    if (exe.empty()) {
        if (outError) *outError = "Cannot resolve current executable path";
        return false;
    }

    std::error_code ec;
    if (!std::filesystem::exists(downloadedExePath, ec)) {
        if (outError) *outError = "Downloaded update file not found";
        return false;
    }

    const std::filesystem::path backupPath(exe.wstring() + L".old");
    std::filesystem::remove(backupPath, ec);
    ec.clear();

    if (!MoveFileExW(exe.c_str(), backupPath.c_str(), MOVEFILE_REPLACE_EXISTING)) {
        if (outError) *outError = "Cannot replace running executable (no write permission)";
        return false;
    }

    if (!MoveFileExW(downloadedExePath.c_str(), exe.c_str(), MOVEFILE_REPLACE_EXISTING | MOVEFILE_COPY_ALLOWED)) {
        // Roll back immediately so the user isn't left without Soundline.exe.
        MoveFileExW(backupPath.c_str(), exe.c_str(), MOVEFILE_REPLACE_EXISTING);
        if (outError) *outError = "Failed to move updated executable into place";
        return false;
    }

    std::wstring cmdLine = L"\"" + exe.wstring() + L"\" --updated";
    std::vector<wchar_t> cmdBuf(cmdLine.begin(), cmdLine.end());
    cmdBuf.push_back(L'\0');

    STARTUPINFOW si{};
    si.cb = sizeof(si);
    PROCESS_INFORMATION pi{};
    const auto workDir = exe.parent_path();
    const BOOL ok = CreateProcessW(
        exe.c_str(),
        cmdBuf.data(),
        nullptr,
        nullptr,
        FALSE,
        0,
        nullptr,
        workDir.empty() ? nullptr : workDir.c_str(),
        &si,
        &pi);
    if (!ok) {
        if (outError) *outError = "Update installed, please relaunch Soundline manually";
        return false;
    }
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    return true;
}

}  // namespace our::platform
