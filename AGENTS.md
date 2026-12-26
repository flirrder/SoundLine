# Инструкции проекта (AGENTS.md)

## О проекте
Десктопный аудиоплеер для SoundCloud на C++ без рекламы, лишнего визуального мусора и перегруженного интерфейса. Главные приоритеты — быстрый запуск, плавный UI, стабильное воспроизведение и чистая архитектура.

## Стек и сборка
- **Язык**: современный C++ (C++20, `/std:c++20` на MSVC). Использовать RAII, умные указатели (`std::unique_ptr`, `std::shared_ptr`), `std::string_view`, избегать ручного владения памятью (`new`/`delete`).
- **Сборка**: CMake + Ninja / Visual Studio (MSVC 19.x+, Windows 10/11 SDK). Артефакты сборки складывать в `build/` (уже в `.gitignore`).
- **Зависимости** (подтягиваются автоматически через CMake `FetchContent`):
  - `nlohmann_json` (`v3.12.0`) — парсинг и сериализация JSON (`api-v2`, настройки, IPC).
  - `miniaudio` (`0.11.26`) — WASAPI-вывод звука, ресемплинг, управление громкостью, декодирование MP3/WAV/FLAC и перечисление аудиоустройств.
  - `Microsoft.Web.WebView2` (`1.0.4370.26`, статическая линковка `WebView2LoaderStatic.lib`) — UI-хост на базе встроенного Edge WebView2 и окно авторизации SoundCloud (без Electron и внешних Node-зависимостей).
  - Системные библиотеки Windows: `winhttp`, `ws2_32`, `mfplat`, `mfreadwrite`, `mfuuid`, `shlwapi`, `ole32`, `propsys`, `dwmapi`, `uxtheme`, `shell32`, `advapi32`, `runtimeobject`, `comdlg32` (декодирование fMP4/AAC HLS и локальных аудиофайлов через Media Foundation, HTTPS/DoH/Anti-DPI прокси через WinHTTP и Winsock2, тёмный заголовок окна через DWM, Windows SMTC, диалог выбора файлов).
- **Команды сборки и тестов** (из корня репозитория):
  ```powershell
  cmake -S . -B build -A x64
  cmake --build build --config Release -j
  ctest --test-dir build -C Release --output-on-failure
  ```
  Готовый бинарник: `build/Release/Soundline.exe` (при сборке в `Release` автоматически копируется в `builds/Soundline.exe` — полностью самодостаточный `.exe` со встроенными ресурсами UI). Также настроена автосборка в `.github/workflows/build.yml` на `windows-latest`, обновляющая `builds/Soundline.exe` при пуше в `main`.

## Архитектурные правила
- **Разделение слоёв**: держать логику отдельно от интерфейса. Структура в `src/`:
  - `core/` — модели данных (`Track`, `Playlist`, `MixSection`, `User`), парсер `JsonModels`, очередь воспроизведения (`PlaybackQueue`), настройки (`Settings`), дисковый LRU-кэш (`DiskCache`), манифест обновлений/SHA-256/онлайн (`UpdateInfo`);
  - `platform/` — изолированные OS-зависимости (`PlatformPaths`, `Hotkeys` для глобальных медиаклавиш и DWM-заголовка, `DiscordRpc`, `SmtcController`, `StreamOverlayServer` для OBS-виджета на `127.0.0.1`, `UpdateInstaller` для самообновления portable `.exe`);
  - `soundcloud/` — WinHTTP-клиент (`HttpClient`), локальный Anti-DPI/DoH прокси (`RuBypassProxy` с фрагментацией TLS ClientHello SNI), парсер HLS `.m3u8` (`HlsParser`), локальное хранилище сессии (`SessionStore`), асинхронный клиент `api-v2` (`SoundCloudClient`), клиент телеметрии/онлайна и обновлений с GitHub (`PulseClient`);
  - `audio/` — потоковый загрузчик/декодер прогрессивного MP3, HLS (`MP3` + `fMP4 AAC`) и локальных аудиофайлов через `miniaudio` и `IMFSourceReader` (`StreamDecoder`), DSP-усиление 0–600%, 10-полосный биквадратный эквалайзер, реверберация и нормализация (`AudioDsp`), изменение скорости с сохранением тона WSOLA / вариспид (`TempoStretcher`) и WASAPI-движок (`AudioEngine`) с кроссфейдом и сменой аудиоустройства;
  - `ui/` — контроллер приложения (`AppController`) и WebView2-хост (`WebViewHost`) со встроенными HTML/CSS/JS-ресурсами из `resources/ui/`.
- **Мобильная версия (`mobile/`)**: нативное Android-приложение (Beta) на Kotlin + Jetpack Compose + Media3 ExoPlayer (`mobile/README.md`), собранный APK хранится в `builds/Soundline.apk`.
- **Промо-сайт (`docs/`)**: статический лендинг для GitHub Pages (`https://flirrder.github.io/SoundLine/`) и манифест обновлений `docs/version.json`.
- **Сервис онлайна (`pulse/`)**: Cloudflare Worker + SQLite Durable Object (`https://soundline-pulse.flirrder.workers.dev`) для анонимного счётчика онлайна (`/ping`, `/bye`, `/stats`, `/badge.json`).
- **UI-поток не блокировать**: сетевые запросы, парсинг и декодирование/загрузку аудио выполнять асинхронно в фоновых потоках, обновляя состояние UI потокобезопасно.
- **Устойчивость к ошибкам**: корректно обрабатывать обрывы сети, истечение ссылок на поток, недоступные треки и переключение аудиоустройств без падений.
- **Без секретов в репозитории**: токены, cookies и пользовательские настройки хранить локально в профиле ОС (`%APPDATA%\Soundline`), никогда не коммитить их в Git.

## Стиль кода
- В заголовочных файлах использовать `#pragma once`.
- Минимизировать `#include` в `.h`/`.hpp` (использовать forward declarations, где возможно).
- Не смешивать платформо-зависимый WinAPI-код с бизнес-логикой; OS-специфичный код изолировать в `platform/` или за абстракциями.
- Писать небольшие функции с понятной ответственностью и проверять ошибки.

## Командная работа в Git (для обоих разработчиков)
- Перед началом новой задачи всегда обновлять `main` (`git pull`).
- Не пушить недоделанный код напрямую в `main` — работать в ветках (`feature/<короткое-название>`, `fix/<короткое-название>`) и сливать через Pull Request.
- Не коммитить временные файлы, логи, настройки локальной IDE и промежуточные артефакты сборки (`build/`, `*.obj`, `*.pdb`, `*.exe` вне `builds/`). Готовый Release-бинарник всегда хранить и обновлять в `builds/Soundline.exe`.
- При добавлении новых зависимостей, изменении структуры папок или команд сборки сразу обновлять этот файл (`AGENTS.md`), чтобы у обоих разработчиков контекст агента оставался актуальным.
