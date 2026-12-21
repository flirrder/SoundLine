#include "core/DiskCache.hpp"
#include "core/JsonModels.hpp"
#include "platform/PlatformPaths.hpp"
#include "platform/UpdateInstaller.hpp"
#include "soundcloud/RuBypassProxy.hpp"
#include "soundcloud/SessionStore.hpp"
#include "soundcloud/SoundCloudClient.hpp"
#include "ui/AppController.hpp"
#include "ui/WebViewHost.hpp"

#include <nlohmann/json.hpp>
#include <Windows.h>
#include <shellapi.h>

#include <cwchar>
#include <filesystem>
#include <string>
#include <string_view>
#include <vector>

namespace {

constexpr ULONG_PTR kCopyDataOpenFiles = 0x534C4F46;  // 'SLOF'

std::wstring utf8ToWide(std::string_view s) {
    if (s.empty()) {
        return {};
    }
    const int n = MultiByteToWideChar(CP_UTF8, 0, s.data(), static_cast<int>(s.size()), nullptr, 0);
    if (n <= 0) {
        return {};
    }
    std::wstring w(static_cast<size_t>(n), L'\0');
    MultiByteToWideChar(CP_UTF8, 0, s.data(), static_cast<int>(s.size()), w.data(), n);
    return w;
}

}  // namespace

int WINAPI wWinMain(HINSTANCE hInstance, HINSTANCE /*hPrevInstance*/, PWSTR pCmdLine, int nCmdShow) {
    if (pCmdLine && std::wcsstr(pCmdLine, L"--refresh-taste") != nullptr) {
        const bool ifDueOnly = std::wcsstr(pCmdLine, L"--if-due") != nullptr;
        const auto paths = our::platform::getAppPaths();
        our::soundcloud::SessionStore sessionStore(
            paths.sessionFile,
            paths.historyFile,
            paths.recentMixesFile,
            paths.queueFile,
            paths.statsFile,
            paths.offlineIndexFile,
            paths.wavePrefsFile,
            paths.playbackStateFile,
            paths.customMixesFile);
        if (ifDueOnly && !sessionStore.isTasteRefreshDue(our::soundcloud::SoundCloudClient::kTasteRefreshIntervalSec)) {
            return 0;
        }
        our::core::DiskCache cache(paths.cacheDir, 64ULL * 1024ULL * 1024ULL);
        our::soundcloud::RuBypassProxy bypassProxy;
        bypassProxy.start();
        our::soundcloud::SoundCloudClient sc(cache, sessionStore, &bypassProxy);
        (void)sc.ensureClientId(false);
        (void)sc.refreshTasteProfile(!ifDueOnly);
        bypassProxy.stop();
        return 0;
    }

    const bool justUpdated = (pCmdLine && std::wcsstr(pCmdLine, L"--updated") != nullptr);
    if (justUpdated) {
        for (int i = 0; i < 40 && FindWindowW(L"SoundlineMainWindow", nullptr) != nullptr; ++i) {
            Sleep(100);
        }
    }
    our::platform::cleanupStaleUpdateFiles();

    std::vector<std::string> initialFiles;
    {
        int argc = 0;
        LPWSTR* argv = CommandLineToArgvW(GetCommandLineW(), &argc);
        if (argv) {
            for (int i = 1; i < argc; ++i) {
                const std::wstring_view arg(argv[i]);
                if (arg.empty() || arg.front() == L'-') {
                    continue;
                }
                const std::filesystem::path p(argv[i]);
                if (our::platform::isSupportedAudioFile(p)) {
                    const auto u8 = p.u8string();
                    initialFiles.emplace_back(reinterpret_cast<const char*>(u8.data()), u8.size());
                }
            }
            LocalFree(argv);
        }
    }

    if (HWND existing = FindWindowW(L"SoundlineMainWindow", nullptr)) {
        DWORD pid = 0;
        GetWindowThreadProcessId(existing, &pid);
        if (pid != 0) {
            AllowSetForegroundWindow(pid);
        }
        nlohmann::json arr = nlohmann::json::array();
        for (const auto& f : initialFiles) {
            arr.push_back(f);
        }
        const std::string payload = our::core::safeJsonDump(arr);
        COPYDATASTRUCT cds{};
        cds.dwData = kCopyDataOpenFiles;
        cds.cbData = static_cast<DWORD>(payload.size());
        cds.lpData = const_cast<char*>(payload.data());
        SendMessageW(existing, WM_COPYDATA, 0, reinterpret_cast<LPARAM>(&cds));
        return 0;
    }

    (void)our::platform::registerOpenWithHandler();

    const HRESULT hrCom = CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED);
    if (FAILED(hrCom)) {
        return 1;
    }

    our::ui::AppController controller;
    controller.setJustUpdated(justUpdated);
    if (!initialFiles.empty()) {
        controller.openLocalFiles(initialFiles, true);
    }
    our::ui::WebViewHost host(controller);

    controller.setCallbacks(
        [&host](std::string&& envelopeJson) {
            host.postEnvelopeToUi(std::move(envelopeJson));
        },
        [&host](std::string_view url) {
            host.openAuthModal(url);
        },
        [&host]() {
            host.clearSoundCloudCookies();
        },
        [](std::string_view url) {
            const std::wstring wUrl = utf8ToWide(url);
            if (!wUrl.empty()) {
                ShellExecuteW(nullptr, L"open", wUrl.c_str(), nullptr, nullptr, SW_SHOWNORMAL);
            }
        },
        [&host](bool enabled) {
            host.setGlobalMediaKeysEnabled(enabled);
        },
        [&host](const our::ui::SmtcTrackInfo& info) {
            host.updateSmtcTrack(info);
        },
        [&host](bool playing, bool paused, double posSec, double durSec) {
            host.updateSmtcState(playing, paused, posSec, durSec);
        },
        [&host](
            const std::string& url,
            const std::string& method,
            const std::string& token,
            const std::string& body,
            our::ui::WebViewHost::BrowserApiDoneFn done) {
            host.performBrowserApiRequest(url, method, token, body, std::move(done));
        },
        [&host](std::string_view cmd) {
            host.handleWindowCommand(cmd);
        },
        [&host](std::string_view text) {
            host.copyTextToClipboard(text);
        },
        [&host](const our::platform::CustomHotkeyBindings& bindings) {
            host.setCustomHotkeys(bindings);
        },
        [&host]() {
            host.openLocalFilePicker();
        },
        [&host](bool forceSigninProbe) {
            host.requestSilentAuthRefresh(forceSigninProbe);
        });

    if (!host.createAndShow(hInstance, nCmdShow)) {
        CoUninitialize();
        return 1;
    }

    const int exitCode = host.runMessageLoop();
    CoUninitialize();
    return exitCode;
}
