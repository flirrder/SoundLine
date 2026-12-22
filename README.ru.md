<div align="center">
  <img src="resources/app-icon.png" alt="Иконка Soundline" width="112" height="112" />
  <h1>Soundline</h1>
  <p><strong>Быстрый нативный десктопный аудиоплеер для SoundCloud на C++20 для Windows без рекламы</strong></p>

  <p>
    <a href="https://github.com/flirrder/SoundLine/actions/workflows/build.yml"><img src="https://github.com/flirrder/SoundLine/actions/workflows/build.yml/badge.svg" alt="Build Status" /></a>
    <a href="https://flirrder.github.io/SoundLine/"><img src="https://soundline-pulse.flirrder.workers.dev/badge.svg?lang=ru" alt="Онлайн" /></a>
    <img src="https://img.shields.io/badge/platform-Windows%2010%2F11%20x64-0078D4" alt="Windows 10/11 x64" />
    <img src="https://img.shields.io/badge/C%2B%2B-20-00599C" alt="C++20" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPLv3-blue" alt="GPLv3 License" /></a>
  </p>

  <p>
    <a href="README.md">English</a> · <strong>Русский</strong>
  </p>
</div>

---

**Soundline** — лёгкий автономный клиент SoundCloud для Windows на современном **C++20**, **miniaudio (WASAPI)**, **Windows Media Foundation** и **Microsoft Edge WebView2** — без Electron, без встроенного Node.js и без рекламы.

## Возможности

### Звуковой движок и DSP
- **Потоковое и локальное воспроизведение**: прогрессивный MP3, HLS (`MP3` и `fMP4 AAC` через Media Foundation `IMFSourceReader`), а также локальные аудиофайлы (`.mp3`, `.wav`, `.flac`, `.m4a`, `.aac`, `.mp4`, `.ogg`, `.opus`, `.wma`).
- **Смена устройства вывода на лету**: прямой вывод через WASAPI (`miniaudio`) с горячим переключением аудиоустройств.
- **Встроенный DSP-процессор**: усиление громкости `0–600%`, 10-полосный биквадратный эквалайзер (`31.25 Гц` – `16 кГц`) с пресетами (`Default`, `Voice`, `Bass`, `Club`, `Custom`), реверберация (`0–100%`), нормализация громкости и 64-полосный анализатор спектра.
- **Скорость и кроссфейд**: изменение скорости воспроизведения `0.50x – 1.50x` с сохранением высоты тона (WSOLA) или в режиме вариспида, а также плавный кроссфейд `0–8` секунд.

### Работа с SoundCloud
- **Авторизация**: вход через встроенное окно WebView2 или напрямую по `oauth_token` с автоматической проверкой срока действия JWT.
- **Подборки и рекомендации**:
  - **Главная**, **Дропы и миксы**, **Поиск** по трекам, плейлистам, альбомам и артистам с пагинацией.
  - **Моя волна**: персональный поток на основе профиля вкуса с гибким выбором источников (лайки, история, статистика, свои миксы) и скрытием непонравившихся треков.
  - **Подбор микса (Mix Lab)**: генератор миксов по трекам-референсам с сохранением подборок и историей сборок.
- **Медиатека и соцфункции**: лайки, репосты, подписки, создание/удаление и закрепление плейлистов, комментарии с привязкой ко времени, копирование публичных лайков другого пользователя.
- **Офлайн и статистика**: сохранение треков в офлайн-кэш, экспорт в `Музыка\Soundline`, история прослушивания и статистика за **день**, **неделю**, **месяц** и **всё время**.

### Сеть и встроенный Anti-DPI
- **Локальный DoH + SNI-прокси**: встроенный `RuBypassProxy` с DNS-over-HTTPS (`8.8.8.8` / `1.1.1.1`) и фрагментацией TLS `ClientHello` SNI (режимы `Auto`, `Bypass`, `Direct`, `CustomProxy`) — работает без стороннего VPN.

### Интеграция с Windows и оформление
- **Системная интеграция**: Windows SMTC (системный виджет плеера), глобальные медиаклавиши, настраиваемые глобальные горячие клавиши (`Пуск/Пауза`, `Следующий`, `Предыдущий`, `Лайк`, `Мини-режим`), сворачивание в трей, мини-плеер, единый экземпляр приложения и регистрация в меню *«Открыть с помощью»* Windows.
- **Discord Rich Presence**: выбор формата заголовка (`app`, `artist`, `track`), свои шаблоны текста (`{track}`, `{artist}`, `{context}`), переключение обложки/таймера/кнопки и поддержка собственного Application ID.
- **Темы и кастомизация**: 7 тем оформления (`Тёплая студия`, `Графит`, `Ночные чернила`, `Плёночный мох`, `Дневная бумага`, `Розовая`, `Чёрно-белая`), 5 наборов иконок (`Rounded`, `Sharp`, `Duotone`, `Minimal`, `Solid`), пресеты и любые системные шрифты, переключение языка **RU / EN**.

## Быстрый старт

Готовые сборки находятся прямо в репозитории:

- **Windows (десктоп)**: **`builds/Soundline.exe`** (автоматически обновляется через GitHub Actions при пуше в `main`; все ресурсы интерфейса встроены внутрь `.exe`). Требуется Windows 10/11 (x64) и стандартный Edge WebView2 Runtime.
- **Android (мобильная версия · Beta)**: **`builds/Soundline.apk`** (нативный клиент на Kotlin + Jetpack Compose + Media3 ExoPlayer для Android 8.0+ / API 26+, подробнее в [`mobile/README.md`](mobile/README.md)).

## Сборка из исходников

### Требования
- Windows 10 / 11 (x64)
- Visual Studio 2022 или новее (MSVC C++20) и Windows 10/11 SDK
- CMake `3.24+`

Все внешние зависимости (`nlohmann/json v3.12.0`, `miniaudio 0.11.26`, `Microsoft.Web.WebView2 1.0.4370.26`) автоматически скачиваются при конфигурации CMake.

### Команды сборки и тестов

```powershell
cmake -S . -B build -A x64
cmake --build build --config Release -j
ctest --test-dir build -C Release --output-on-failure
```

Сборка `Release` создаёт `build/Release/Soundline.exe` и автоматически обновляет `builds/Soundline.exe`.

## Архитектура проекта

```text
src/
├── core/         # Модели данных, JSON-парсеры, очередь воспроизведения, настройки, дисковый LRU-кэш
├── platform/     # Пути Windows и «Открыть с помощью», горячие клавиши, DWM, SMTC, Discord RPC
├── soundcloud/   # WinHTTP-клиент, DoH/Anti-DPI прокси, парсер HLS, хранилище сессии, клиент api-v2
├── audio/        # StreamDecoder (MP3/HLS/файлы), AudioDsp (эквалайзер/усиление/реверб), TempoStretcher, WASAPI
└── ui/           # Контроллер AppController и хост WebView2 со встроенным UI из resources/ui/
resources/        # Иконка приложения, манифест, HTML/CSS/JS интерфейса
mobile/           # Android-клиент (Beta): Kotlin, Jetpack Compose, Media3 ExoPlayer, DoH/SNI OkHttp
docs/             # Статический сайт для GitHub Pages
tests/            # Модульные и интеграционные тесты (CoreTests)
```

## Конфиденциальность и хранение данных

Soundline — неофициальный клиент SoundCloud. Все треки и метаданные загружаются напрямую с серверов SoundCloud. Токены сессии, настройки, история прослушивания и кэш хранятся исключительно локально в вашем профиле Windows (`%APPDATA%\Soundline`). Автопроверка обновлений при запуске читает `docs/version.json` с GitHub, а счётчик онлайна (отключается в настройках) отправляет только необратимый SHA-256 хэш ID устройства и статус «играет/нет» на `soundline-pulse.flirrder.workers.dev`.

## Лицензия

[GPLv3 License](LICENSE) (с исключением для линковки Microsoft Edge WebView2) © 2026 flirrder
