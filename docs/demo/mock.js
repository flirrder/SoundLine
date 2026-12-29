/* Soundline web demo: stands in for the C++ / WebView2 host.
   The real UI (app.js, styles.css, index.html) runs unmodified; this file answers its
   chrome.webview messages with made-up tracks and a small WebAudio synth so the EQ and DSP are audible. */
(() => {
  const listeners = [];
  const emit = (event, payload = {}) => setTimeout(() => listeners.forEach((f) => f({ data: { event, payload } })), 0);
  window.chrome = { webview: { addEventListener: (_t, f) => listeners.push(f), postMessage: (m) => handle(m) } };
  window.__emit = emit;
  window.addEventListener("message", (e) => { const d = e.data; if (d && d.slDemo && d.event) emit(d.event, d.payload || {}); });

  /* ---------- fictional catalogue ---------- */
  const PAL = [["#ff5a1f", "#1b1030"], ["#2740d8", "#f2d5c4"], ["#0f766e", "#f5c542"], ["#d6336c", "#1d1a39"], ["#111111", "#e8e4dc"], ["#7c3aed", "#ffd6a5"], ["#e8590c", "#0b3954"], ["#14532d", "#c7f9cc"], ["#9d174d", "#fbbf24"], ["#1e3a8a", "#93c5fd"]];
  const PAL_BY_ART = new Map();
  const art = (i) => {
    const [a, b] = PAL[i % PAL.length];
    const k = i % 5;
    const s = [`<circle cx="150" cy="190" r="110" fill="${b}"/>`,
      [0, 1, 2, 3, 4].map((j) => `<rect x="0" y="${40 + j * 48}" width="300" height="${8 + j * 6}" fill="${b}"/>`).join(""),
      `<path d="M0 300L150 40L300 300Z" fill="${b}"/><circle cx="150" cy="200" r="34" fill="${a}"/>`,
      [20, 50, 80, 110, 140, 170].map((r) => `<circle cx="150" cy="150" r="${r}" fill="none" stroke="${b}" stroke-width="9"/>`).join(""),
      `<rect x="60" y="0" width="70" height="300" fill="${b}"/><circle cx="200" cy="90" r="50" fill="${b}"/>`][k];
    const url = "data:image/svg+xml;base64," + btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="${a}"/>${s}</svg>`);
    PAL_BY_ART.set(url, { c1: a, c2: b });
    return url;
  };
  const NAMES = [["Ночной трамвай", "mira.wav", "Ambient"], ["Low Tide Memory", "Oslo Parade", "Lo-Fi"], ["Стеклянный двор", "тихий сектор", "House"], ["Paper Satellites", "Juno Vale", "Phonk"], ["После дождя", "kvartal 9", "Indie"], ["Soft Static", "nera", "Ambient"], ["Маяк на крыше", "Полутон", "Lo-Fi"], ["Amber Hours", "Field Radio", "House"], ["Спальный район", "лёша в наушниках", "Indie"], ["Cold Brew Loop", "marlow.fm", "Lo-Fi"], ["Первый снег", "ASTRA NOVA", "Ambient"], ["Weightless", "Hollow Coast", "House"]];
  const mk = (i) => {
    const [title, artistName, genre] = NAMES[i % NAMES.length];
    const d = (150 + (i * 37) % 130) * 1000;
    return { id: 100 + i, urn: "", title, artistName, artistId: 500 + i, artistAvatarUrl: art(i + 3), genre, description: "", tagList: "", createdAt: `2026-11-${String(i + 2).padStart(2, "0")}T10:00:00Z`, artworkUrl: art(i), waveformUrl: "", permalinkUrl: "", durationMs: d, fullDurationMs: d, playbackCount: 12000 + i * 7321, likesCount: 800 + i * 133, repostsCount: 40 + i, commentCount: 12 + i, policy: "ALLOW", repostedBy: "", liked: i % 3 === 0, reposted: false, offlineCached: i % 4 === 1, isSnipped: false, playable: true };
  };
  const TRACKS = NAMES.map((_, i) => mk(i));
  const byId = (id) => TRACKS.find((t) => t.id === id) || TRACKS[0];
  const lists = (names) => names.map((t, i) => ({ id: 900 + i, urn: "", title: t, artworkUrl: art(i + 2), trackCount: 30, creatorName: "Soundline", tracks: [], isMix: true }));
  const wf = (seed) => Array.from({ length: 600 }, (_, i) => Math.max(0.08, Math.min(1, Math.abs(Math.sin((i + seed * 17) / 13)) * 0.55 + (Math.sin(i * 12.9898 + seed) * 43758.5453 % 1 + 1) % 1 * 0.45)));

  /* ---------- state ---------- */
  const S = { queue: TRACKS.slice(), idx: 0, pos: 0, playing: false, shuffle: false, repeat: "off", ctx: null,
    set: { volume: 0.72, muted: false, boostPercent: 140, eqPreset: "bass", eqBands: [7.5, 8.5, 4.5, 1, 0, 0, 0, 0.5, 1, 1.5], playbackSpeed: 1, preservePitch: true, reverbPercent: 12, normalizeVolume: true, crossfadeSeconds: 4, language: new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ru", theme: "studio-warm", iconPack: "rounded", fontFamily: "segoe", customFontName: "", fpsLimit: 60, reduceAnimations: false, cacheMaxMb: 2048, globalMediaKeys: true, minimizeToTray: true, customHotkeysEnabled: true, hkPlayPause: "Ctrl+Alt+P", hkNext: "Ctrl+Alt+Right", hkPrev: "Ctrl+Alt+Left", hkLike: "Ctrl+Alt+L", hkMiniMode: "Ctrl+Alt+M", discordRpc: true, discordStatusMode: "track", autoCheckUpdates: true, autoInstallUpdates: true, shareOnlinePresence: true, streamOverlayEnabled: false, streamOverlayPort: 47890, networkMode: "auto", tasteUseLikes: true, tasteUseHistory: true, tasteUseStats: true, tasteUseMixes: true, waveMinPlays: 0 } };
  const cur = () => S.queue[S.idx];
  const dur = () => cur().durationMs / 1000;
  const qState = () => ({ tracks: S.queue, currentIndex: S.idx, shuffle: S.shuffle, repeat: S.repeat, context: S.ctx });
  const progress = (st) => emit("playbackProgress", { state: st || (S.playing ? "playing" : "paused"), positionSec: S.pos, durationSec: dur(), bufferedSec: dur(), errorMessage: "" });
  const announce = () => { emit("queueUpdated", qState()); emit("nowPlaying", { track: cur(), codecLabel: "HLS AAC", context: S.ctx }); emit("waveformLoaded", { trackId: cur().id, samples: wf(cur().id) }); progress(); synth.retune(); };
  const play = (tracks, start, ctx) => { S.queue = tracks.slice(); S.idx = start || 0; S.pos = 0; S.ctx = ctx || null; S.playing = true; announce(); synth.start(); };
  const step = (d) => { const n = S.queue.length; S.idx = S.shuffle ? Math.floor(Math.random() * n) : (S.idx + d + n) % n; S.pos = 0; announce(); };

  /* ---------- tiny synth: pad + arpeggio through a real 10-band EQ ---------- */
  const synth = (() => {
    let ac, master, eq = [], boost, rev, revGain, an, comp, timer, step_ = 0, started = false;
    const F = [31.25, 62.5, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
    const roots = [220, 196, 174.6, 233.1, 207.7, 261.6, 185, 246.9, 164.8, 220, 196, 261.6];
    const scale = [0, 3, 7, 10, 12, 15, 19];
    const hz = (r, st) => r * Math.pow(2, st / 12);
    const init = () => {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
      master = ac.createGain(); boost = ac.createGain();
      an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0.78;
      eq = F.map((f) => { const b = ac.createBiquadFilter(); b.type = "peaking"; b.frequency.value = f; b.Q.value = 1.1; return b; });
      const bus = ac.createGain();
      bus.connect(eq[0]); eq.forEach((b, i) => i && eq[i - 1].connect(b));
      eq[9].connect(boost); boost.connect(comp);
      const conv = ac.createConvolver(); const n = ac.sampleRate * 1.8, buf = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
      conv.buffer = buf; revGain = ac.createGain(); boost.connect(conv); conv.connect(revGain); revGain.connect(comp);
      comp.connect(master); master.connect(an); an.connect(ac.destination);
      synth.bus = bus; apply();
    };
    const apply = () => {
      if (!ac) return;
      eq.forEach((b, i) => (b.gain.value = S.set.eqBands[i] || 0));
      boost.gain.value = Math.min(S.set.boostPercent, 600) / 100 * 0.5;
      revGain.gain.value = S.set.reverbPercent / 100 * 0.9;
      master.gain.value = S.set.muted ? 0 : Math.pow(S.set.volume, 1.6) * 0.8;
    };
    const note = (f, t, len, type, vol) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f; o.connect(g); g.connect(synth.bus);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.start(t); o.stop(t + len + 0.05);
    };
    const tick = () => {
      const r = roots[cur().id % roots.length] / 2, sp = S.set.playbackSpeed * (S.set.preservePitch ? 1 : 1);
      const beat = 0.5 / sp, t = ac.currentTime + 0.05, s = step_++;
      if (s % 8 === 0) [0, 7, 12, 15].forEach((st) => note(hz(r, st), t, beat * 8.5, "sawtooth", 0.05));
      if (s % 4 === 0) note(hz(r / 2, 0) , t, beat * 1.4, "sine", 0.55);
      note(hz(r * 2, scale[(s * 3 + (s >> 2)) % scale.length]), t, beat * 1.6, "triangle", 0.28);
      if (s % 2 === 1) note(hz(r * 8, scale[(s * 5) % scale.length]), t, beat * 0.5, "sine", 0.07);
      timer = setTimeout(tick, beat * 1000);
    };
    return {
      bus: null,
      start() { if (!ac) init(); ac.resume(); if (!started) { started = true; tick(); } },
      stop() { if (ac) ac.suspend(); },
      retune() { step_ = 0; },
      apply,
      bars(n) { if (!ac) return null; const d = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(d); const out = []; const maxI = Math.floor(d.length * 0.55);
        for (let i = 0; i < n; i++) { const a = Math.floor(Math.pow(i / n, 1.8) * maxI), b = Math.max(a + 1, Math.floor(Math.pow((i + 1) / n, 1.8) * maxI)); let m = 0; for (let k = a; k < b; k++) m = Math.max(m, d[k]); out.push(m / 255); } return out; },
    };
  })();

  /* ---------- timers ---------- */
  setInterval(() => {
    if (!S.playing) return;
    S.pos += 0.5 * S.set.playbackSpeed;
    if (S.pos >= dur()) { if (S.repeat === "one") S.pos = 0; else step(1); }
    progress();
  }, 500);
  let demoBeatSeq = 0, lastDemoBeatMs = 0;
  setInterval(() => {
    const b = synth.bars(64);
    if (S.playing && b) {
      const bass = (b[0] + b[1] + b[2] + b[3] + b[4]) / 5;
      const now = performance.now();
      let beat = Math.min(1, bass * 0.45);
      if (bass > 0.58 && (now - lastDemoBeatMs) > 220) {
        lastDemoBeatMs = now;
        demoBeatSeq++;
        beat = Math.min(1, 0.72 + bass * 0.28);
      }
      emit("spectrumUpdated", { bars: b, beat, beatSeq: demoBeatSeq });
    } else {
      emit("spectrumUpdated", { bars: new Array(64).fill(0.02), beat: 0, beatSeq: demoBeatSeq });
    }
  }, 42);

  /* ---------- action router ---------- */
  const dspKeys = ["boostPercent", "eqPreset", "eqBands", "playbackSpeed", "preservePitch", "reverbPercent", "normalizeVolume", "crossfadeSeconds"];
  const PRESETS = { default: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], voice: [-6, -4, -1.5, 0.5, 1.5, 3, 5.5, 4, 2.5, 1.5], bass: [7.5, 8.5, 4.5, 1, 0, 0, 0, 0.5, 1, 1.5], club: [5.5, 7.5, 4, 0, -1, 0, 1.5, 3, 4, 4] };
  function handle(m) {
    const a = m && m.action, p = (m && m.payload) || {};
    switch (a) {
      case "init":
        emit("bootstrap", { user: { id: 1, username: "demo", permalink: "demo", avatarUrl: art(3), followersCount: 12, likesCount: 148 }, appVersion: "1.2.0", appCommit: "demo", settings: S.set, audioDevices: [{ id: "", name: "Default output", isDefault: true }], pinnedPlaylists: [], cacheBytes: 214e6, dislikedIds: [], dislikedCount: 0 });
        announce(); progress("paused");
        ["loadDiscover", "loadLikes", "loadLibrary", "loadOffline", "refreshOnline"].forEach((x) => handle({ action: x, payload: {} }));
        setTimeout(() => { const sp = document.getElementById("splashScreen"); if (sp) sp.classList.add("hidden"); document.body.classList.remove("splash-open"); }, 0);
        break;
      case "loadDiscover":
        emit("discoverLoaded", { sections: [{ title: "Daily Drops", kind: "made-for-you", items: lists(["Daily Drop: ночная смена", "Утро без спешки", "Новое на этой неделе", "Глубокий фокус", "Дорога домой", "Бас-сессия"]) }], charts: TRACKS.slice(1, 9) });
        emit("historyLoaded", { tracks: TRACKS.slice(2, 9) }); break;
      case "loadWave": case "startWave":
        emit("waveLoaded", { tracks: TRACKS.slice(1), append: !!p.append, tasteArtists: ["mira.wav", "Juno Vale"], tasteGenres: ["Ambient", "Lo-Fi"], basis: "likes,history" });
        if (a === "startWave") play(TRACKS.slice(1), 0, { kind: "wave", title: "Моя волна" }); break;
      case "loadStream": emit("streamLoaded", { tracks: TRACKS.slice(3), playlists: [] }); break;
      case "loadLikes": emit("likesLoaded", { tracks: TRACKS.filter((t) => t.liked) .concat(TRACKS.filter((t) => !t.liked)) }); break;
      case "loadLibrary": emit("libraryLoaded", { playlists: lists(["Для работы", "Дорога", "Ночное"]).map((x) => ({ ...x, isMix: false })) }); break;
      case "loadHistory": emit("historyLoaded", { tracks: TRACKS.slice(2, 9) }); break;
      case "loadOffline": emit("offlineLoaded", { tracks: TRACKS.filter((t) => t.offlineCached), totalBytes: 214e6 }); break;
      case "loadStats": emit("statsLoaded", { totalPlays: 1842, totalDurationMs: 4.4e8, uniqueTracks: 612, uniqueArtists: 233, topTracks: TRACKS.slice(0, 5).map((t, i) => ({ track: t, plays: 80 - i * 11 })), topArtists: [], topMixes: [], periods: null }); break;
      case "loadTrackExtras": emit("relatedLoaded", { trackId: p.trackId, tracks: TRACKS.slice(3, 9) }); emit("commentsLoaded", { trackId: p.trackId, items: [], nextHref: "" }); break;
      case "togglePlayPause": S.playing = !S.playing; S.playing ? synth.start() : synth.stop(); progress(); break;
      case "nextTrack": step(1); break;
      case "prevTrack": if (S.pos > 3) { S.pos = 0; progress(); } else step(-1); break;
      case "seek": S.pos = Math.max(0, Math.min(dur() - 1, p.seconds || 0)); progress(); break;
      case "setVolume": S.set.volume = p.volume; synth.apply(); break;
      case "setMuted": S.set.muted = !!p.muted; synth.apply(); break;
      case "toggleShuffle": S.shuffle = !S.shuffle; emit("queueUpdated", qState()); break;
      case "cycleRepeat": S.repeat = S.repeat === "off" ? "all" : S.repeat === "all" ? "one" : "off"; emit("queueUpdated", qState()); break;
      case "toggleLike": { const t = byId(p.trackId); t.liked = !!p.like; emit("likeUpdated", { trackId: t.id, liked: t.liked, seq: p.seq || 0, track: t }); break; }
      case "playList": play(p.tracks && p.tracks.length ? p.tracks : TRACKS, p.startIndex || 0, p.context); break;
      case "playPlaylist": case "playCustomMix": case "startStation": play(TRACKS.slice(), a === "startStation" ? 0 : 0, { kind: a === "startStation" ? "station" : "mix", title: "Daily Drop: ночная смена" }); break;
      case "jumpQueue": S.idx = Math.max(0, Math.min(S.queue.length - 1, p.index || 0)); S.pos = 0; announce(); break;
      case "clearQueue": break;
      case "updateSettings": {
        Object.assign(S.set, p); if (p.theme === undefined && p.iconPack === undefined) { /* keep */ }
        emit("settingsUpdated", p); break; }
      case "setAudioDsp": {
        Object.assign(S.set, p);
        if (p.eqPreset && PRESETS[p.eqPreset] && !p.eqBands) S.set.eqBands = PRESETS[p.eqPreset].slice();
        synth.apply();
        const out = {}; dspKeys.forEach((k) => (out[k] = S.set[k])); emit("dspUpdated", out); break; }
      case "toggleMiniMode": emit("miniModeUpdated", { miniMode: !document.body.classList.contains("mini-mode") }); break;
      case "refreshOnline":
        fetch("https://soundline-pulse.flirrder.workers.dev/stats", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then((d) => emit("pulseStats", { ok: true, refreshed: true, online: d.online || 0, listening: d.listening || 0, win: d.win || 0, android: d.android || 0 }))
          .catch(() => emit("pulseStats", { ok: true, refreshed: true, online: 14, listening: 9, win: 12, android: 2 }));
        break;
      case "checkUpdates":
        emit("updateState", { checking: true, available: false, installing: false, progress: 0, error: "", currentVersion: "1.0.0", currentCommit: "demo" });
        setTimeout(() => {
          emit("updateState", { checking: false, available: false, installing: false, progress: 0, error: "", currentVersion: "1.0.0", currentCommit: "demo" });
          emit("toast", { level: "info", message: S.set.language === "en" ? "Demo is running the latest UI (1.0.0)" : "В демо уже актуальный интерфейс (1.0.0)" });
        }, 350);
        break;
      case "checkNetwork":
        emit("networkStatus", { mode: S.set.networkMode || "auto", bypassActive: false, customProxyActive: false, checked: true, soundcloudOk: true, apiOk: true, cdnOk: true, latencyMs: 42, summary: "OK" });
        break;
      case "copyText":
        if (p.text && navigator.clipboard) navigator.clipboard.writeText(String(p.text)).catch(() => {});
        if (p.notify !== false) emit("toast", { level: "info", message: S.set.language === "en" ? "Copied" : "Скопировано" });
        break;
      case "openExternal":
        if (p.url && /^https?:\/\//i.test(p.url)) window.open(p.url, "_blank", "noopener,noreferrer");
        break;
      case "loadImagePalette": {
        const pal = PAL_BY_ART.get(p.url) || { c1: PAL[0][0], c2: PAL[0][1] };
        emit("imagePaletteLoaded", { url: p.url || "", c1: pal.c1, c2: pal.c2 });
        break;
      }
      case "loadChangelog":
        emit("changelogLoaded", {
          entries: [
            { sha: "e0ee008", date: "2026-12-29", message: "Soundline 1.2.0: новая «Моя волна» с градиентом под трек, окно настройки вкуса, компактные списки тем и шрифтов" },
            { sha: "66cd1ff", date: "2026-12-27", message: "Soundline 1.1.2: исправлены плейлисты, плавный спектр, отдельный детектор битов" },
            { sha: "5442f3e", date: "2026-12-27", message: "Soundline 1.1.1: исправлен 403 в комментариях, дыхание фона под бас" },
            { sha: "4b50882", date: "2026-12-26", message: "Soundline 1.1.0: мини-плеер для OBS, окно «Что нового»" },
          ],
          error: "",
        });
        break;
      default: break;
    }
  }
  window.__demo = { state: S, synth, handle };
})();
