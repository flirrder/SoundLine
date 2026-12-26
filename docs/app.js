(() => {
  "use strict";

  /* Russian is the source text in index.html; this table holds the English. */
  const EN = {
    skip: "Skip to content",
    navAria: "Sections", navDemo: "Try it", navSound: "Sound", navFeatures: "Features", navAndroid: "Android", navFaq: "FAQ", langAria: "Language", navDownload: "Download",
    heroTitle: "SoundCloud without ads. One file, 2.8&nbsp;MB.",
    heroLead: "Soundline is a real C++20 application, not a wrapper around a website. Its own audio path, an equalizer, built-in block bypass and no Electron.",
    ctaWin: "Download for Windows", ctaAndroid: "Android beta",
    heroFine: "Windows 10 and 11, x64. Free, GPLv3 license.",
    stageNote: "<b>This is not a screenshot.</b> The app's own interface runs right here. Press play, open the equalizer with the button at the bottom right, switch the theme.",
    stageNoteM: "This is how the app's interface looks. Open the site on a computer to click around, play sound and switch themes live.",
    themesAria: "Theme", demoTitle: "Soundline interface",
    stageFoot: "Tracks in the demo are made up, and the music comes from a small synthesizer in your browser. In the real app the sound comes from your SoundCloud.",
    proof1: "<b>Nothing to install.</b> The whole interface is baked into one .exe. Run it and listen — updates install automatically with SHA-256 verification.",
    proof2: "<b>No ads.</b> The player shows no ad inserts and doesn't drag a browser engine along.",
    proof3: "<b>Your data stays with you.</b> The token, history and cache live in your Windows profile. The optional online counter sends only an anonymous device hash and playing/idle status.",
    soundTitle: "Sound runs through its own audio path, not an audio tag",
    soundLead: "Every track passes four stages on separate threads. That's why the interface never stalls and you can swap headphones on the fly.",
    pipe1: "Reads MP3, HLS (MP3 and AAC) and local files: mp3, wav, flac, m4a, aac, ogg, opus, wma.",
    pipe2: "Changes speed from 0.50x to 1.50x. Pitch either stays put or moves with the speed, like on a record.",
    pipe3: "Gain up to 600%, a 10-band equalizer from 31.25 Hz to 16 kHz, reverb, loudness normalization and a 64-band spectrum.",
    pipe4: "Outputs through WASAPI, switches devices without stopping the track and blends tracks for up to 8 seconds.",
    dspCap: "The sound panel in the app: presets, ten bands, speed, reverb and crossfade.",
    spGain: "Gain", spEq: "Equalizer", spEqV: "10 bands", spTempo: "Speed", spXf: "Crossfade", spXfV: "0–8 s", spSpec: "Spectrum", spSpecV: "64 bands",
    featTitle: "Everything you need for daily listening",
    f1Title: "My Wave picks music to your taste",
    f1Text: "The endless stream is built from your likes, history, stats and mixes. Switch any source off and hide tracks you don't like.",
    f1Text2: "In Mix Lab you pick reference tracks and get a ready mix. Mixes are saved and the build history stays.",
    f1a: "Search tracks, playlists, albums and artists", f1b: "Likes, reposts, follows, pinned playlists", f1c: "Comments tied to a moment in the track", f1d: "Copy another person's public likes",
    f2Title: "Block bypass is built into the app",
    f2Text: "Soundline starts a local proxy. It looks up addresses over DNS-over-HTTPS and splits the TLS handshake so your provider's filters don't see the site name.",
    f2Text2: "No VPN needed. Results depend on your provider, so there are four modes: auto, bypass, direct and your own proxy.",
    routeAria: "Route diagram", routeT: "Request route: Soundline, local proxy, DoH, SoundCloud", rLocal: "Local", rProxy: "proxy", rSni: "SNI in pieces", rDns: "addresses",
    f3Title: "Lives in Windows like a native app",
    f3Text: "System playback widget, media keys, a tray icon and a mini player you can keep on top. Shortcuts work even in games, and you can change them.",
    kPlay: "Play and pause", kNext: "Next track", kLike: "Like", kMini: "Mini mode",
    f3Text2: "Discord Rich Presence shows what you're listening to. Includes silent auto-relogin, UI FPS limit (30–240) and a Reduce Animations toggle to lower CPU usage.",
    f4Title: "Your library, offline and stats",
    f4Text: "Save tracks to the offline cache and export them to the Music\\Soundline folder. Listening stats are counted for a day, a week, a month and all time.",
    f4Text2: "Six settings tabs, seven themes, five icon sets and any system font (Segoe UI by default). Plus GitHub auto-updates and a live online counter.",
    andTitle: "And in your pocket too. Android beta",
    andLead: "A separate native app on Kotlin, Jetpack Compose and Media3 ExoPlayer. The same sound toolkit and the same block bypass.",
    andBtn: "Download Soundline.apk", andFine: "Android 8.0 and newer, 2.7 MB. Beta: some devices may have rough edges.",
    a1: "10-band equalizer, gain up to 600%, reverb, a 24-band spectrum", a2: "Speed with pitch preservation and a varispeed mode", a3: "DNS-over-HTTPS and SNI splitting built into the network layer", a4: "My Wave, Mix Lab, offline cache, local files, notification controls", a5: "All 7 themes",
    dlTitle: "Download Soundline", dlLead: "One file, no installer. Version 1.1.0.",
    dlWin: "Windows", dlWinMeta: "Soundline.exe, 2.8 MB, x64",
    dlReq1: "Windows 10 or 11", dlReq2: "Microsoft Edge WebView2 Runtime. Modern Windows already has it.", dlReq3: "The token, history and cache live in %APPDATA%\\Soundline", dlReq4: "Startup auto-update with SHA-256 verification (can be disabled in Settings)",
    dlWinBtn: "Download Soundline.exe", dlReleasesBtn: "Releases", dlAndMeta: "Soundline.apk, 2.7 MB, beta", dlAndReq1: "Android 8.0 and newer", dlAndReq2: "Allow installs from unknown sources for your browser or file manager", dlAndBtn: "Download Soundline.apk",
    buildTitle: "Build from source", buildAria: "Build platform", copy: "Copy", copied: "Copied",
    buildNote: "You need Visual Studio 2022 (C++20) and CMake 3.24 or newer. Dependencies download during the build.",
    faqTitle: "Questions",
    q1: "Is this the official SoundCloud app?", a1x: "No. Soundline is an independent open-source client. Tracks and data load straight from SoundCloud's servers.",
    q2: "Why is the file so small?", a2x: "There's no Electron or Node.js inside. Audio, networking and logic are C++, and the interface is drawn by the system Edge WebView2 that Windows already has.",
    q3: "How do I sign in?", a3x: "Through the built-in SoundCloud sign-in window or with an oauth token. The app checks the token's expiry itself.",
    q4: "Where is my data stored?", a4x: "On your computer: settings, history, cache and session live in %APPDATA%\\Soundline. For the optional live online counter (can be turned off in Settings), only an irreversible SHA-256 device hash and playing/idle status are sent.",
    q5: "Will the bypass definitely work?", a5x: "We can't promise it. Providers block in different ways. That's why there are auto, bypass, direct and own-proxy modes, and a network check in settings.",
    q6: "Where do I report bugs?", a6x: "The issues page on GitHub",
    q7: "Why does Windows SmartScreen warn on first launch?", a7x: "The binary is not signed with a paid code-signing certificate. The source code is open on GitHub and every release is built by GitHub Actions — click More info → Run anyway.",
    q8: "How do auto-updates work?", a8x: "On startup Soundline reads version.json from GitHub, downloads the latest .exe, verifies SHA-256, safely swaps the binary and restarts. Newer local builds are never downgraded, and auto-updates can be turned off in the Updates tab.",
    footLic: "GPLv3 license (with WebView2 exception), 2026, flirrder. Soundline is an unofficial SoundCloud client.", footAria: "Links", footReleases: "Releases", footDocs: "Documentation", footCi: "Builds", footIssues: "Report a bug",
  };
  const ALT = {
    ru: { imgDsp: "Панель эквалайзера Soundline", imgWave: "Экран «Моя волна»", imgMini: "Мини-плеер Soundline", imgLikes: "Раздел «Лайки»", frameStatic: "Интерфейс Soundline: экран «Моя волна»" },
    en: { imgDsp: "Soundline equalizer panel", imgWave: "My Wave screen", imgMini: "Soundline mini player", imgLikes: "Likes screen", frameStatic: "Soundline interface: My Wave screen" },
  };
  const TITLE = { ru: document.title, en: "Soundline: SoundCloud player without ads for Windows and Android" };
  const THEMES = [
    ["studio-warm", "#ff5500", "rounded", "Тёплая студия", "Studio Warm"],
    ["obsidian", "#ff6b35", "sharp", "Графит", "Obsidian"],
    ["midnight-ink", "#38bdf8", "duotone", "Ночные чернила", "Midnight Ink"],
    ["forest-tape", "#4ade80", "minimal", "Плёночный мох", "Tape Moss"],
    ["daylight", "#f2ece2", "solid", "Дневная бумага", "Daylight"],
    ["rose-pink", "#f472b6", "duotone", "Розовая", "Rose Pink"],
    ["monochrome", "#ffffff", "sharp", "Чёрно-белая", "Monochrome"],
  ];
  const BUILD = {
    win: "git clone https://github.com/flirrder/SoundLine.git\ncd SoundLine\ncmake -S . -B build -A x64\ncmake --build build --config Release -j\nctest --test-dir build -C Release --output-on-failure",
    android: "git clone https://github.com/flirrder/SoundLine.git\ncd SoundLine/mobile\ngradle assembleRelease",
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ru = new Map();
  $$("[data-i18n]").forEach((el) => ru.set(el, el.innerHTML));
  const ruAttr = new Map();
  $$("[data-i18n-aria],[data-i18n-title]").forEach((el) => ruAttr.set(el, { aria: el.getAttribute("aria-label"), title: el.getAttribute("title") }));

  let lang = "ru", theme = "studio-warm", build = "win";
  const frame = $("#demoFrame");
  const wide = () => window.matchMedia("(min-width: 1001px)").matches;
  const toDemo = (event, payload) => { if (frame.contentWindow) frame.contentWindow.postMessage({ slDemo: true, event, payload }, "*"); };

  /* ---------- language ---------- */
  function setLang(next, persist) {
    lang = next;
    document.documentElement.lang = next;
    document.title = TITLE[next];
    $$("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      el.innerHTML = next === "en" && EN[k] !== undefined ? EN[k] : ru.get(el);
    });
    $$("[data-i18n-aria],[data-i18n-title]").forEach((el) => {
      const o = ruAttr.get(el);
      const ka = el.dataset.i18nAria, kt = el.dataset.i18nTitle;
      if (ka) el.setAttribute("aria-label", next === "en" && EN[ka] ? EN[ka] : o.aria);
      if (kt) el.setAttribute("title", next === "en" && EN[kt] ? EN[kt] : o.title);
    });
    Object.entries(ALT[next]).forEach(([id, alt]) => { const el = document.getElementById(id); if (el) el.alt = alt; });
    ["Dsp", "Wave", "Likes"].forEach((n) => { const el = $("#img" + n); if (el) el.src = `assets/shots/${n.toLowerCase()}-${next}.webp`; });
    $("#imgMini").src = `assets/shots/mini-${next}.webp`;
    $("#frameStatic").src = `assets/shots/wave-${next}.webp`;
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === next)));
    renderThemes();
    renderOnline();
    renderVersion();
    toDemo("settingsUpdated", { language: next });
    try { if (persist) localStorage.setItem("sl-lang", next); } catch (_) {}
  }

  /* ---------- live demo ---------- */
  function fit() {
    const f = $("#frame");
    f.style.setProperty("--s", (f.clientWidth / 1280).toFixed(4));
  }
  function loadDemo() {
    if (!wide() || frame.getAttribute("src")) return;
    frame.src = `demo/index.html?lang=${lang}&v=2`;
  }
  function renderThemes() {
    const box = $("#themes");
    box.innerHTML = "";
    THEMES.forEach(([id, c, , nameRu, nameEn]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "theme";
      b.setAttribute("aria-pressed", String(id === theme));
      b.innerHTML = `<i style="--c:${c}"></i>${lang === "en" ? nameEn : nameRu}`;
      b.addEventListener("click", () => {
        theme = id;
        toDemo("settingsUpdated", { theme: id, iconPack: THEMES.find((t) => t[0] === id)[2] });
        $$(".theme", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      });
      box.appendChild(b);
    });
  }

  /* ---------- build commands ---------- */
  function showBuild(k) {
    build = k;
    $("#buildCode").textContent = BUILD[k];
    $$(".tabs button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.build === k)));
    $("#buildNote") && 0;
  }
  $$(".tabs button").forEach((b) => b.addEventListener("click", () => showBuild(b.dataset.build)));
  $("#copyBtn").addEventListener("click", async () => {
    const btn = $("#copyBtn"), status = $("#copyStatus");
    try {
      await navigator.clipboard.writeText(BUILD[build]);
      const old = btn.textContent; btn.textContent = lang === "en" ? EN.copied : "Скопировано"; status.textContent = btn.textContent;
      setTimeout(() => { btn.textContent = old; status.textContent = ""; }, 1600);
    } catch (_) { const r = document.createRange(); r.selectNodeContents($("#buildCode")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  });

  $$(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang, true)));
  window.addEventListener("resize", () => { fit(); loadDemo(); });

  /* ---------- scroll effects ---------- */
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("fx");
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const bar = $("#progress"), top = $(".top"), title = $(".hero-title"), side = $(".hero-side"), stageFrame = $("#frame");
    const pipe = $(".pipe"), steps = $$(".pipe li"), links = $$(".nav a"), secs = links.map((a) => $(a.getAttribute("href")));

    // reveal on enter
    const groups = [[".proof-grid p", "up"], [".sound-grid .shot", "img"], [".specs > div", "up"], [".row-text", "left"], [".row .shot, .row .route", "img"], [".android > *", "up"], [".android .ticks li", "up"], [".dl-card", "up"], [".build", "up"], [".faq details", "up"], [".sec-head", "up"]];
    groups.forEach(([sel, kind]) => $$(sel).forEach((el, i) => {
      if (el.closest(".stage")) return;
      el.dataset.rv = kind;
      el.style.setProperty("--d", `${Math.min(i % 6, 5) * 0.07}s`);
    }));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    $$("[data-rv]").forEach((el) => io.observe(el));

    let ticking = false;
    function update() {
      ticking = false;
      const y = window.scrollY, vh = window.innerHeight, doc = document.documentElement;
      bar.style.transform = `scaleX(${clamp(y / (doc.scrollHeight - vh))})`;
      top.classList.toggle("scrolled", y > 8);

      // hero: headline drifts up and fades while the live player grows into place
      const hp = clamp(y / (vh * 0.8));
      title.style.transform = `translateY(${(-hp * 60).toFixed(1)}px)`;
      side.style.transform = `translateY(${(-hp * 30).toFixed(1)}px)`;
      title.style.opacity = side.style.opacity = (1 - hp * 0.85).toFixed(3);
      if (wide()) {
        const r = stageFrame.getBoundingClientRect();
        const p = clamp((vh - r.top) / (vh * 0.75));
        stageFrame.style.setProperty("--k", (0.9 + 0.1 * p).toFixed(4));
      } else stageFrame.style.removeProperty("--k");

      // pipeline: line draws down with scroll, steps light up in turn
      if (pipe) {
        const r = pipe.getBoundingClientRect();
        const p = clamp((vh * 0.7 - r.top) / r.height);
        pipe.style.setProperty("--draw", p.toFixed(3));
        steps.forEach((li) => li.classList.toggle("on", li.getBoundingClientRect().top < vh * 0.7));
      }

      // scrollspy
      let cur = -1;
      secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * 0.4) cur = i; });
      links.forEach((a, i) => a.classList.toggle("active", i === cur));
    }
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    update();
  }

  /* ---------- live online counter ---------- */
  const PULSE_STATS_URL = "https://soundline-pulse.flirrder.workers.dev/stats";
  let lastOnline = null;
  function renderOnline() {
    const box = $("#liveOnline"), text = $("#liveOnlineText");
    if (!box || !text || !lastOnline) return;
    const l = Number(lastOnline.listening || 0);
    const o = Number(lastOnline.online || 0);
    text.textContent = lang === "en"
      ? `${l} listening · ${o} online`
      : `${l} слушают · ${o} в сети`;
    box.classList.toggle("is-active", l > 0);
    box.hidden = false;
  }
  async function pollOnline() {
    try {
      const r = await fetch(PULSE_STATS_URL, { cache: "no-store" });
      if (!r.ok) return;
      const data = await r.json();
      if (data && typeof data.online === "number") {
        lastOnline = data;
        renderOnline();
      }
    } catch (_) {}
  }

  /* ---------- dynamic version from version.json ---------- */
  let latestWinMeta = null;
  function formatMb(bytes) {
    const num = (Number(bytes || 0) / (1024 * 1024)).toFixed(1);
    return lang === "en" ? `${num} MB` : `${num.replace(".", ",")} МБ`;
  }
  function renderVersion() {
    if (!latestWinMeta) return;
    const v = latestWinMeta.version;
    const el = $("#dlLead");
    if (el && v) {
      el.textContent = lang === "en"
        ? `One file, no installer. Version ${v}.`
        : `Один файл, без установщика. Версия ${v}.`;
    }
    const pill = $("#heroVerPill");
    if (pill && v) {
      pill.textContent = `v${v}`;
    }
    const metaEl = $("#dlWinMeta");
    if (metaEl && latestWinMeta.size) {
      metaEl.textContent = `Soundline.exe, ${formatMb(latestWinMeta.size)}, x64`;
    }
    const shaBtn = $("#dlShaBtn"), shaVal = $("#dlShaVal");
    if (shaBtn && shaVal && latestWinMeta.sha256) {
      const h = latestWinMeta.sha256;
      shaVal.textContent = `${h.slice(0, 12)}…${h.slice(-8)}`;
      shaBtn.title = lang === "en" ? "Copy full SHA-256" : "Скопировать полный SHA-256";
      shaBtn.hidden = false;
    }
  }
  const dlShaBtn = $("#dlShaBtn");
  if (dlShaBtn) {
    dlShaBtn.addEventListener("click", async () => {
      if (!latestWinMeta || !latestWinMeta.sha256) return;
      try {
        await navigator.clipboard.writeText(latestWinMeta.sha256);
        const val = $("#dlShaVal");
        if (val) {
          const prev = val.textContent;
          val.textContent = lang === "en" ? "Copied" : "Скопировано";
          setTimeout(() => { val.textContent = prev; }, 1400);
        }
      } catch (_) {}
    });
  }
  async function loadVersion() {
    try {
      const r = await fetch("version.json", { cache: "no-store" });
      if (!r.ok) return;
      const data = await r.json();
      const w = data && data.windows;
      if (w && typeof w.version === "string" && w.version.trim()) {
        latestWinMeta = {
          version: w.version.trim(),
          size: Number(w.size || 0),
          sha256: typeof w.sha256 === "string" ? w.sha256.trim() : "",
        };
        renderVersion();
      }
    } catch (_) {}
  }

  /* ---------- init ---------- */
  let saved = null;
  try { saved = localStorage.getItem("sl-lang"); } catch (_) {}
  const startLang = saved || ((navigator.language || "ru").toLowerCase().startsWith("ru") ? "ru" : "en");
  renderThemes();
  showBuild("win");
  fit();
  if (startLang === "en") setLang("en", false);
  pollOnline();
  loadVersion();
  setInterval(pollOnline, 30000);
  loadDemo();
  frame.addEventListener("load", () => setTimeout(() => toDemo("settingsUpdated", { theme, iconPack: THEMES.find((t) => t[0] === theme)[2], language: lang }), 400));
})();
