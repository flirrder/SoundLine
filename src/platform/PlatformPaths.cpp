#include "platform/PlatformPaths.hpp"

#include <Windows.h>
#include <ShlObj.h>
#include <Propsys.h>
#include <Propkey.h>
#include <Propvarutil.h>

#include <system_error>

namespace our::platform {

namespace {

std::string wideToUtf8Local(std::wstring_view w) {
    if (w.empty()) return {};
    const int n = WideCharToMultiByte(CP_UTF8, 0, w.data(), static_cast<int>(w.size()), nullptr, 0, nullptr, nullptr);
    if (n <= 0) return {};
    std::string out(static_cast<size_t>(n), '\0');
    WideCharToMultiByte(CP_UTF8, 0, w.data(), static_cast<int>(w.size()), out.data(), n, nullptr, nullptr);
    return out;
}

}  // namespace

AppPaths getAppPathsForBase(const std::filesystem::path& baseDir) {
    AppPaths paths;
    const auto legacyDir = baseDir / L"OurProject";
    paths.rootDir = baseDir / L"Soundline";
    paths.settingsFile = paths.rootDir / L"settings.json";
    paths.sessionFile = paths.rootDir / L"session.json";
    paths.historyFile = paths.rootDir / L"history.json";
    paths.recentMixesFile = paths.rootDir / L"recent_mixes.json";
    paths.customMixesFile = paths.rootDir / L"custom_mixes.json";
    paths.wavePrefsFile = paths.rootDir / L"wave_prefs.json";
    paths.playbackStateFile = paths.rootDir / L"playback_state.json";
    paths.queueFile = paths.rootDir / L"queue.json";
    paths.statsFile = paths.rootDir / L"play_stats.json";
    paths.offlineIndexFile = paths.rootDir / L"offline_tracks.json";
    paths.offlineDir = paths.rootDir / L"offline";
    paths.cacheDir = paths.rootDir / L"cache";
    paths.webViewDataDir = paths.rootDir / L"webview2";

    std::error_code ec;
    if (std::filesystem::exists(legacyDir, ec) && std::filesystem::is_directory(legacyDir, ec)) {
        if (!std::filesystem::exists(paths.rootDir, ec)) {
            std::filesystem::rename(legacyDir, paths.rootDir, ec);
        }
        if (std::filesystem::exists(legacyDir, ec)) {
            std::filesystem::create_directories(paths.rootDir, ec);
            std::filesystem::copy(
                legacyDir,
                paths.rootDir,
                std::filesystem::copy_options::recursive | std::filesystem::copy_options::skip_existing,
                ec);
            std::filesystem::remove_all(legacyDir, ec);
        }
    }

    std::filesystem::create_directories(paths.rootDir, ec);
    std::filesystem::create_directories(paths.offlineDir, ec);
    std::filesystem::create_directories(paths.cacheDir, ec);
    std::filesystem::create_directories(paths.webViewDataDir, ec);
    return paths;
}

AppPaths getAppPaths() {
    std::filesystem::path baseDir;
    PWSTR appDataPath = nullptr;
    if (SUCCEEDED(SHGetKnownFolderPath(FOLDERID_RoamingAppData, KF_FLAG_CREATE, nullptr, &appDataPath)) &&
        appDataPath != nullptr) {
        baseDir = std::filesystem::path(appDataPath);
        CoTaskMemFree(appDataPath);
    } else {
        baseDir = std::filesystem::temp_directory_path();
    }
    return getAppPathsForBase(baseDir);
}

std::filesystem::path getMusicExportDir() {
    std::filesystem::path baseDir;
    PWSTR musicPath = nullptr;
    if (SUCCEEDED(SHGetKnownFolderPath(FOLDERID_Music, KF_FLAG_CREATE, nullptr, &musicPath)) &&
        musicPath != nullptr) {
        baseDir = std::filesystem::path(musicPath);
        CoTaskMemFree(musicPath);
    } else if (SUCCEEDED(SHGetKnownFolderPath(FOLDERID_Downloads, KF_FLAG_CREATE, nullptr, &musicPath)) &&
               musicPath != nullptr) {
        baseDir = std::filesystem::path(musicPath);
        CoTaskMemFree(musicPath);
    } else {
        baseDir = std::filesystem::temp_directory_path();
    }
    std::filesystem::path out = baseDir / L"Soundline";
    std::error_code ec;
    std::filesystem::create_directories(out, ec);
    return out;
}

void ensureTasteRefreshScheduled() {
    wchar_t exeBuf[MAX_PATH]{};
    const DWORD len = GetModuleFileNameW(nullptr, exeBuf, MAX_PATH);
    if (len == 0 || len >= MAX_PATH) {
        return;
    }
    const std::filesystem::path exePath(exeBuf);
    const std::wstring filename = exePath.filename().wstring();
    if (_wcsicmp(filename.c_str(), L"Soundline.exe") != 0) {
        return;
    }
    const std::wstring pathLower = [&]() {
        std::wstring s = exePath.wstring();
        for (auto& ch : s) ch = static_cast<wchar_t>(towlower(ch));
        return s;
    }();
    if (pathLower.find(L"\\temp\\") != std::wstring::npos) {
        return;
    }

    const std::wstring quotedCmd = L"\"" + exePath.wstring() + L"\" --refresh-taste --if-due";

    // Register logon catch-up for current user (exits immediately unless >= 12h elapsed)
    HKEY hKey = nullptr;
    if (RegCreateKeyExW(
            HKEY_CURRENT_USER,
            L"Software\\Microsoft\\Windows\\CurrentVersion\\Run",
            0,
            nullptr,
            0,
            KEY_SET_VALUE,
            nullptr,
            &hKey,
            nullptr) == ERROR_SUCCESS && hKey) {
        const DWORD bytes = static_cast<DWORD>((quotedCmd.size() + 1) * sizeof(wchar_t));
        RegSetValueExW(
            hKey,
            L"SoundlineTasteSync",
            0,
            REG_SZ,
            reinterpret_cast<const BYTE*>(quotedCmd.c_str()),
            bytes);
        RegCloseKey(hKey);
    }

    // Register 12-hour per-user background task (runs silently even while GUI is closed)
    std::wstring cmdLine =
        L"schtasks.exe /Create /F /TN \"Soundline\\TasteRefresh\" /SC HOURLY /MO 12 /TR \"\\\"" +
        exePath.wstring() + L"\\\" --refresh-taste --if-due\"";
    STARTUPINFOW si{};
    si.cb = sizeof(si);
    si.dwFlags = STARTF_USESHOWWINDOW;
    si.wShowWindow = SW_HIDE;
    PROCESS_INFORMATION pi{};
    if (CreateProcessW(
            nullptr,
            cmdLine.data(),
            nullptr,
            nullptr,
            FALSE,
            CREATE_NO_WINDOW | DETACHED_PROCESS,
            nullptr,
            nullptr,
            &si,
            &pi)) {
        CloseHandle(pi.hThread);
        CloseHandle(pi.hProcess);
    }
}

bool isSupportedAudioFile(const std::filesystem::path& p) {
    std::error_code ec;
    if (!std::filesystem::is_regular_file(p, ec)) {
        return false;
    }
    std::wstring ext = p.extension().wstring();
    for (auto& ch : ext) {
        ch = static_cast<wchar_t>(towlower(ch));
    }
    return ext == L".mp3" || ext == L".wav" || ext == L".flac" ||
           ext == L".m4a" || ext == L".aac" || ext == L".mp4" ||
           ext == L".ogg" || ext == L".opus" || ext == L".wma";
}

bool registerOpenWithHandler() {
    wchar_t exeBuf[MAX_PATH]{};
    const DWORD len = GetModuleFileNameW(nullptr, exeBuf, MAX_PATH);
    if (len == 0 || len >= MAX_PATH) {
        return false;
    }
    const std::filesystem::path exePath(exeBuf);
    const std::wstring exeStr = exePath.wstring();
    std::wstring pathLower = exeStr;
    for (auto& ch : pathLower) {
        ch = static_cast<wchar_t>(towlower(ch));
    }
    if (pathLower.find(L"\\temp\\") != std::wstring::npos) {
        return false;
    }

    auto setRegSz = [](HKEY root, const std::wstring& subKey, const wchar_t* valName, const std::wstring& val) -> bool {
        HKEY hKey = nullptr;
        if (RegCreateKeyExW(root, subKey.c_str(), 0, nullptr, 0, KEY_SET_VALUE, nullptr, &hKey, nullptr) != ERROR_SUCCESS || !hKey) {
            return false;
        }
        const DWORD bytes = static_cast<DWORD>((val.size() + 1) * sizeof(wchar_t));
        const LONG r = RegSetValueExW(hKey, valName, 0, REG_SZ, reinterpret_cast<const BYTE*>(val.c_str()), bytes);
        RegCloseKey(hKey);
        return r == ERROR_SUCCESS;
    };

    const std::wstring appKey = L"Software\\Classes\\Applications\\Soundline.exe";
    bool ok = true;
    ok &= setRegSz(HKEY_CURRENT_USER, appKey, L"FriendlyAppName", L"Soundline");
    ok &= setRegSz(HKEY_CURRENT_USER, appKey + L"\\DefaultIcon", nullptr, L"\"" + exeStr + L"\",0");
    ok &= setRegSz(HKEY_CURRENT_USER, appKey + L"\\shell\\open", L"FriendlyAppName", L"Soundline");
    ok &= setRegSz(HKEY_CURRENT_USER, appKey + L"\\shell\\open\\command", nullptr, L"\"" + exeStr + L"\" \"%1\"");

    const std::wstring typesKey = appKey + L"\\SupportedTypes";
    for (const wchar_t* ext : {L".mp3", L".wav", L".flac", L".m4a", L".aac", L".mp4", L".ogg", L".opus", L".wma"}) {
        setRegSz(HKEY_CURRENT_USER, typesKey, ext, L"");
    }
    return ok;
}

LocalAudioMetadata readLocalAudioMetadata(const std::filesystem::path& p) {
    LocalAudioMetadata meta;
    IPropertyStore* store = nullptr;
    if (FAILED(SHGetPropertyStoreFromParsingName(
            p.c_str(),
            nullptr,
            GPS_DEFAULT,
            IID_PPV_ARGS(&store))) || !store) {
        return meta;
    }

    auto readStrProp = [&](const PROPERTYKEY& key) -> std::string {
        PROPVARIANT pv{};
        PropVariantInit(&pv);
        std::string res;
        if (SUCCEEDED(store->GetValue(key, &pv))) {
            PWSTR strOut = nullptr;
            if (SUCCEEDED(PropVariantToStringAlloc(pv, &strOut)) && strOut) {
                res = wideToUtf8Local(strOut);
                CoTaskMemFree(strOut);
            }
        }
        PropVariantClear(&pv);
        return res;
    };

    meta.title = readStrProp(PKEY_Title);
    meta.artist = readStrProp(PKEY_Music_Artist);
    if (meta.artist.empty()) {
        meta.artist = readStrProp(PKEY_Author);
    }

    PROPVARIANT durPv{};
    PropVariantInit(&durPv);
    if (SUCCEEDED(store->GetValue(PKEY_Media_Duration, &durPv))) {
        ULONGLONG ticks100ns = 0;
        if (SUCCEEDED(PropVariantToUInt64(durPv, &ticks100ns)) && ticks100ns > 0) {
            meta.durationMs = static_cast<int64_t>(ticks100ns / 10000ULL);
        }
    }
    PropVariantClear(&durPv);

    store->Release();
    return meta;
}

}  // namespace our::platform
