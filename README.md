<div align="center">
  <img src="resources/app-icon.png" alt="Soundline icon" width="112" height="112" />
  <h1>Soundline</h1>
  <p><strong>Fast, ad-free native C++20 desktop audio player for SoundCloud on Windows</strong></p>

  <p>
    <a href="https://github.com/flirrder/SoundLine/actions/workflows/build.yml"><img src="https://github.com/flirrder/SoundLine/actions/workflows/build.yml/badge.svg" alt="Build Status" /></a>
    <a href="https://flirrder.github.io/SoundLine/"><img src="https://soundline-pulse.flirrder.workers.dev/badge.svg?lang=en" alt="Live Online" /></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%2F11%20x64-0078D4" alt="Windows 10/11 x64" />
    <img src="https://img.shields.io/badge/C%2B%2B-20-00599C" alt="C++20" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPLv3-blue" alt="GPLv3 License" /></a>
  </p>

  <p>
    <strong>English</strong> · <a href="README.ru.md">Русский</a>
  </p>
</div>

---

**Soundline** is a lightweight, standalone Windows desktop client for SoundCloud built with modern **C++20**, **miniaudio (WASAPI)**, **Windows Media Foundation**, and **Microsoft Edge WebView2** — with no Electron, no bundled Node.js runtime, and no ads.

## Highlights

### Audio & DSP Engine
- **Streaming & Local Playback**: Progressive MP3, HLS (`MP3` and `fMP4 AAC` via Media Foundation `IMFSourceReader`), and local audio files (`.mp3`, `.wav`, `.flac`, `.m4a`, `.aac`, `.mp4`, `.ogg`, `.opus`, `.wma`).
- **Live Output Device Switching**: Direct WASAPI playback via `miniaudio` with hot-switching across system audio devices.
- **Built-in DSP Pipeline**: `0–600%` gain boost, 10-band biquad equalizer (`31.25 Hz` – `16 kHz`) with presets (`Default`, `Voice`, `Bass`, `Club`, `Custom`), reverb (`0–100%`), volume normalization, and a 64-bin real-time spectrum analyzer.
- **Tempo & Crossfade**: `0.50x – 1.50x` playback speed with WSOLA pitch preservation or anti-aliased cubic varispeed, plus `0–8s` dual-deck crossfade.

### SoundCloud Experience
- **Account & Auth**: Built-in WebView2 sign-in or direct `oauth_token` sign-in with automatic JWT expiry checks.
- **Discovery & Personalization**:
  - **Home / Discover**, **Drops & Mixes**, and **Search** (tracks, playlists, albums, artists with pagination).
  - **My Wave**: Taste-driven personal stream with configurable taste sources (likes, listening history, stats, custom mixes) and track dislike filtering.
  - **Mix Lab**: Seed-based custom mix builder with saved mixes and build history.
- **Library & Social**: Likes, reposts, follow/unfollow, playlist creation/management/pinning, timestamped track comments, and copying public likes from another user's profile.
- **Offline & Stats**: Offline track caching, export to `Music\Soundline`, listening history, and listening statistics broken down by **Day**, **Week**, **Month**, and **All-time**.

### Network & Built-in Anti-DPI
- **Local DoH + SNI Bypass Proxy**: Integrated `RuBypassProxy` with DNS-over-HTTPS (`8.8.8.8` / `1.1.1.1`) and TLS `ClientHello` SNI splitting (`Auto`, `Bypass`, `Direct`, and `CustomProxy` modes) — no external VPN required.

### Windows & Desktop Integration
- **System Integration**: Windows SMTC media overlay, global media keys, customizable global hotkeys (`Play/Pause`, `Next`, `Previous`, `Like`, `Mini-mode`), minimize-to-tray, mini-player mode, single-instance handling, and optional *"Open with Soundline"* context menu registration.
- **Discord Rich Presence**: Customizable status mode (`app`, `artist`, `track`), custom text templates (`{track}`, `{artist}`, `{context}`), artwork/timestamp/button toggles, and custom Discord Application ID support.
- **Appearance & Localization**: 7 built-in themes (`Studio Warm`, `Obsidian`, `Midnight Ink`, `Tape Moss`, `Daylight Paper`, `Rose Pink`, `Monochrome`), 5 icon packs (`Rounded`, `Sharp`, `Duotone`, `Minimal`, `Solid`), font presets or custom system fonts, and full **English / Russian** UI localization.

## Quick Start

Prebuilt standalone binaries are included in the repository:

- **Windows Desktop**: **`builds/Soundline.exe`** (automatically updated by GitHub Actions on every push to `main`; all UI assets are embedded directly into the `.exe`). Requires Windows 10/11 (x64) with Edge WebView2 Runtime.
- **Android Mobile (Beta)**: **`builds/Soundline.apk`** (native Kotlin + Jetpack Compose + Media3 ExoPlayer client for Android 8.0+ / API 26+, see [`mobile/README.md`](mobile/README.md)).

## Building from Source

### Prerequisites
- Windows 10 / 11 (x64)
- Visual Studio 2022 or newer (MSVC C++20 toolset) + Windows 10/11 SDK
- CMake `3.24+`

All third-party dependencies (`nlohmann/json v3.12.0`, `miniaudio 0.11.26`, `Microsoft.Web.WebView2 1.0.4370.26`) are fetched automatically during CMake configure.

### Build & Test Commands

```powershell
cmake -S . -B build -A x64
cmake --build build --config Release -j
ctest --test-dir build -C Release --output-on-failure
```

The Release build outputs `build/Release/Soundline.exe` and copies it to `builds/Soundline.exe`.

## Project Architecture

```text
src/
├── core/         # Data models, JSON parsers, playback queue, settings, LRU disk cache
├── platform/     # Windows paths & Open-With registration, hotkeys, DWM, SMTC, Discord RPC
├── soundcloud/   # WinHTTP client, local DoH/Anti-DPI proxy, HLS parser, session store, api-v2 client
├── audio/        # StreamDecoder (MP3/HLS/local), AudioDsp (EQ/boost/reverb), TempoStretcher, WASAPI AudioEngine
└── ui/           # AppController and WebView2 host embedding resources/ui/
resources/        # App icon, manifest, embedded HTML/CSS/JS frontend
mobile/           # Android client (Beta): Kotlin, Jetpack Compose, Media3 ExoPlayer, DoH/SNI OkHttp
docs/             # Static landing website for GitHub Pages
tests/            # Unit & integration tests (CoreTests)
```

## Privacy & Local Storage

Soundline is an unofficial SoundCloud desktop client. All audio streams and metadata are fetched directly from SoundCloud servers. Session tokens, settings, listening history, and cache remain strictly local on your machine under `%APPDATA%\Soundline`. Optional startup update checks read `docs/version.json` from GitHub, and the anonymous online counter (can be disabled in Settings) sends only an irreversible SHA-256 hash of the machine GUID and playing/idle status to `soundline-pulse.flirrder.workers.dev`.

## License

[GPLv3 License](LICENSE) (with Microsoft Edge WebView2 linking exception) © 2026 flirrder
