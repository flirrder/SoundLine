(() => {
  const I18N = {
    ru: {
      pageTitle: "Soundline — Нативный аудиоплеер SoundCloud для Windows и Android",
      skipToMain: "Перейти к содержимому",
      primaryNav: "Основная навигация",
      langGroupLabel: "Язык страницы",
      navEngine: "Звук и DSP",
      navFeatures: "Возможности",
      navDownload: "Скачать",
      headerDownload: "Скачать .exe",
      heroTitle: "Нативный плеер SoundCloud для Windows и Android",
      heroSub: "Десктоп на C++20 с прямым выводом WASAPI и мобильное приложение на Kotlin + Media3. 10-полосный эквалайзер, локальные файлы и встроенный DoH + SNI прокси без рекламы.",
      heroDownloadBtn: "Скачать для Windows",
      heroAndroidBtn: "Android APK",
      betaBadge: "Бета",
      specPlatformLabel: "Платформы",
      specPlatformVal: "Windows 10/11 · Android 8+ (Бета)",
      specSizeLabel: "Сборки",
      specStackLabel: "Движок",
      specLicenseLabel: "Лицензия",
      previewWindowAria: "Предпросмотр интерфейса Soundline",
      previewSearch: "Поиск треков и миксов",
      previewNavHome: "Главная",
      previewNavDrops: "Дропы и миксы",
      previewNavMixLab: "Подбор микса",
      previewNavWave: "Моя волна",
      previewNavLikes: "Лайки",
      previewNavPlaylists: "Плейлисты",
      previewNavLocal: "Локальные файлы",
      previewWaveTitle: "Моя волна",
      previewWaveSub: "По вкусу: лайки, история и статистика",
      themePickerLabel: "Тема интерфейса",
      engineTitle: "Звуковой тракт и DSP",
      engineSub: "Собственный аудиоконвейер на C++20 без браузерных аудиокостылей: от потокового декодера до WASAPI.",
      pipelineAria: "Цепочка обработки звука",
      eqPresetsHeading: "Профили 10-полосного эквалайзера",
      dspBoostLabel: "Усиление",
      dspReverbLabel: "Реверберация",
      dspCrossfadeLabel: "Кроссфейд",
      dspSpectrumLabel: "Спектр",
      noteWasapiTitle: "Переключение устройств на лету",
      noteWasapiDesc: "Прямой вывод через miniaudio WASAPI позволяет менять наушники, ЦАП или динамики без остановки текущего трека и перезапуска приложения.",
      noteLocalTitle: "Локальные аудиофайлы",
      noteLocalDesc: "Открывайте MP3, FLAC, WAV, M4A, AAC, OGG, Opus и WMA напрямую или через контекстное меню Windows «Открыть с помощью Soundline».",
      noteTempoTitle: "Скорость с сохранением тона",
      noteTempoDesc: "Регулируйте темп от 0.50x до 1.50x в реальном времени через WSOLA без искажения тональности или переключайтесь в режим вариспида.",
      featuresTitle: "Сделано для ежедневного прослушивания",
      featuresSub: "Полный доступ к каталогу SoundCloud, локальные коллекции, обход сетевых ограничений и интеграция с Windows.",
      featScTitle: "Моя волна, Mix Lab и каталог SoundCloud",
      featScDesc: "Персональный поток «Моя волна» настраивается по источникам вкуса (лайки, история, статистика, свои миксы), а Mix Lab собирает подборки по выбранным референсам. Доступны Daily Drops, поиск, репосты, закреплённые плейлисты, комментарии с таймкодами и перенос лайков из профиля другого пользователя.",
      featProxyTitle: "Встроенный DoH и Anti-DPI SNI прокси",
      featProxyDesc: "Локальный прокси RuBypassProxy резолвит домены через DNS-over-HTTPS (8.8.8.8 / 1.1.1.1) и фрагментирует TLS ClientHello SNI. Режимы Auto, Bypass, Direct и CustomProxy позволяют слушать без сторонних VPN-клиентов.",
      featWinTitle: "Windows SMTC и горячие клавиши",
      featWinDesc: "Системный медиавиджет Windows, сворачивание в трей, компактный мини-плеер и свои глобальные комбинации поверх любых окон и игр.",
      keycapsAria: "Примеры комбинаций клавиш",
      keycapLike: "Лайк",
      keycapMini: "Мини-режим",
      featDiscordTitle: "Гибкий Discord Rich Presence",
      featDiscordDesc: "Выбор заголовка статуса (приложение, артист или трек), шаблоны текста {track}, {artist}, {context}, управление обложкой, таймером и своим Application ID.",
      featCustomTitle: "Темы, шрифты, офлайн и статистика",
      featCustomDesc: "7 тем и 5 стилей иконок, выбор системного шрифта, офлайн-кэш с экспортом в Музыка\\Soundline, а также статистика прослушиваний за день, неделю, месяц и всё время.",
      downloadTitle: "Установка и сборка",
      downloadSub: "Готовые автономные сборки для Windows (.exe) и Android (.apk · Бета) без лишних зависимостей.",
      dlBinTitle: "Версия для Windows",
      reqOs: "Windows 10 или Windows 11 (x64)",
      reqWv2: "Microsoft Edge WebView2 Runtime (предустановлен в Windows)",
      reqPrivacy: "Токены сессии, история и кэш хранятся только локально в %APPDATA%\\Soundline",
      dlBinBtn: "Скачать Soundline.exe",
      dlCiBtn: "Сборки GitHub Actions",
      dlMobileTitle: "Мобильная версия (Android)",
      dlMobileMeta: "v0.1.0 Бета · Android 8.0+ (API 26+) · 2.7 MB",
      dlMobileBetaNote: "Ранняя бета-версия: весь основной функционал перенесён на Kotlin, Jetpack Compose и Media3 ExoPlayer, но возможны мелкие шероховатости на отдельных устройствах.",
      reqMobileDsp: "10-полосный эквалайзер, усиление 0–600%, Freeverb, WSOLA / вариспид и 24-полосный спектр",
      reqMobileNet: "OkHttp с DoH (1.1.1.1 / 8.8.8.8) и фрагментацией TLS ClientHello SNI в режиме Anti-DPI",
      reqMobileUi: "Все 7 тем оформления, Моя волна, Mix Lab, офлайн-кэш, локальные файлы и шторка MediaSession",
      dlMobileBtn: "Скачать Soundline.apk",
      dlMobileDocsBtn: "Подробнее (mobile/)",
      buildTitle: "Сборка из исходников",
      buildMeta: "Windows: Visual Studio 2022+ (C++20) · CMake 3.24+ | Android: Android Studio / Gradle 8.12",
      copyBtn: "Копировать",
      copiedBtn: "Скопировано",
      copiedStatus: "Команды сборки скопированы в буфер обмена",
      buildDepsNote: "Зависимости для Windows (nlohmann_json, miniaudio, WebView2 SDK) и Android (Compose, Media3, OkHttp, Coil) загружаются автоматически при сборке.",
      footerDocs: "Документация",
      footerIssues: "Сообщить об ошибке",
      footerDisclaimer: "Soundline — неофициальный клиент SoundCloud. Все треки и метаданные загружаются напрямую с серверов SoundCloud.",
    },
    en: {
      pageTitle: "Soundline — Native SoundCloud Player for Windows and Android",
      skipToMain: "Skip to main content",
      primaryNav: "Primary navigation",
      langGroupLabel: "Page language",
      navEngine: "Audio & DSP",
      navFeatures: "Features",
      navDownload: "Download",
      headerDownload: "Download .exe",
      heroTitle: "Native SoundCloud player for Windows and Android",
      heroSub: "Desktop app in C++20 with direct WASAPI output and Android app in Kotlin + Media3. 10-band equalizer, local audio playback, and a built-in DoH + SNI proxy with zero ads.",
      heroDownloadBtn: "Download for Windows",
      heroAndroidBtn: "Android APK",
      betaBadge: "Beta",
      specPlatformLabel: "Platforms",
      specPlatformVal: "Windows 10/11 · Android 8+ (Beta)",
      specSizeLabel: "Binaries",
      specStackLabel: "Engine",
      specLicenseLabel: "License",
      previewWindowAria: "Soundline interface preview",
      previewSearch: "Search tracks and mixes",
      previewNavHome: "Home",
      previewNavDrops: "Drops & Mixes",
      previewNavMixLab: "Mix Lab",
      previewNavWave: "My Wave",
      previewNavLikes: "Likes",
      previewNavPlaylists: "Playlists",
      previewNavLocal: "Local files",
      previewWaveTitle: "My Wave",
      previewWaveSub: "Taste profile: likes, history, and stats",
      themePickerLabel: "Interface theme",
      engineTitle: "Audio engine and DSP chain",
      engineSub: "Custom C++20 signal pipeline without browser audio overhead: from stream decoder straight to WASAPI.",
      pipelineAria: "Audio processing chain",
      eqPresetsHeading: "10-band equalizer presets",
      dspBoostLabel: "Gain boost",
      dspReverbLabel: "Reverb",
      dspCrossfadeLabel: "Crossfade",
      dspSpectrumLabel: "Spectrum",
      noteWasapiTitle: "Hot-swap audio devices",
      noteWasapiDesc: "Direct miniaudio WASAPI output switches seamlessly across headphones, external DACs, and speakers without stopping the current track.",
      noteLocalTitle: "Local audio files",
      noteLocalDesc: "Open MP3, FLAC, WAV, M4A, AAC, OGG, Opus, and WMA files directly or via Windows \"Open with Soundline\" right-click menu.",
      noteTempoTitle: "Pitch-preserving tempo",
      noteTempoDesc: "Adjust playback speed from 0.50x to 1.50x in real time using WSOLA pitch preservation or switch to anti-aliased varispeed.",
      featuresTitle: "Built for daily listening",
      featuresSub: "Full SoundCloud catalog access, local collections, network bypass, and native Windows integration.",
      featScTitle: "My Wave, Mix Lab, and SoundCloud catalog",
      featScDesc: "Personalize My Wave using selectable taste sources (likes, history, stats, custom mixes) or build seed-based playlists in Mix Lab. Includes Daily Drops, search, reposts, pinned playlists, timestamped comments, and copying likes from another user.",
      featProxyTitle: "Built-in DoH and Anti-DPI SNI proxy",
      featProxyDesc: "The local RuBypassProxy resolves hosts via DNS-over-HTTPS (8.8.8.8 / 1.1.1.1) and splits TLS ClientHello SNI packets. Auto, Bypass, Direct, and CustomProxy modes work without external VPN tools.",
      featWinTitle: "Windows SMTC and global hotkeys",
      featWinDesc: "Native Windows media controls, minimize-to-tray, compact mini-player mode, and customizable global shortcuts over any app or game.",
      keycapsAria: "Sample keyboard shortcuts",
      keycapLike: "Like track",
      keycapMini: "Mini mode",
      featDiscordTitle: "Flexible Discord Rich Presence",
      featDiscordDesc: "Choose the card header mode (app, artist, or track), custom templates ({track}, {artist}, {context}), artwork/timer/button toggles, and custom Application ID.",
      featCustomTitle: "Themes, fonts, offline cache, and stats",
      featCustomDesc: "7 themes, 5 icon styles, custom system font selection, offline track caching with Music\\Soundline export, and listening stats across day, week, month, and all time.",
      downloadTitle: "Download and build",
      downloadSub: "Standalone prebuilt packages for Windows (.exe) and Android (.apk · Beta) with no extra installers.",
      dlBinTitle: "Windows Desktop",
      reqOs: "Windows 10 or Windows 11 (x64)",
      reqWv2: "Microsoft Edge WebView2 Runtime (preinstalled on Windows)",
      reqPrivacy: "Session tokens, history, and cache stay strictly local in %APPDATA%\\Soundline",
      dlBinBtn: "Download Soundline.exe",
      dlCiBtn: "GitHub Actions builds",
      dlMobileTitle: "Mobile Version (Android)",
      dlMobileMeta: "v0.1.0 Beta · Android 8.0+ (API 26+) · 2.7 MB",
      dlMobileBetaNote: "Early beta release: the core desktop experience is ported to Kotlin, Jetpack Compose, and Media3 ExoPlayer, though minor rough edges may remain on some devices.",
      reqMobileDsp: "10-band EQ, 0–600% gain boost, Freeverb reverb, WSOLA / varispeed, and 24-band spectrum",
      reqMobileNet: "OkHttp with DoH (1.1.1.1 / 8.8.8.8) and TLS ClientHello SNI splitting in Anti-DPI mode",
      reqMobileUi: "All 7 themes, My Wave, Mix Lab, offline cache, local files, and MediaSession controls",
      dlMobileBtn: "Download Soundline.apk",
      dlMobileDocsBtn: "Details (mobile/)",
      buildTitle: "Build from source",
      buildMeta: "Windows: Visual Studio 2022+ (C++20) · CMake 3.24+ | Android: Android Studio / Gradle 8.12",
      copyBtn: "Copy",
      copiedBtn: "Copied",
      copiedStatus: "Build commands copied to clipboard",
      buildDepsNote: "Windows dependencies (nlohmann_json, miniaudio, WebView2 SDK) and Android dependencies (Compose, Media3, OkHttp, Coil) are fetched automatically during build.",
      footerDocs: "Documentation",
      footerIssues: "Report an issue",
      footerDisclaimer: "Soundline is an unofficial SoundCloud client. All audio streams and metadata are loaded directly from SoundCloud servers.",
    },
  };

  // Exact band frequencies and preset values from src/audio/AudioDsp.hpp & AudioDsp.cpp
  const EQ_FREQS = ["31", "63", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];
  const EQ_PRESETS = {
    default: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    bass: [7.5, 8.5, 4.5, 1.0, 0.0, 0.0, 0.0, 0.5, 1.0, 1.5],
    voice: [-6.0, -4.0, -1.5, 0.5, 1.5, 3.0, 5.5, 4.0, 2.5, 1.5],
    club: [5.5, 7.5, 4.0, 0.0, -1.0, 0.0, 1.5, 3.0, 4.0, 4.0],
  };

  const PREVIEW_TRACKS = [
    { title: "Late Night Tape Drift", artist: "Kaito Takahashi", dur: "03:42", playedRatio: 0.37 },
    { title: "Analog Rain Session", artist: "Nora Lindqvist", dur: "04:18", playedRatio: 0.54 },
    { title: "Substation Echoes", artist: "Marek Kowalski", dur: "02:56", playedRatio: 0.28 },
    { title: "Amber Console (Dub)", artist: "Sora & Field", dur: "05:11", playedRatio: 0.68 },
  ];

  const WAVE_HEIGHTS = [
    24, 38, 52, 44, 70, 86, 62, 48, 76, 92, 68, 40, 58, 82, 74, 50,
    36, 64, 88, 96, 72, 46, 60, 78, 54, 42, 66, 84, 58, 34, 48, 72,
    60, 40, 28, 50,
  ];

  let currentLang = "ru";

  function applyLanguage(lang) {
    currentLang = lang === "en" ? "en" : "ru";
    const dict = I18N[currentLang];
    document.documentElement.lang = currentLang;
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (key && dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.dataset.i18nAria;
      if (key && dict[key] !== undefined) {
        el.setAttribute("aria-label", dict[key]);
      }
    });

    document.getElementById("btnLangRu").setAttribute("aria-pressed", String(currentLang === "ru"));
    document.getElementById("btnLangEn").setAttribute("aria-pressed", String(currentLang === "en"));

    const docsLink = document.querySelector(".footer-links a[data-i18n='footerDocs']");
    if (docsLink) {
      docsLink.href = currentLang === "ru"
        ? "https://github.com/flirrder/SoundLine/blob/main/README.ru.md"
        : "https://github.com/flirrder/SoundLine/blob/main/README.md";
    }

    try {
      localStorage.setItem("soundline_site_lang", currentLang);
    } catch (_) {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  function renderWaveform(playedRatio) {
    const container = document.getElementById("previewWaveform");
    if (!container) return;
    if (!container.childElementCount) {
      const frag = document.createDocumentFragment();
      for (const h of WAVE_HEIGHTS) {
        const bar = document.createElement("span");
        bar.style.blockSize = `${Math.max(18, h)}%`;
        frag.appendChild(bar);
      }
      container.appendChild(frag);
    }
    const cutoff = Math.round(WAVE_HEIGHTS.length * playedRatio);
    Array.from(container.children).forEach((bar, idx) => {
      bar.classList.toggle("played", idx < cutoff);
    });
  }

  function selectPreviewTrack(index) {
    const track = PREVIEW_TRACKS[index] || PREVIEW_TRACKS[0];
    const buttons = document.querySelectorAll("#previewTracklist .win-track");
    buttons.forEach((btn, idx) => {
      const active = idx === index;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    document.getElementById("previewNowTitle").textContent = track.title;
    document.getElementById("previewNowArtist").textContent = track.artist;
    document.getElementById("previewNowDur").textContent = track.dur;
    renderWaveform(track.playedRatio);
  }

  function initThemeTabs() {
    const tablist = document.querySelector(".theme-tablist");
    const tabs = Array.from(document.querySelectorAll(".theme-tab"));
    const previewWindow = document.getElementById("previewWindow");
    if (!tablist || !tabs.length || !previewWindow) return;

    function activateTab(tab, focusTab) {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
      });
      previewWindow.dataset.previewTheme = tab.dataset.themeId || "studio-warm";
      if (focusTab) {
        tab.focus();
      }
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    tabs.forEach((tab, idx) => {
      tab.tabIndex = idx === 0 ? 0 : -1;
      tab.addEventListener("click", () => activateTab(tab, false));
      tab.addEventListener("keydown", (e) => {
        let nextIdx = -1;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== -1) {
          e.preventDefault();
          activateTab(tabs[nextIdx], true);
        }
      });
    });
  }

  function renderEqPreset(presetKey) {
    const chart = document.getElementById("eqChart");
    const values = EQ_PRESETS[presetKey] || EQ_PRESETS.bass;
    if (!chart) return;

    if (!chart.childElementCount) {
      const frag = document.createDocumentFragment();
      EQ_FREQS.forEach((freq) => {
        const col = document.createElement("div");
        col.className = "eq-band";

        const db = document.createElement("span");
        db.className = "eq-db";

        const rail = document.createElement("div");
        rail.className = "eq-rail";

        const zero = document.createElement("span");
        zero.className = "eq-zero-line";
        zero.setAttribute("aria-hidden", "true");

        const bar = document.createElement("span");
        bar.className = "eq-bar";

        rail.appendChild(zero);
        rail.appendChild(bar);

        const label = document.createElement("span");
        label.className = "eq-freq";
        label.textContent = freq;

        col.appendChild(db);
        col.appendChild(rail);
        col.appendChild(label);
        frag.appendChild(col);
      });
      chart.appendChild(frag);
    }

    const maxAbsDb = 10.0;
    const cols = chart.querySelectorAll(".eq-band");
    values.forEach((val, idx) => {
      const col = cols[idx];
      if (!col) return;
      const dbEl = col.querySelector(".eq-db");
      const barEl = col.querySelector(".eq-bar");
      const prefix = val > 0 ? "+" : "";
      dbEl.textContent = `${prefix}${val.toFixed(1)}`;

      const pct = Math.min(46, (Math.abs(val) / maxAbsDb) * 46);
      const minPct = Math.max(4, pct);
      if (val >= 0) {
        barEl.style.insetBlockStart = `${50 - minPct}%`;
        barEl.style.blockSize = `${minPct}%`;
        barEl.classList.toggle("is-boosted", val > 0.25);
      } else {
        barEl.style.insetBlockStart = "50%";
        barEl.style.blockSize = `${minPct}%`;
        barEl.classList.remove("is-boosted");
      }
    });

    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.eqPreset === presetKey));
    });
  }

  function initCopyButton() {
    const btn = document.getElementById("btnCopyBuild");
    const code = document.getElementById("buildCommands");
    const status = document.getElementById("copyStatus");
    if (!btn || !code) return;

    btn.addEventListener("click", async () => {
      const dict = I18N[currentLang];
      try {
        await navigator.clipboard.writeText(code.textContent || "");
        btn.textContent = dict.copiedBtn;
        if (status) status.textContent = dict.copiedStatus;
        window.setTimeout(() => {
          btn.textContent = I18N[currentLang].copyBtn;
          if (status) status.textContent = "";
        }, 1800);
      } catch (_) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }
    });
  }

  function init() {
    let initialLang = "ru";
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    if (urlLang === "en" || urlLang === "ru") {
      initialLang = urlLang;
    } else {
      try {
        const saved = localStorage.getItem("soundline_site_lang");
        if (saved === "en" || saved === "ru") {
          initialLang = saved;
        } else if (navigator.language && !/^(ru|uk|be|kk)\b/i.test(navigator.language)) {
          initialLang = "en";
        }
      } catch (_) {
        // Fallback to default
      }
    }

    applyLanguage(initialLang);

    document.getElementById("btnLangRu").addEventListener("click", () => applyLanguage("ru"));
    document.getElementById("btnLangEn").addEventListener("click", () => applyLanguage("en"));

    document.querySelectorAll("#previewTracklist .win-track").forEach((btn, idx) => {
      btn.addEventListener("click", () => selectPreviewTrack(idx));
    });
    selectPreviewTrack(0);

    initThemeTabs();

    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => renderEqPreset(btn.dataset.eqPreset || "bass"));
    });
    renderEqPreset("bass");

    initCopyButton();
  }

  init();
})();
