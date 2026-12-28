// Lootnest design harness: stands in for the Go side (window.ps_* and the
// __ps events) so the real UI runs in a plain browser with fixture data.
// Scenario from the URL: ?games=13|0|400&players=1|2|6&state=normal|loading|offline|error|playing&cloud=0|1&first=1&hidden=1&art=bright|missing|partial&boot=<ms>&bp=1&pad=ds5|ds4|xbox|switch|generic (comma-separated for more than one)&itch=1|out&itchrun=hold&gog=1|out&gogrun=hold&translators=1&hidhide=0&saves=calm
// ART is filled in by build.mjs: { "<appId>-cover|hero|logo": dataURL }.
(function () {
  const q = new URLSearchParams(location.search);
  const N = q.get("games") || "13", P = +(q.get("players") || 2), STATE = q.get("state") || "normal";
  const CLOUD = q.get("cloud") !== "0", FIRST = q.get("first") === "1", TRANSLATORS = q.get("translators") === "1", HIDHIDE = q.get("hidhide") !== "0";
  // ?boot=<ms>: the splash shows, and the first state comes after <ms>.
  // Without it the splash is taken out, so screenshots never catch it.
  const BOOT = +(q.get("boot") || 0);
  const CALM = q.get("saves") === "calm" || N === "0"; // ?saves=calm: nothing on Saves needs a look
  if (!BOOT) document.getElementById("boot")?.remove();
  // ?hidden=1: two games hidden from the Library.
  const HIDDEN = q.get("hidden") === "1" ? { "steam:1245620": "Elden Ring", "dir:d:\\games\\old racer": "Old Racer" } : {};
  const now = Date.now(), h = 3600e3, d = 24 * h;
  const iso = (ms) => new Date(now - ms).toISOString();
  // Updates found in Downloads (ps_downloads).
  let DL = [
    { key: "found:dir:d:\\games\\hydra\\hollow tale", game: "Hollow Tale", path: "C:\\Users\\you\\Downloads\\Hollow Tale v1.3", name: "Hollow Tale v1.3", kind: "folder",
      size: 812e6, modTime: iso(2 * h), check: { have: "1.2", to: "1.3", state: "ok" }, newer: true },
    { key: "found:dir:d:\\games\\phantom blade zero", game: "Phantom Blade Zero", path: "C:\\Users\\you\\Downloads\\Phantom.Blade.Zero.Update.v1.0.3.part1.rar", name: "Phantom.Blade.Zero.Update.v1.0.3.part1.rar", kind: "rar",
      size: 2.1e9, modTime: iso(26 * h), check: { to: "1.0.3", state: "unknown" }, newer: false },
  ];
  // Sounds: a stand-in for WebAudio that counts what plays, as
  // window.__sfx = [{ at, gain }], so a check can see one sound per action,
  // and Big Picture's music (27-bp-music.js) as window.__music, the notes
  // started, and window.__musicGain, its volume now.
  window.__sfx = []; window.__music = 0;
  const param = (v) => ({ value: v, setValueAtTime(x) { this.value = x; }, linearRampToValueAtTime(x) { this.value = x; }, exponentialRampToValueAtTime() {}, setTargetAtTime(x) { this.value = x; }, cancelScheduledValues() {} });
  const node = (extra) => Object.assign({ connect(n) { return n; } }, extra);
  window.AudioContext = class {
    constructor() { this.state = "running"; this.destination = {}; this.sampleRate = 8000; this.t0 = performance.now(); }
    get currentTime() { return (performance.now() - this.t0) / 1000; }
    resume() { return Promise.resolve(); }
    createGain() { return node({ gain: param(1) }); }
    createOscillator() { return node({ type: "sine", frequency: param(440), detune: param(0), start() { window.__music++; }, stop() {} }); }
    createBiquadFilter() { return node({ type: "lowpass", frequency: param(350), Q: param(1) }); }
    createConvolver() { return node({ buffer: null }); }
    createDelay() { return node({ delayTime: param(0) }); }
    createBuffer(ch, len) { const d = Array.from({ length: ch }, () => new Float32Array(len)); return { getChannelData: (c) => d[c] }; }
    decodeAudioData() { return Promise.resolve({}); }
    createBufferSource() {
      const src = { playbackRate: { value: 1 }, g: null, connect(n) { src.g = n; return n; }, start() { window.__sfx.push({ at: Math.round(performance.now()), gain: src.g && src.g.gain.value }); } };
      return src;
    }
  };
  const ART = window.__ART || {};
  // ?art=bright: a near-white hero for Baldur's Gate 3, our own gradient, to check text over light art.
  if (q.get("art") === "bright") ART["1086940-hero"] = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="620"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="oklch(0.97 0 0)"/><stop offset="1" stop-color="oklch(0.9 0.02 240)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>');
  // ?art=missing: no game has any art. ?art=partial: Hollow Tale has only
  // wide art, Onimusha only a logo, and Phantom Blade Zero a cover of the user's own.
  const ARTQ = q.get("art");
  const art = (id, k) => (ARTQ === "missing" ? "" : ART[id + "-" + k] || "");
  // Custom art (ps_setCustomArt): "<Library key>:<kind>" -> data: URL. The
  // picture is our own, drawn here.
  const MINE = "data:image/svg+xml;base64," + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="oklch(0.42 0.09 160)"/><stop offset="1" stop-color="oklch(0.18 0.04 250)"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="300" cy="330" r="150" fill="oklch(0.85 0.08 90)" opacity=".85"/><path d="M0 700 200 520 330 640 450 540 600 680V900H0z" fill="oklch(0.12 0.02 250)"/></svg>');
  const CUSTOM = ARTQ === "partial" ? { "dir:d:\\games\\phantom blade zero:cover": MINE } : {};
  const customIndex = () => {
    const out = {};
    Object.keys(CUSTOM).forEach((k) => { const i = k.lastIndexOf(":"), key = k.slice(0, i), kind = k.slice(i + 1); (out[key] = out[key] || {})[kind] = `custom-${kind}.png`; });
    return out;
  };

  const PLAYERS = [
    { id: "p1", name: "Alex", color: "#6C9BD2" },
    { id: "p2", name: "Sam", color: "#D9738E" },
    { id: "p3", name: "Robin", color: "#5FB49C" },
    { id: "p4", name: "Jules", color: "#C9A35F" },
    { id: "p5", name: "Noor", color: "#9C88D0" },
    { id: "p6", name: "Theo", color: "#D98A5F" },
  ].slice(0, P);
  // ?anon=1: "Player 1", "Player 2" and so on, for screenshots made public
  // (the website), with nobody's name in them.
  const ANON = q.get("anon") === "1";
  if (ANON) PLAYERS.forEach((p, i) => { p.name = "Player " + (i + 1); });
  // ?runs=1: two runs of the first profile in Baldur's Gate 3 ("Hardcore",
  // "100%"); ?runs=many: eight there, and two of the second profile's.
  // Runs are per game (Player.Game): Counter-Strike 2 gets none (noRuns).
  if (q.get("runs") === "1" || q.get("runs") === "many") PLAYERS.push({ id: "r1", name: "Hardcore", color: "#6C9BD2", of: "p1", game: "bg3" }, { id: "r2", name: "100%", color: "#6C9BD2", of: "p1", game: "bg3" });
  if (q.get("runs") === "many") {
    ["Honour mode", "Dark Urge", "Durge evil", "Speedrun", "Co-op with Sam", "Tav bard"].forEach((n, i) => PLAYERS.push({ id: "r" + (i + 3), name: n, color: "#6C9BD2", of: "p1", game: "bg3" }));
    if (PLAYERS[1] && !PLAYERS[1].of) PLAYERS.push({ id: "rs1", name: "Tactician", color: PLAYERS[1].color, of: PLAYERS[1].id, game: "bg3" }, { id: "rs2", name: "Karlach only", color: PLAYERS[1].color, of: PLAYERS[1].id, game: "bg3" });
  }
  // ?plugins=1: one plugin of each kind (core/plugins.go), with an older
  // version of the theme kept for Roll back; RetroArch playlists is signed.
  // Install from file then offers its 1.3.0 signed with another key.
  // &theme=1: the first profile chose the theme, so it shows.
  const PLUGINS = q.get("plugins") === "1";
  const PLUGIN_LIST = PLUGINS ? [
    { id: "retroarch", name: "RetroArch playlists", version: "1.2.0", author: "Lena M.", description: "Every game in your RetroArch playlists, in the Library.", provides: ["sources"], on: true, key: "1A2B 3C4D 5E6F 7A8B" },
    { id: "emu-saves", name: "Emulator save locations", version: "0.4.1", author: "Saves club", description: "Where common emulators keep saves and memory cards.", provides: ["saves"], on: true },
    { id: "retro-info", name: "Retro game details", version: "2.0.0", author: "Lena M.", description: "Summaries, developers and release years for older games.", provides: ["metadata"], on: false },
    { id: "deep-sea", name: "Deep sea", version: "1.1.0", author: "Ana P.", description: "Dark blue grounds with a cyan accent.", provides: ["theme"], on: true, older: "1.0.0" },
  ] : [];
  // &sources=1|empty|error: a made-up script plugin, allowed
  // and running, with its Settings page (one good source, one that failed,
  // one off); empty has none yet; with plugins=1 alone it's installed but
  // not allowed, so its switch asks first.
  const SRC = q.get("sources");
  if (PLUGINS || SRC) PLUGIN_LIST.push({ id: "update-notices", name: "Update notices", version: "0.1.0", author: "Sam K.", provides: ["script"], on: !!SRC, granted: !!SRC,
    description: "Reads update notices from addresses you add (JSON) and tells you when one names a newer version of a game you have. It comes with none.",
    asks: ["Run its own script inside Lootnest, and keep its own data there", "Go online, to any address it or you give it", "Read the list of your games: their names, folders and versions",
      "Offer updates for your games, download them, and replace a game's folder once you say yes", "Show notices"] });
  const srcForm = (title, okLabel, s) => ({ title, ok: okLabel, fields: [{ id: "url", label: "Address of the JSON file", type: "url", value: s ? s.sub : "", placeholder: "https://" },
    { id: "name", label: "Name", type: "text", value: s ? s.title : "", placeholder: "Leave empty to use the source's own", max: 60 }] });
  const srcActs = (name) => [{ id: "refresh", label: "Refresh" }, { id: "edit", label: "Edit", form: "edit:x" }, { id: "remove", label: "Remove", confirm: { title: `Remove ${name}?`, body: "Its list goes from Lootnest. Games you have stay as they are.", ok: "Remove" } }];
  const SRC_ROWS = SRC === "empty" ? [] : [
    { id: "s1", title: "Studio builds", sub: "https://builds.example.org/feed.json", lamp: "on", tags: ["128 entries", "JSON"], note: "Refreshed 12 min ago", toggle: { on: true }, actions: srcActs("Studio builds") },
    { id: "s2", title: "Community patches", sub: "http://patches.example.net/list.json", lamp: SRC === "error" ? "bad" : "warn", tags: ["2,431 entries", "JSON"], note: "Refreshed 3 h ago",
      warn: "14 entries couldn't be read and were left out. Its address isn't https, so what it lists can be changed on the way", error: SRC === "error" ? "Its site answered 503" : "", toggle: { on: true }, actions: srcActs("Community patches") },
    { id: "s3", title: "Old mirror", sub: "https://mirror.example.com/games.json", lamp: "off", tags: ["52 entries", "JSON"], note: "Refreshed 9 days ago", toggle: { on: false }, actions: srcActs("Old mirror") },
  ];
  let srcNotice = SRC !== "empty";
  const srcView = () => ({ sections: [
    { title: "Your sources", actions: [srcNotice ? { id: "add", label: "Add a source", kind: "primary", form: "add" } : { id: "notice", label: "Add a source", kind: "primary", confirm: { title: "Sources are yours to choose",
      body: "Lootnest comes with no sources and doesn't check what a source lists. What you add, what you download from it, and whether you may under the law and the publisher's terms, is up to you.", ok: "I understand" } },
      ...(SRC_ROWS.length ? [{ id: "refresh-all", label: "Refresh all" }] : [])], rows: SRC_ROWS, empty: "No sources yet. Lootnest comes with none." },
    { title: "Refresh", rows: [{ id: "hours", title: "Look for new entries", select: { value: "6", options: [1, 3, 6, 12, 24, 0].map((h) => ({ value: String(h), label: h ? `Every ${h === 1 ? "hour" : h + " hours"}` : "Only when I ask" })) } }] }],
    forms: { add: srcForm("Add a source", "Add"), "edit:x": srcForm("Edit the source", "Save", SRC_ROWS[0]) } });
  const offerActs = [{ id: "update", label: "Update" }, { id: "ignore-version", label: "Ignore this version" }, { id: "ignore-source", label: "Ignore this source for this game" }];
  const SRC_OFFERS = SRC === "1" || SRC === "error" ? [
    { plugin: "update-notices", pluginName: "Update notices", id: "s1.a1", game: "dir:d:\\games\\onimusha", key: "found:dir:d:\\games\\onimusha", name: "Onimusha: Way of the Sword",
      title: "Onimusha: Way of the Sword 1.0.3", version: "1.0.3", have: "1.0.1", source: "Studio builds", size: 48533130445, date: "2026-11-12T10:00:00.000Z", actions: offerActs },
    { plugin: "update-notices", pluginName: "Update notices", id: "s2.b7", game: "dir:d:\\games\\phantom blade zero", key: "found:dir:d:\\games\\phantom blade zero", name: "Phantom Blade Zero",
      title: "Phantom Blade Zero Build 16251443", version: "Build 16251443", have: "", source: "Community patches", size: 2147483648, date: "2026-11-15T08:30:00.000Z", actions: offerActs },
  ] : [];
  // &srcupd=download|paused|ready|apply|kept|failed|hand: an update the plugin started for Onimusha, at that step.
  const SRCUPD = q.get("srcupd");
  const srcJob = (o) => Object.assign({ id: "j1", key: "dir:d:\\games\\onimusha", updKey: "found:dir:d:\\games\\onimusha", name: "Onimusha: Way of the Sword", plugin: "update-notices", offer: "s1.a1",
    title: "Onimusha: Way of the Sword 1.0.3", version: "1.0.3", source: "Studio builds", done: 0, total: 0, speed: 0, eta: 0, paused: false, started: new Date().toISOString() }, o);
  const SRC_JOBS = !SRCUPD ? [] : [srcJob({
    download: { phase: "download", done: 17.4 * 2 ** 30, total: 45.2 * 2 ** 30, speed: 23 * 2 ** 20, eta: 1240 },
    paused: { phase: "download", done: 17.4 * 2 ** 30, total: 45.2 * 2 ** 30, paused: true },
    ready: { phase: "ready" },
    hand: { phase: "hand", kind: "installer", path: "D:\\Games\\Onimusha.lootnest-new\\dl\\setup.exe" },
    apply: { phase: "apply", step: "Replacing the game's folder" },
    kept: { phase: "kept", old: "D:\\Games\\Onimusha.lootnest-old" },
    failed: { phase: "failed", error: "Moving the new build into place failed: the disk is full. The game is as it was." },
    compare: { mode: "delta", phase: "fetch", step: "compare", count: 2140, of: 5312, done: 6.2 * 2 ** 20 },
    fetch: { mode: "delta", phase: "fetch", step: "fetch", count: 37, of: 112, done: 1.9 * 2 ** 30, total: 45.2 * 2 ** 30, speed: 31 * 2 ** 20 },
    fetchpaused: { mode: "delta", phase: "fetch", paused: true, done: 1.9 * 2 ** 30 },
    deltaready: { mode: "delta", phase: "ready" },
    deltakept: { mode: "delta", phase: "kept", old: "D:\\Games\\Onimusha.lootnest-old" },
  }[SRCUPD] || { phase: "download" })];
  const PLUGIN_PAGES = () => PLUGIN_LIST.some((p) => p.id === "update-notices" && p.on && p.granted) ? [{ plugin: "update-notices", name: "Update notices", id: "sources", title: "Sources" }] : [];
  const THEMES = PLUGINS ? { "deep-sea": { name: "Deep sea", tokens: { "--bg-well": "#0a1019", "--bg-ground": "#0d1520", "--bg-surface": "#152131", "--bg-raised": "#1b2a3d", "--bg-active": "#22344a",
    "--accent": "oklch(0.70 0.15 220)", "--accent-hover": "oklch(0.76 0.14 220)", "--fg-on-accent": "#0d1520" } } } : {};
  if (PLUGINS && q.get("theme") === "1") PLAYERS[0].theme = "deep-sea";
  // &theme=ln-arcade or ln-contrast: the first profile chose a built-in theme.
  if (/^ln-/.test(q.get("theme") || "")) PLAYERS[0].theme = q.get("theme");
  const ids = PLAYERS.map((p) => p.id);
  const some = (n) => ids.slice(0, Math.min(n, ids.length));

  // The 13 games. Three have profiles (config games), ten are scan results.
  const steamGame = (id, name, appId, proc, players) => ({
    id, name, processName: proc, launch: { type: "steam", appId },
    paths: [{ id: "d1", path: `{STEAMUSER}\\${appId}\\local\\cfg` }], playerArgs: {}, _players: players,
  });
  let games = [
    steamGame("cs2", "Counter-Strike 2", 730, "cs2", some(2)),
    steamGame("ittakestwo", "It Takes Two", 1426210, "ItTakesTwo", some(2)),
    steamGame("bg3", "Baldur's Gate 3", 1086940, "bg3", some(6)),
  ];
  let found = [
    { key: "steam:1091500", name: "Cyberpunk 2077", source: "steam", appId: 1091500, ready: true },
    { key: "steam:413150", name: "Stardew Valley", source: "steam", appId: 413150, ready: true },
    { key: "steam:250900", name: "The Binding of Isaac: Rebirth", source: "steam", appId: 250900, ready: true },
    { key: "steam:1326470", name: "Sons Of The Forest", source: "steam", appId: 1326470, _art: 242760 }, // mismatched art
    { key: "dir:c:\\games\\hades ii", name: "Hades II", source: "epic", exe: "C:\\Games\\Hades II\\Hades2.exe", _art: 1145350 },
    { key: "dir:c:\\gog games\\hollow knight", name: "Hollow Knight", source: "gog", exe: "C:\\GOG Games\\Hollow Knight\\hollow_knight.exe", _art: 367520 },
    { key: "dir:c:\\xboxgames\\forza horizon 5", name: "Forza Horizon 5", source: "xbox", exe: "", uri: "shell:AppsFolder\\x_8wekyb3d8bbwe!Game", _art: 1551360 },
    { key: "dir:d:\\games\\gtav", name: "Grand Theft Auto V", source: "rockstar", exe: "D:\\Games\\GTAV\\GTA5.exe", _art: 271590 },
    { key: "dir:d:\\games\\phantom blade zero", name: "Phantom Blade Zero", source: "folder", exe: "D:\\Games\\Phantom Blade Zero\\PBZ.exe" }, // no art
    { key: "dir:d:\\games\\hydra\\hollow tale", name: "Hollow Tale", source: "hydra", steamId: 777, exe: "D:\\Games\\Hydra\\Hollow Tale\\HollowTale.exe", ...(ARTQ === "partial" ? { _art: 413150, _only: "hero" } : {}) }, // no art (?art=partial: wide art only)
    { key: "dir:d:\\games\\onimusha", name: "Onimusha: Way of the Sword", source: "added", added: true, exe: "D:\\Games\\Onimusha\\Onimusha.exe", ...(ARTQ === "partial" ? { _art: 1086940, _only: "logo" } : {}) }, // no art (?art=partial: a logo only)
    // The same game from two stores (core.GroupCopies): two Steam and Epic pairs, and GOG with a folder copy.
    { key: "steam:1145350", name: "Hades II", source: "steam", appId: 1145350, ready: true },
    { key: "dir:c:\\epic games\\cyberpunk 2077", name: "Cyberpunk 2077", source: "epic", exe: "C:\\Epic Games\\Cyberpunk 2077\\bin\\x64\\Cyberpunk2077.exe", _art: 1091500 },
    { key: "dir:d:\\games\\hollow knight", name: "Hollow Knight", source: "folder", exe: "D:\\Games\\Hollow Knight\\hollow_knight.exe", _art: 367520 },
  ];
  // As core.GroupCopies would group them; ps_separateCopies takes one out.
  let GROUPS = [
    { key: "steam:1145350", keys: ["steam:1145350", "dir:c:\\games\\hades ii"], primary: "dir:c:\\games\\hades ii" },
    { key: "steam:1091500", keys: ["steam:1091500", "dir:c:\\epic games\\cyberpunk 2077"], primary: "steam:1091500" },
    { key: "name:hollowknight", keys: ["dir:c:\\gog games\\hollow knight", "dir:d:\\games\\hollow knight"], primary: "dir:c:\\gog games\\hollow knight" },
  ];
  const SEPARATE = new Set();
  // As core.StoreActions, without install (they're installed).
  const ACTS = () => Object.fromEntries(found.map((f) => [f.key, f.source === "steam" ? ["uninstall", "verify"] : f.source === "gog" ? ["open"] : f.source === "epic" ? ["uninstall"]
    : ["xbox", "ea", "riot", "rockstar", "amazon"].includes(f.source) ? ["uninstall"] : []]).filter((e) => e[1].length));
  // Owned in a store (core.SteamOwned, core.EpicOwned); the installed ones are left out, as in apiOwnedGames.
  const OWNED = [
    { key: "owned:steam:1245620", name: "Elden Ring", source: "steam", appId: 1245620 },
    { key: "owned:steam:620", name: "Portal 2", source: "steam", appId: 620 },
    { key: "owned:steam:367520", name: "Hollow Knight", source: "steam", appId: 367520 },
    { key: "owned:steam:1551360", name: "Forza Horizon 5", source: "steam", appId: 1551360 },
    { key: "owned:epic:Calluna", name: "Control", source: "epic", storeId: "calluna%3Aitem%3ACalluna" },
  ];
  // ?itch=1: an itch.io account with three games not installed (the first
  // with two downloads), and Onimusha installed from it, with an update out.
  // ?itch=1&itchrun=hold: an install or update stops part way through its download.
  // ?itch=out: the same records, disconnected. Moss Lane is up to date.
  const ITCH = ["1", "out"].includes(q.get("itch")), ITCH_OUT = q.get("itch") === "out", ITCH_HOLD = q.get("itchrun") === "hold", ITCH_KEY = "dir:d:\\games\\onimusha";
  const plate = (a, b, w = 630, h = 500) => "data:image/svg+xml;base64," + btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const ITCH_OWNED = [
    { key: "owned:itch:101", name: "Lantern Keeper", source: "itch", storeId: "101", keyId: 9001, cover: plate("oklch(0.55 0.12 60)", "oklch(0.25 0.05 280)") },
    { key: "owned:itch:102", name: "Paper Tides", source: "itch", storeId: "102", keyId: 9002, cover: plate("oklch(0.6 0.09 200)", "oklch(0.3 0.06 240)") },
    { key: "owned:itch:103", name: "Northern Signal", source: "itch", storeId: "103", keyId: 9003 },
  ];
  const ITCH_UPS = {
    101: [{ id: 501, filename: "lantern-keeper-win64.zip", displayName: "Lantern Keeper for Windows (64-bit)", size: 812e6, type: "default", windows: true, userVersion: "1.4.2", kind: "archive" },
      { id: 502, filename: "lantern-keeper-demo.zip", displayName: "Demo", size: 240e6, type: "default", windows: true, demo: true, kind: "archive" }],
    102: [{ id: 503, filename: "PaperTidesSetup.exe", size: 1.6e9, type: "default", windows: true, kind: "installer" }],
    103: [{ id: 504, filename: "northern-signal.7z", size: 3.1e9, type: "default", windows: true, userVersion: "0.9", kind: "archive" }],
  };
  // Fake progress for an install or update: a download, then its other steps.
  function itchRun(key, steps, done) {
    let t = 0;
    const total = 812e6;
    [0.12, 0.38, 0.64, 0.9, 1].forEach((f) => { if (!ITCH_HOLD || f < 0.5) setTimeout(() => emit({ type: "itchProgress", key, stage: "download", done: f * total, total }, 0), (t += 300)); });
    if (ITCH_HOLD) return;
    steps.forEach((s) => setTimeout(() => emit({ type: "itchProgress", key, stage: s, done: 0, total: 0 }, 0), (t += 500)));
    setTimeout(() => emit(done, 0), (t += 500));
  }
  // ?gog=1: signed in to GOG with three games not installed (the second in
  // two languages, the third in three files), and Hollow Knight installed
  // from it, with an update out. ?gog=1&gogrun=hold: a download stops part way.
  // ?gog=out: the same records, signed out. Cinder Vale was never checked.
  const GOG = ["1", "out"].includes(q.get("gog")), GOG_OUT = q.get("gog") === "out", GOG_HOLD = q.get("gogrun") === "hold", GOG_KEY = "dir:c:\\gog games\\hollow knight";
  const GOG_OWNED = [
    { key: "owned:gog:1207664643", name: "Ember Archive", source: "gog", storeId: "1207664643", hero: plate("oklch(0.5 0.13 30)", "oklch(0.22 0.04 300)", 392, 220) },
    { key: "owned:gog:1207664644", name: "Saltmarsh Run", source: "gog", storeId: "1207664644", hero: plate("oklch(0.58 0.08 160)", "oklch(0.26 0.05 220)", 392, 220) },
    { key: "owned:gog:1207664645", name: "The Long Field", source: "gog", storeId: "1207664645" },
  ];
  const gogIn = (id, language, languageName, version, sizes) => ({ id, language, languageName, version, size: sizes.reduce((a, b) => a + b, 0), files: sizes.map((size, i) => ({ id: id.replace(/\d$/, i), size })) });
  const GOG_INS = {
    1207664643: [gogIn("en1installer0", "en", "English", "2.1.4", [1.9e9])],
    1207664644: [gogIn("en1installer0", "en", "English", "1.0.7", [3.2e9]), gogIn("de1installer0", "de", "Deutsch", "1.0.7", [3.2e9])],
    1207664645: [gogIn("en1installer0", "en", "English", "1.12 (gog-4)", [1.1e6, 4.2e9, 4.2e9])],
  };
  // Fake progress for a GOG install or update: each file, then its other steps.
  function gogRun(key, files, steps, done) {
    let t = 0;
    const total = files.reduce((a, f) => a + f.size, 0);
    let before = 0;
    files.forEach((f, i) => {
      [0.3, 0.7, 1].forEach((x) => { const at = before + f.size * x; if (!GOG_HOLD || i < files.length - 1 || x < 0.5) setTimeout(() => emit({ type: "gogProgress", key, stage: "download", done: at, total, file: i + 1, files: files.length }, 0), (t += 300)); });
      before += f.size;
    });
    if (GOG_HOLD) return;
    steps.forEach((st) => setTimeout(() => emit({ type: "gogProgress", key, stage: st, done: 0, total: 0, file: 0, files: 0 }, 0), (t += 500)));
    setTimeout(() => emit(done, 0), (t += 500));
  }
  const gogRecs = () => ({ [GOG_KEY]: { version: "1.5.68", checkedAt: iso(2 * h), game: "" }, "dir:c:\\gog games\\cinder vale": { version: "2.0.3", checkedAt: "0001-01-01T00:00:00Z", game: "" } });
  const itchRecs = () => ({ [ITCH_KEY]: { version: "1.2.0", checkedAt: iso(3 * h), game: "" }, "dir:d:\\games\\itch\\moss lane": { version: "0.8.1", checkedAt: iso(h), game: "" } });
  if (ITCH) found.push({ key: "dir:d:\\games\\itch\\moss lane", name: "Moss Lane", source: "folder", exe: "D:\\Games\\itch\\Moss Lane\\MossLane.exe" });
  if (PLUGINS) found.push({ key: "dir:d:\\emulators\\retroarch", name: "Super Metroid", source: "plugin:retroarch", sourceName: "RetroArch", exe: "D:\\Emulators\\RetroArch\\retroarch.exe" });
  if (GOG) found.push({ key: "dir:c:\\gog games\\cinder vale", name: "Cinder Vale", source: "gog", exe: "C:\\GOG Games\\Cinder Vale\\CinderVale.exe" });
  if (N === "0") { games = []; found = []; GROUPS = []; }
  if (N === "400") {
    const pool = [730, 1091500, 1426210, 413150, 367520, 1086940, 1145350, 1551360, 271590, 250900, 0, 0];
    const words = ["Iron", "Hollow", "Neon", "Last", "Crimson", "Quiet", "Broken", "Wild", "Northern", "Paper", "Deep", "Silver"];
    const nouns = ["Harbor", "Kingdom", "Signal", "Orchard", "Frontier", "Engine", "Garden", "Tides", "Circuit", "Lantern"];
    for (let i = 0; i < 390; i++) {
      const name = `${words[i % words.length]} ${nouns[(i * 7) % nouns.length]}${i % 9 === 0 ? ": The Long Way Back Home Edition" : i % 4 === 0 ? " " + (i % 5 + 2) : ""}`;
      found.push({ key: "dir:x\\" + i, name, source: ["steam", "epic", "gog", "folder", "xbox"][i % 5], exe: "x.exe", _art: pool[i % pool.length] });
    }
  }
  found.forEach((f) => { f.dir = f.dir || "D:\\Games\\" + f.name; f.paths = f.paths || []; f.suggestions = []; f.processName = f.processName || "game"; });

  const active = {}, profiles = {}, recent = {}, playtime = {}, shelf = {}, steamTime = {};
  games.forEach((g, i) => {
    profiles[g.id] = g._players;
    active[g.id] = g._players[g._players.length > 1 ? 1 : 0];
    // The last player, plus each player's own last time (players).
    const last = g._players[i % g._players.length];
    recent["game:" + g.id] = { at: iso((i + 1) * 5 * h), player: last,
      players: Object.fromEntries(g._players.map((p, j) => [p, iso((i + 1) * 5 * h + (p === last ? 0 : (j + 1) * 26 * h))])) };
    playtime["game:" + g.id] = Object.fromEntries(g._players.map((p, j) => [p, (j + 1) * (i + 2) * 11 * h / 1000]));
    delete g._players;
  });
  recent["steam:1091500"] = { at: iso(2 * d), player: "p1" };
  recent["dir:c:\\games\\hades ii"] = { at: iso(3 * d), player: "p1" };
  playtime["steam:1145350"] = { p1: 12 * 3600 }; playtime["dir:c:\\games\\hades ii"] = { p1: 7.5 * 3600 };
  playtime["dir:c:\\epic games\\cyberpunk 2077"] = { p1: 16 * 3600 };
  recent["dir:d:\\games\\onimusha"] = { at: iso(43 * 60e3) };
  recent["steam:413150"] = { at: iso(9 * d) };
  // ?fresh=1: a PC where nothing was played with Lootnest yet (a friend's).
  if (q.get("fresh")) Object.keys(recent).forEach((k) => delete recent[k]);
  if (ARTQ === "partial") recent["dir:d:\\games\\phantom blade zero"] = { at: iso(20 * 60e3) }; // on the shelves, wide art made from its cover
  // Games without profiles: their time from the session log (libraryTime).
  const libraryTime = { "dir:d:\\games\\onimusha": 67 * 60 + 4 * 60, "dir:d:\\games\\phantom blade zero": 9 * 3600 };
  steamTime["steam:1091500"] = 84 * 3600; steamTime["game:cs2"] = 412 * 3600; steamTime["steam:250900"] = 133 * 3600;
  shelf.p1 = { "game:cs2": { status: "playing", rating: 4, updated: iso(d) }, "steam:1091500": { status: "playing", updated: iso(2 * d) }, "game:ittakestwo": { status: "finished", rating: 5, note: "Best co-op game", updated: iso(20 * d) } };
  const sessions = STATE === "playing" && games[0] ? [{ gameId: "cs2", playerId: ids[ids.length > 1 ? 1 : 0], phase: "playing", since: iso(40 * 60e3) }] : [];
  const days = {};
  // Most of a year, across a few games, for the profile page and the recap.
  const dayGames = ["game:cs2", "game:bg3", "game:bg3", "steam:1091500", "game:ittakestwo", "steam:413150", "game:bg3"];
  for (let i = 0; i < 300; i++) if (Math.sin(i * 1.7) > 0.2) { const t = new Date(now - i * d); days[t.toISOString().slice(0, 10)] = { [dayGames[(i * 5) % dayGames.length]]: Math.round(Math.abs(Math.sin(i)) * 9000) + 1200 }; }

  const settings = {
    startMinimized: false, closeToTray: true, hideWhilePlaying: true, watchOutsideLaunches: true, notifications: true,
    backupsToKeep: 10, startTimeoutSeconds: 180, steamAccountId: "", autoSteamHooks: true, downloadCovers: true, checkUpdates: true,
    gameNews: true, autoInstallUpdates: true, updatesAsked: true, gameSaves: CLOUD, saveDb: CLOUD, findGames: q.get("find") !== "0",
    gameDetails: q.get("details") !== "0", // ?details=0: Game details off
    nexusMods: !!q.get("nexus"), // ?nexus=1: Nexus Mods on (68-nexus.js)
    hardwareReviews: q.has("peers"),
    backupDir: CLOUD ? "C:\\Users\\cris\\OneDrive" : "", backupAuto: CLOUD, backupKeep: 5, cloudSync: CLOUD,
    itchUser: ITCH && !ITCH_OUT ? "player1" : "",
    gogUser: GOG && !GOG_OUT ? "player1" : "",
  };
  // As core.WithOffsets: each profile's correction on top, never below 0.
  const withOffsets = () => {
    const out = JSON.parse(JSON.stringify(playtime));
    Object.entries(shelf).forEach(([pid, gs]) => Object.entries(gs).forEach(([k, e]) => { if (e.offset) { out[k] = out[k] || {}; out[k][pid] = Math.max(0, (out[k][pid] || 0) + e.offset); } }));
    return out;
  };
  let FIRSTP = FIRST && [{ id: "p1", name: "Cris", color: "#6C9BD2" }]; // until Continue saves it
  const state = () => ({
    version: "1.45.0", stage: "beta", safe: q.get("safe") === "1", platform: q.get("linux") === "1" ? "linux" : "windows", firstRun: FIRST, loadError: STATE === "error" ? "config.json was unreadable and was renamed to config.json.broken: unexpected end of JSON input" : "",
    config: { version: 2, players: FIRSTP || PLAYERS, games: FIRST ? [] : games, settings, libraryPrefs: {}, addedGames: [], ignoredFound: Object.keys(HIDDEN), tags: TAGS, tagOrder: TAGORDER, offline: OFFLINE, launchOpts: LAUNCH, views: VIEWS },
    conflicts: CALM ? {} : { cs2: { at: iso(2 * h), player: "p1", files: ["{STEAMUSER}/730/local/cfg/config.cfg"] } },
    active, sessions, profiles, steam: { found: true, path: "C:\\Program Files (x86)\\Steam", accounts: ["cristian_d"], accountInUse: "cristian_d" },
    autostart: true, dataDir: "C:\\Users\\cris\\AppData\\Local\\Lootnest", colors: ["#6C9BD2", "#D9738E", "#5FB49C", "#C9A35F", "#9C88D0", "#D98A5F"],
    sources: { cs2: "steam", ittakestwo: "steam", bg3: "steam" }, recent, playtime: withOffsets(), steamTime, libraryTime, avatars: {}, banners: {}, shelf,
    customArt: customIndex(), themes: THEMES, pluginPages: PLUGIN_PAGES(), pluginMeta: PLUGIN_LIST.some((x) => x.on && x.provides.includes("metadata")),
    noRuns: { cs2: "a competitive game" },
    activity: { days: { p1: days }, longest: { p1: { key: "game:cs2", seconds: 6 * 3600, at: iso(30 * d) } }, sessions: { p1: 142 } },
  });

  // ?fps=ask|update|reader|ok|exclusive|on: the FPS counter (app/fps.go).
  let FPS_ACCESS = ({ ask: "ask", update: "update" })[q.get("fps")] || "ok";
  let FPS_READER = ["reader", "update"].includes(q.get("fps"));
  if (q.get("fps") === "on") settings.fpsCounter = true;
  // ?batt=1|saver: batteries for ?pad=ds5,ds5b,xbox (the first low, the second charging); saver: the first's saver on.
  const BATT = q.get("batt") ? [
    { id: "bthenum\\vid_054c&pid_0ce6\\0", name: "Mihai's", percent: 15, level: "", charging: false, full: false, wired: false, saver: q.get("batt") === "saver" },
    { id: "usb\\vid_054c&pid_0ce6\\1", name: "DualSense", percent: 45, level: "", charging: true, full: false, wired: false, saver: false },
    { id: "xinput:2", name: "Xbox controller 2", percent: 55, level: "medium", charging: false, full: false, wired: false, saver: false },
  ] : [];
  if (BATT.length) setTimeout(() => window.__ps && window.__ps({ type: "padBattery", pads: BATT }), 300);
  // ?padnames=1: the first pad is named.
  const PAD_NAMES = q.get("padnames") ? { "bthenum\\vid_054c&pid_0ce6\\0": "Mihai's" } : {};
  if (["1", "2"].includes(q.get("padx"))) settings.padAsXbox = true; // ?padx=1|2: PlayStation pads as Xbox ones (2: two DualSenses)
  const fpsStub = () => ({ on: !!settings.fpsCounter, corner: settings.fpsCorner || "tl", access: FPS_ACCESS, reader: FPS_READER, exclusive: q.get("fps") === "exclusive" ? "Elden Ring" : "" });

  // ?kept=1: Hollow Tale (from Hydra) is kept offline.
  const OFFLINE = q.get("kept") ? { "dir:d:\\games\\hydra\\hollow tale": ["D:\\Games\\Hydra\\Hollow Tale\\HollowTale.exe", "D:\\Games\\Hydra\\Hollow Tale\\Crash.exe"] } : {};
  // Saved Library views (core.LibraryView), as core/views.go keeps them.
  const VIEWS = [{ name: "Co-op on the couch", collection: "Co-op", sort: "recent" }];
  const retagViews = (from, to) => VIEWS.forEach((v) => { if ((v.collection || "").toLowerCase() === from.toLowerCase()) v.collection = to; });
  const viewAt = (n) => VIEWS.findIndex((v) => v.name.toLowerCase() === String(n).trim().toLowerCase());
  const saveView = (v, old) => {
    v = { ...v, name: String(v.name || "").trim().replace(/\s+/g, " ") };
    if (!v.name) return Promise.reject("Give the view a name.");
    const at = viewAt(v.name), i = old ? viewAt(old) : -1;
    if (old && i < 0) return Promise.reject("That view doesn't exist.");
    if (at >= 0 && at !== i) return Promise.reject(`A view called ${VIEWS[at].name} already exists.`);
    if (i >= 0) VIEWS[i] = v;
    else if (VIEWS.length >= 20) return Promise.reject("Lootnest keeps up to 20 views.");
    else VIEWS.push(v);
    return ok();
  };
  const GONE = {}; // hidden from the Library: back on Undo
  // Launch options (core.LaunchOptions), by Library key: Phantom Blade Zero closes Discord and starts OBS first.
  const LAUNCH = { "dir:d:\\games\\phantom blade zero": { workDir: "D:\\Games\\Phantom Blade Zero\\Binaries\\Win64", closeApps: [{ name: "Discord.exe", force: true }, { name: "chrome.exe" }],
    startBefore: [{ path: "C:\\Program Files\\obs-studio\\bin\\64bit\\obs64.exe", args: "--startreplaybuffer --minimize-to-tray" }], reopenClosed: true } };
  const DETEDITS = {};
  const COPYNAMES = {};
  const detailsEv = (key) => {
    // A folder game's Steam id is known only to Lootnest (found by name):
    // Phantom Blade Zero's stands in with It Takes Two's requirements.
    const appId = key === "game:bg3" ? 1086940 : key === "game:cs2" ? 730 : key === "game:ittakestwo" ? 1426210 : key === "dir:d:\\games\\phantom blade zero" ? 1426210 : ((found.find((f) => f.key === key) || {}).appId || 0);
    const e = DETEDITS[key];
    let det = null;
    if (appId === 1086940) det = {
      summary: "Gather your party and return to the Forgotten Realms in a tale of fellowship and betrayal, sacrifice and survival, and the lure of absolute power. Mysterious abilities are awakening inside you, drawn from a mind flayer parasite planted in your brain. Resist, and turn darkness against itself. Or embrace corruption, and become ultimate evil.",
      genres: ["Adventure", "RPG", "Strategy"], developers: ["Larian Studios"], publishers: ["Larian Studios"], released: "3 Aug, 2023",
      screenshots: [1086940, 1091500, 1145350, 1426210, 1551360, 367520, 413150, 271590].map((id) => ({ thumb: art(id, "hero"), full: art(id, "hero") })),
      // The harness has no network: trailers show their picture only.
      movies: [{ name: "Launch Trailer", thumb: art(1086940, "hero"), hls: "https://video.akamai.steamstatic.com/store_trailers/1/hls_264_master.m3u8", highlight: true },
        { name: "Patch 7 Trailer", thumb: art(1091500, "hero"), hls: "https://video.akamai.steamstatic.com/store_trailers/2/hls_264_master.m3u8" }],
      reviewScore: "Overwhelmingly Positive", reviewPercent: 96, reviewCount: 612345, metacritic: 96, storeUrl: "https://store.steampowered.com/app/1086940/", fetched: iso(4 * d), controller: "full", pads: ["playstation"],
    };
    else if (appId) det = { summary: "A short summary of the game from the Steam store.", genres: ["Action"], developers: ["A studio"], publishers: ["A publisher"], released: "1 Jan, 2020",
      reviewScore: "Very Positive", reviewPercent: 92, reviewCount: 12345, storeUrl: `https://store.steampowered.com/app/${appId}/`, fetched: iso(d), controller: "partial" };
    if (e) {
      det = Object.assign({}, det || {});
      if (e.summary !== undefined) det.summary = e.summary;
      if (e.developer !== undefined) det.developers = [e.developer];
      if (e.publisher !== undefined) det.publishers = [e.publisher];
      if (e.released !== undefined) det.released = e.released;
      if (e.genres) det.genres = e.genres.map((g) => g.trim()).filter(Boolean);
      if (e.controller) det.controller = e.controller;
      if (e.controller === "none") delete det.pads;
    }
    // Will it run: the PC below against each game's requirements.
    const PCX = { cpu: "AMD Ryzen 7 5800X 8-Core Processor", gpu: "NVIDIA GeForce RTX 3070", vram: 8 * 2 ** 30, ram: 16 * 2 ** 30, windows: "Windows 11" };
    const rq = (g, c, m) => [{ label: "Processor", value: c }, { label: "Memory", value: m }, { label: "Graphics", value: g }];
    const RUN = {
      1086940: { plan: { score: 78, preset: "High", resolution: "1080p", fps: "60" }, runs: "recommended", g: [13500, 5200, 11800], c: [29.1, 11, 24], mem: "recommended",
        minimum: rq("NVIDIA GeForce GTX 970", "Intel i5-4690", "8 GB RAM"), recommended: rq("NVIDIA GeForce RTX 2060 Super", "Intel i7-8700K", "16 GB RAM") },
      730: { plan: { score: 100, preset: "Ultra", resolution: "1440p", fps: "60+" }, runs: "high", g: [13500, 2600, 4800], c: [29.1, 6, 9], mem: "recommended",
        minimum: rq("Intel HD Graphics 4000 and higher, ATI Radeon HD-Series 4650 and higher, or a DirectX 11 card with 1 GB of video memory", "4 hardware CPU threads - Intel Core i5 750 or higher", "8 GB RAM"), recommended: [] },
      1426210: { plan: { score: 52, preset: "Medium", resolution: "1080p", fps: "45 to 60" }, runs: "minimum", g: [13500, 9000, 18000], c: [29.1, 12, 20], mem: "minimum",
        minimum: rq("NVIDIA GeForce GTX 980", "Intel Core i5-3570K", "16 GB RAM"), recommended: rq("NVIDIA GeForce RTX 4070", "Intel Core i7-12700", "32 GB RAM") },
    }[appId];
    const run = RUN && { plan: RUN.plan, pc: PCX, minimum: RUN.minimum, recommended: RUN.recommended, verdict: { runs: RUN.runs, limit: RUN.runs === "minimum" ? "Graphics" : "", parts: [
      { part: "Graphics", have: RUN.g[0], min: RUN.g[1], rec: RUN.g[2], runs: RUN.runs, known: true },
      { part: "Processor", have: RUN.c[0], min: RUN.c[1], rec: RUN.c[2], runs: "high", known: true },
      { part: "Memory", have: 16 * 2 ** 30, min: 8 * 2 ** 30, rec: 16 * 2 ** 30, runs: RUN.mem, known: true },
      { part: "Storage", have: 0, min: 0, rec: 0, runs: "", known: false }] } };
    return { type: "details", key, appId, details: det, edited: !!e, run };
  };
  const POINTS = {}, QS = {};
  // Captures from other apps (ps_gameCaptures): Baldur's Gate 3 from Steam,
  // Game Bar and NVIDIA, and two matched to no game. ?gamebar=off: Game Bar
  // captures are off in Windows.
  const GAMEBAR_OFF = q.get("gamebar") === "off";
  const cap = (path, kind, source, ago, thumb, key) => ({ path, kind, source, at: iso(ago), thumb, key });
  const CAPTURES = [
    cap("C:\\Program Files (x86)\\Steam\\userdata\\123\\760\\remote\\1086940\\screenshots\\20261108204512_1.jpg", "picture", "Steam", 35 * 60e3, art(1091500, "hero"), "game:bg3"),
    cap("C:\\Users\\you\\Videos\\Captures\\Baldur's Gate 3 2026-11-08 20-30-41.mp4", "clip", "Game Bar", 45 * 60e3, art(1086940, "hero"), "game:bg3"),
    cap("C:\\Program Files (x86)\\Steam\\userdata\\123\\760\\remote\\1086940\\screenshots\\20261107211002_1.jpg", "picture", "Steam", d + 4 * h, art(1551360, "hero"), "game:bg3"),
    cap("C:\\Users\\you\\Videos\\Baldur's Gate 3\\Baldur's Gate 3 2026.11.05 - 22.14.09.02.mp4", "clip", "NVIDIA", 3 * d + 2.5 * h, "", "game:bg3"),
    cap("C:\\Users\\you\\Videos\\Captures\\Desktop 2026-11-06 18-02-11.png", "picture", "Game Bar", 2 * d, art(413150, "hero"), ""),
    cap("C:\\Users\\you\\Videos\\2026-11-04 21-40-03.mkv", "clip", "OBS", 4 * d, "", ""),
  ];
  const CAP_FOLDERS = [
    { source: "Game Bar", dir: "C:\\Users\\you\\Videos\\Captures" },
    { source: "Steam", dir: "C:\\Program Files (x86)\\Steam\\userdata\\123\\760\\remote" },
    { source: "NVIDIA", dir: "C:\\Users\\you\\Videos" },
    { source: "OBS", dir: "C:\\Users\\you\\Videos" },
    { source: "Lootnest", dir: "C:\\Users\\you\\Pictures\\Lootnest\\Screenshots" },
  ];

  const PADS = {};
  const TAGS = { "game:cs2": ["Co-op", "Shooters"], "game:ittakestwo": ["Co-op", "For the kids"], "steam:413150": ["Co-op", "Weekend", "For the kids"],
    "steam:1091500": ["Weekend"], "dir:c:\\games\\hades ii": ["Weekend", "Favourites"], "dir:c:\\gog games\\hollow knight": ["Weekend"], "game:bg3": ["Co-op", "Weekend", "Favourites"] };
  // As core's tags.go: Favourites first, then the user's order, then any only on games.
  let TAGORDER = [];
  const FAVT = "Favourites";
  const tagList = () => {
    const seen = new Set(), out = [];
    const add = (t) => { if (t && !seen.has(t.toLowerCase())) { seen.add(t.toLowerCase()); out.push(t); } };
    [FAVT, ...TAGORDER].forEach(add);
    Object.values(TAGS).flat().sort((a, b) => (a.toLowerCase() < b.toLowerCase() ? -1 : 1)).forEach(add);
    return out;
  };
  const tagNamed = (n) => tagList().find((t) => t.toLowerCase() === String(n || "").trim().toLowerCase()) || "";
  const dropTag = (k, n) => { const ts = (TAGS[k] || []).filter((t) => t !== n); if (ts.length) TAGS[k] = ts; else delete TAGS[k]; };
  const tagOp = (o) => {
    TAGORDER = tagList().slice(1);
    const name = String(o.tag || "").trim().replace(/\s+/g, " "), have = tagNamed(name), keys = o.keys || [];
    if (o.op === "add") {
      if (!name) return Promise.reject("Give the collection a name.");
      const t = have || name;
      if (!have) TAGORDER.push(t);
      keys.forEach((k) => { if (!(TAGS[k] || []).includes(t)) TAGS[k] = (TAGS[k] || []).concat([t]); });
      if (o.from) keys.forEach((k) => dropTag(k, tagNamed(o.from)));
      return ok();
    }
    if (!have) return Promise.reject("That collection doesn't exist.");
    if (have === FAVT && o.op !== "remove") return Promise.reject("Favourites stays as it is.");
    if (o.op === "remove") keys.forEach((k) => dropTag(k, have));
    else if (o.op === "delete") { Object.keys(TAGS).forEach((k) => dropTag(k, have)); TAGORDER = TAGORDER.filter((t) => t !== have); retagViews(have, ""); }
    else if (o.op === "move") { const rest = TAGORDER.filter((t) => t !== have); rest.splice(Math.max(0, Math.min(o.index, rest.length)), 0, have); TAGORDER = rest; }
    else if (o.op === "rename") {
      const to = String(o.to || "").trim(), onto = tagNamed(to), n = onto && onto !== have ? onto : to;
      TAGORDER = n === onto && onto !== have ? TAGORDER.filter((t) => t !== have) : TAGORDER.map((t) => (t === have ? n : t));
      Object.keys(TAGS).forEach((k) => { if (TAGS[k].includes(have)) { if (n !== have && TAGS[k].includes(n)) dropTag(k, have); else TAGS[k] = TAGS[k].map((t) => (t === have ? n : t)); } });
      retagViews(have, n);
    }
    return ok();
  };
  // Mods (core/mods.go): ?mods=1 gives Phantom Blade Zero two mods, applied,
  // and Baldur's Gate 3 a set for each of the first two profiles (a run of
  // the first, with ?runs=1, uses its person's), the first's in its folder.
  // HD Textures, added after they were applied, overrides three of Better
  // Lighting's files and Unlocked 60 FPS its Engine.ini; Tav Hair Pack was
  // changed by the game through a link.
  // MODS: key -> id -> the mod; SETS: key -> owner ("" the game's) -> [{id, on}];
  // MODFILES: id -> its files, for the conflicts.
  const PBZ = "dir:d:\\games\\phantom blade zero", BG3 = "game:bg3", MODS = {}, SETS = {}, DEPLOYED = {}, MODS_PENDING = {};
  const pak = (n) => `ProjectPBZ/Content/Paks/~mods/${n}.pak`, MODFILES = {
    m1: [...["Lighting_P", "Sky_P", "Fog_P", "Interiors_P"].map(pak), "ProjectPBZ/Saved/Config/Windows/Engine.ini"],
    m6: ["Lighting_P", "Sky_P", "Fog_P", "Textures_P"].map(pak), m2: ["ProjectPBZ/Saved/Config/Windows/Engine.ini"] };
  if (q.get("mods") === "1") {
    const m1 = { id: "m1", name: "Better Lighting", files: 14, bytes: 48.2e6, into: "ProjectPBZ" }, m2 = { id: "m2", name: "Unlocked 60 FPS", files: 1, bytes: 2100 };
    MODS[PBZ] = { m1, m6: { id: "m6", name: "HD Textures", files: 4, bytes: 1.2e9, into: "ProjectPBZ" }, m2 };
    SETS[PBZ] = { "": [{ id: "m1", on: true }, { id: "m6", on: true }, { id: "m2", on: true }] };
    DEPLOYED[PBZ] = { mods: ["m1", "m2"] };
    MODS[BG3] = { m3: { id: "m3", name: "Party Limit Begone", files: 6, bytes: 3.4e6, into: "Data" }, m4: { id: "m4", name: "Faster Camp", files: 2, bytes: 81e3, into: "Data" },
      m5: { id: "m5", name: "Tav Hair Pack", files: 40, bytes: 212e6, into: "Data", changed: true } };
    SETS[BG3] = { "": [{ id: "m4", on: true }], p1: [{ id: "m3", on: true }, { id: "m5", on: true }, { id: "m4", on: false }], ...(ids[1] ? { [ids[1]]: [{ id: "m4", on: true }, { id: "m3", on: false }] } : {}) };
    DEPLOYED[BG3] = { mods: ["m3", "m5"], owner: "p1" };
  }
  // &modsave=1: a saved game brought as a mod (a prologue skip), in Baldur's
  // Gate 3's list and when one is added.
  if (q.get("modsave")) {
    MODS[BG3] = { ...(MODS[BG3] || {}), m9: { id: "m9", name: "Prologue Skip with Gold Medals", files: 1, bytes: 657e3, atRoot: true, save: true, saveFrom: "C:\\Users\\Alex\\AppData\\Local\\Lootnest\\mods\\bg3\\m9\\files" } };
    SETS[BG3] = SETS[BG3] || { "": [] };
    SETS[BG3][""] = [...(SETS[BG3][""] || []), { id: "m9", on: true }];
  }
  // &away=1 gives Baldur's Gate 3 two mods kept from before its profiles
  // were on (under its Steam key); &away=in has them in its folder.
  const AWAY = {};
  if (q.get("away")) AWAY[BG3] = [{ key: "steam:1086940", profiles: false, inFolder: q.get("away") === "in",
    mods: [{ id: "m7", name: "Better Inventory", files: 3, bytes: 1.4e6, into: "Data", on: true }, { id: "m8", name: "Camp Clothes", files: 12, bytes: 38e6, into: "Data", on: true }] }];
  const modOwner = (key, o) => {
    const sets = SETS[key] || {}, p = PLAYERS.find((x) => x.id === o);
    return o && sets[o] ? o : p && p.of && sets[p.of] ? p.of : "";
  };
  const modSet = (key, o) => {
    const sets = SETS[key] || {}, owner = modOwner(key, o), out = (sets[owner] || []).map((e) => ({ ...e }));
    Object.keys(sets).sort().forEach((k) => sets[k].forEach((e) => { if (!out.some((x) => x.id === e.id)) out.push({ id: e.id, on: false }); }));
    return [owner, out];
  };
  const modDir = (key) => {
    const f = found.find((x) => x.key === key), g = games.find((x) => "game:" + x.id === key);
    return f ? (f.appId ? "C:\\Program Files (x86)\\Steam\\steamapps\\common\\" + f.name : (f.exe || "").replace(/\\[^\\]+$/, "")) : g ? "D:\\SteamLibrary\\steamapps\\common\\" + g.name : "";
  };
  const modsRun = (key, what, after) => {
    [3, 9, 15].forEach((n, i) => emit({ type: "modsProgress", key, done: n, total: 15 }, 200 + i * 300));
    setTimeout(() => { after(); emit({ type: "modsDone", key, what, result: { changed: 0 } }); }, 1200);
    return ok();
  };
  const WIN = { max: q.get("winmax") === "1" }; // the window's bar (16-winbar.js)
  const emit = (ev, delay) => setTimeout(() => window.__ps && window.__ps(ev), delay || 40);
  const ok = (v) => Promise.resolve(v);
  // Made-up mods for the Nexus Mods pane, with drawn pictures.
  const nxPic = (a, b) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="160" height="90" fill="url(#g)"/><circle cx="118" cy="30" r="14" fill="#ffffff" opacity=".35"/><path d="M0 70 L40 48 L70 62 L110 40 L160 66 L160 90 L0 90Z" fill="#000" opacity=".3"/></svg>`);
  const NX_NAMES = [["Better Lighting", "Visuals", "#3b4a6b", "#c2763a"], ["Script Loader", "Tools", "#2d3b3b", "#4f8f7a"], ["Quiet Camp", "Gameplay", "#4a3b2d", "#a88a5a"], ["Faster Horses", "Gameplay", "#5a2d2d", "#c25a3a"],
    ["Clear Water", "Visuals", "#20405a", "#5aa0c2"], ["Weapon Wheel Plus", "User Interface", "#2d2d3b", "#7a6bb0"], ["Night Sky Rework", "Visuals", "#101828", "#3a4a8a"], ["No Intro Videos", "Utilities", "#333333", "#777777"],
    ["Hunting Overhaul", "Gameplay", "#3b2d20", "#8a6a3a"], ["Map Markers", "User Interface", "#203b2d", "#3a8a5a"], ["Camera Tweaks", "Camera", "#2d3b4a", "#5a7aa0"], ["Winter Coats", "Models and Textures", "#40505a", "#c0d0e0"]];
  const NX_MODS = NX_NAMES.map(([name, category, a, b], i) => ({ id: i + 1, name, author: ["Ash", "Rowan", "Kit", "Morgan"][i % 4], version: "1." + (i % 5), category,
    summary: "A short summary of what " + name + " changes, as its author wrote it on its page.", endorsements: [62740, 8120, 3011, 940, 21500, 512, 7300, 18800, 4100, 260, 1200, 9800][i],
    downloads: [3813745, 410200, 88000, 12000, 640000, 9100, 120400, 702000, 99000, 4300, 31000, 250000][i], thumb: i === 7 ? "" : nxPic(a, b), updated: new Date(Date.now() - (i + 1) * 86400e3 * 4).toISOString() }));
  let NX_WAITS = q.get("nxwait") === "hold" ? [{ key: "dir:d:\\games\\phantom blade zero", game: "Phantom Blade Zero", domain: "game", modId: 1, fileId: 11, mod: "Better Lighting", file: "Better Lighting 1.0", date: 0, since: new Date().toISOString() }] : [];
  const never = () => new Promise(() => {});
  const offline = () => Promise.reject("Couldn't reach the internet. Check your connection, then try again.");
  const appOf = (appId, name) => {
    if (appId) { const f = found.find((x) => x.appId === appId); return f && f._art ? f._art : appId; }
    const f = found.find((x) => x.name === name);
    return f && f._art;
  };
  const gameArt = (appId, name, kind) => {
    const f = !appId && found.find((x) => x.name === name);
    return f && f._only && f._only !== kind ? "" : art(appOf(appId, name), kind);
  };
  const NEWS = [
    { title: "Patch 2.3: new co-op mode and 40 fixes", date: iso(2 * d), update: true, summary: "Play the campaign with a friend, plus balance changes across every class.", url: "https://store.steampowered.com/news/1", body: "<p>Patch notes.</p>", image: art(1091500, "hero") },
    { title: "Developer update: the road to 3.0", date: iso(12 * d), update: false, summary: "What we're working on for the next big update.", url: "https://store.steampowered.com/news/2", body: "<p>Roadmap.</p>" },
    { title: "Hotfix 2.2.1", date: iso(20 * d), update: true, summary: "Fixes a crash when loading older saves.", url: "https://store.steampowered.com/news/3", body: "<p>Hotfix.</p>", image: art(1086940, "hero") },
    { title: "Patch 2.2: photo mode", date: iso(34 * d), update: true, summary: "Photo mode, new difficulty settings and many fixes.", url: "https://store.steampowered.com/news/4", body: "<p>Patch notes.</p>" },
    { title: "Community spotlight", date: iso(41 * d), update: false, summary: "Your best screenshots from the last month.", url: "https://store.steampowered.com/news/5", body: "<p>Spotlight.</p>", image: art(1245620, "hero") },
    { title: "Patch 2.1: performance", date: iso(55 * d), update: true, summary: "Faster loading and smoother frame times.", url: "https://store.steampowered.com/news/6", body: "<p>Patch notes.</p>" },
    { title: "Patch 2.0: the big one", date: iso(80 * d), update: true, summary: "A new act, new classes and a reworked inventory.", url: "https://store.steampowered.com/news/7", body: "<p>Patch notes.</p>" },
  ];

  const api = {
    // ?bp=1: "Open in Big Picture when Lootnest starts" is on.
    ps_ready: () => ok(q.get("tv") === "1" ? { tv: true } : q.get("bp") === "1" ? { bigPicture: true } : {}),
    ps_restart: () => ok(null),
    ps_closeGame: () => ok(),
    ps_plugins: () => ok({ plugins: PLUGIN_LIST }),
    // Without ?plugins=1 every install is refused, as core.InstallPlugin refuses a plugin with a program in it.
    ps_installPlugin: () => PLUGINS ? ok({ keyChange: { id: "retroarch", name: "RetroArch playlists", pinned: "1A2B 3C4D 5E6F 7A8B", key: "9C0D E1F2 3A4B 5C6D" } })
      : Promise.reject("Lootnest didn't install it: it has a file that isn't data (bin/helper.exe); plugins can only hold .json, .ini, .vdf, .yaml, .txt and pictures."),
    // 1.2.0 is kept but has the old key, so Roll back doesn't offer it (core.olderPlugin).
    ps_installPluginNewKey: (path, key) => { const x = PLUGIN_LIST.find((p) => p.id === "retroarch"); Object.assign(x, { version: "1.3.0", key }); delete x.older; return ok({ plugin: { ...x } }); },
    ps_setPluginOn: (id, on) => { const x = PLUGIN_LIST.find((p) => p.id === id); if (x) x.on = on; emit({ type: "pluginPages", pages: PLUGIN_PAGES() }); return ok(); },
    ps_pluginGrant: (id) => { const x = PLUGIN_LIST.find((p) => p.id === id); if (x) { x.on = x.granted = true; } emit({ type: "pluginPages", pages: PLUGIN_PAGES() }); return ok(); },
    // &sources=1: two updates the plugin lists for folder games; Ignore takes one off.
    ps_pluginOffers: () => ok(SRC_OFFERS.slice()),
    ps_pluginOfferAction: (plugin, offer, act) => {
      const i = SRC_OFFERS.findIndex((o) => o.id === offer);
      if (act === "update") emit({ type: "toast", kind: "error", text: "Updating from here isn't built yet. The update is listed so you know it's out." });
      else if (i >= 0) { SRC_OFFERS.splice(i, 1); emit({ type: "pluginOffers" }); emit({ type: "toast", text: "Ignored. A later version will show again." }); }
      return ok();
    },
    ps_pluginJobs: () => ok(SRC_JOBS.slice()),
    ps_pluginJobPlan: () => SRC_JOBS[0] && SRC_JOBS[0].mode ? ok({ keep: [{ rel: "Saved/SaveGames", why: "saves", size: 48 * 2 ** 20 }], extra: [{ rel: "reshade-shaders", why: "yours", size: 22 * 2 ** 20 }], yours: ["reshade-shaders"],
      saves: 2, folder: "D:\\Games\\Onimusha", old: "D:\\Games\\Onimusha.lootnest-old", days: 14, delta: true, full: true, changed: 96, added: 16, same: 5200, removed: 3, bytes: 3.4 * 2 ** 30 }) : ok({ keep: [{ rel: "Saved/SaveGames", why: "saves", size: 48 * 2 ** 20 }], extra: [{ rel: "Mods", why: "yours", size: 1.3 * 2 ** 30 }, { rel: "reshade-shaders", why: "yours", size: 22 * 2 ** 20 }, { rel: "notes.txt", why: "yours", size: 2048 }],
      buildSize: 46 * 2 ** 30, oldSize: 37.2 * 2 ** 30, yours: ["Mods"], saves: 2, folder: "D:\\Games\\Onimusha", old: "D:\\Games\\Onimusha.lootnest-old", days: 14 }),
    ps_pluginJobOp: (id, op) => {
      const j = SRC_JOBS[0];
      if (!j) return ok();
      if (op === "pause") j.paused = true; else if (op === "resume") j.paused = false;
      else if (op === "apply") { j.phase = "apply"; j.step = "Copying your saves"; setTimeout(() => { j.phase = "kept"; emit({ type: "pluginJobs" }); }, 900); }
      else if (op === "rollback") j.phase = "rolledback";
      else if (op === "finish") j.phase = "done";
      else if (op === "cancel" || op === "dismiss") SRC_JOBS.length = 0;
      emit({ type: "pluginJobs" });
      return ok();
    },
    ps_pluginJobLog: () => ok("[2026-11-17 09:12:01] Started: Onimusha: Way of the Sword 1.0.3, from Studio builds, 1 file(s), into D:\\Games\\Onimusha.lootnest-new\r\n[2026-11-17 09:41:37] Downloaded. Opening it\r\n[2026-11-17 09:44:02] It's a whole build (Onimusha.exe). Waiting for you to look at what's kept\r\n[2026-11-17 09:50:10] Copying the saves first\r\n[2026-11-17 09:50:12] Saves copied (2026-11-17 075012 DESKTOP)\r\n[2026-11-17 09:50:12] Moving D:\\Games\\Onimusha aside to D:\\Games\\Onimusha.lootnest-old\r\n[2026-11-17 09:50:13] Moving the new build into place\r\n[2026-11-17 09:50:13] Keeping Saved/SaveGames\r\n[2026-11-17 09:50:14] Done. The old folder is kept at D:\\Games\\Onimusha.lootnest-old"),
    ps_pluginView: (id, page) => { emit({ type: "pluginView", id, page, view: srcView() }, 80); return ok(null); },
    // As the plugin answers: the notice once, then the form; an address that isn't http(s) is refused.
    ps_pluginAction: (id, o) => {
      let result = {};
      if (o.id === "notice") { srcNotice = true; result = { form: "add" }; }
      else if ((o.id === "add" || o.id === "edit") && !/^https?:\/\/\S+\.\S+/.test((o.values || {}).url || "")) result = { error: "Type the address of a JSON file, starting with https://" };
      else if (o.id === "add") { SRC_ROWS.push({ id: "s" + (SRC_ROWS.length + 9), title: o.values.name || o.values.url.replace(/^https?:\/\//, "").split("/")[0], sub: o.values.url, lamp: "busy", tags: [], note: "Not refreshed yet", toggle: { on: true }, actions: srcActs("it") }); result = { toast: "Added. Reading it now." }; }
      else if (o.id === "remove") { const i = SRC_ROWS.findIndex((r) => r.id === o.row); if (i >= 0) SRC_ROWS.splice(i, 1); result = { toast: "Removed the source." }; }
      else if (o.id === "toggle") { const r = SRC_ROWS.find((x) => x.id === o.row); if (r) { r.toggle.on = o.on; r.lamp = o.on ? "busy" : "off"; } }
      emit({ type: "pluginActed", id, req: o.req, result }, 60);
      emit({ type: "pluginView", id, page: o.page, view: srcView() }, 120);
      return ok();
    },
    ps_removePlugin: (id) => { const i = PLUGIN_LIST.findIndex((p) => p.id === id); if (i >= 0) PLUGIN_LIST.splice(i, 1); return ok(); },
    ps_rollbackPlugin: (id) => { const x = PLUGIN_LIST.find((p) => p.id === id); if (!x || !x.older) return Promise.reject("Lootnest couldn't roll it back: no older version of it is kept."); x.version = x.older; delete x.older; return ok({ ...x }); },
    // The last scan, per source: a mix of found, not installed, no games and an error.
    ps_sources: () => ok({ at: iso(2 * 60e3 + 5e3), sources: [
      ["steam", 7, "ok", "", "C:\\Program Files (x86)\\Steam"], ["epic", 0, "info", "Not installed"],
      ["gog", 0, "info", "Installed, no games yet", "C:\\Program Files (x86)\\GOG Galaxy"], ["xbox", 1, "ok", "", "D:\\XboxGames"],
      ["ea", 0, "info", "Not installed"], ["ubisoft", 0, "info", "Installed, no games yet"], ["battlenet", 0, "info", "Not installed"],
      ["riot", 0, "info", "Not installed"], ["amazon", 0, "info", "Not installed"], ["rockstar", 0, "info", "Not installed"],
      ["itch", 0, "info", "Not installed"], ["hydra", 0, "warn", "Couldn't read its library: leveldb: manifest corrupted (field 'comparer'): missing [file=MANIFEST-000004]", "C:\\Users\\you\\AppData\\Roaming\\hydralauncher\\hydra-db"],
      ["folder", 3, "ok", ""], ["shortcut", 1, "ok", ""],
    ].map(([source, found, state, reason, path]) => ({ source, found, installed: reason !== "Not installed", state, reason, path: path || "" })) }),
    ps_state: () => (STATE === "loading" || BOOT ? new Promise((r) => setTimeout(() => r(state()), BOOT || 60)) : ok(state())),
    ps_found: () => ok(STATE === "loading" ? { scanning: true, refreshing: true, games: [], groups: [], acts: {} } : { scanning: false, refreshing: false, games: found, hidden: HIDDEN, groups: GROUPS.filter((g) => !SEPARATE.has(g.key)), acts: ACTS() }),
    ps_ownedGames: () => { emit({ type: "owned", games: N === "0" ? [] : OWNED.filter((o) => !found.some((f) => f.name === o.name)).concat(settings.itchUser ? ITCH_OWNED : [], settings.gogUser ? GOG_OWNED : []) }); return ok(); },
    ps_itchConnect: (key) => {
      if (!key.trim()) return Promise.reject("Paste the API key you made on itch.io.");
      setTimeout(() => { settings.itchUser = "player1"; emit({ type: "itch", connected: true, user: "player1" }, 0); }, 600);
      return ok();
    },
    ps_itchDisconnect: () => { settings.itchUser = ""; return ok(); },
    ps_itchRefresh: () => { emit({ type: "owned", games: OWNED, itchReading: true }, 0); setTimeout(() => all.ps_ownedGames(), 1500); return ok(); }, // the read takes a while
    ps_itchUploads: (gameId, parent) => {
      const dir = parent || "C:\\Users\\you\\Games", o = ITCH_OWNED.find((x) => +x.storeId === gameId);
      emit({ type: "itchUploads", gameId, uploads: ITCH_UPS[gameId] || [], dir, target: dir + "\\" + (o ? o.name : "Game"), free: dir.startsWith("C") ? 182e9 : 1.2e12, dataDrive: "C:", dataFree: 182e9 }, 300);
      return ok();
    },
    ps_itchInstall: (r) => {
      const o = ITCH_OWNED.find((x) => +x.storeId === r.gameId), up = (ITCH_UPS[r.gameId] || []).find((u) => u.id === r.uploadId);
      if (!o || !up) return Promise.reject("Choose one of the game's downloads.");
      itchRun(o.key, up.kind === "installer" ? ["install", "check"] : ["extract"], { type: "itchDone", key: o.key, name: o.name, libKey: ITCH_KEY });
      return ok();
    },
    ps_itchCancel: () => { emit({ type: "itchDone", key: "owned:itch:101", name: "Lantern Keeper", cancelled: true }); return ok(); },
    ps_itchCheck: () => {
      if (ITCH) emit({ type: "itchUpdates", records: itchRecs(), list: settings.itchUser ? [{ key: ITCH_KEY, version: "1.3.0", size: 412e6, uploadId: 77 }] : [], error: "" }, 200);
      return ok();
    },
    ps_itchRecords: () => {
      if (ITCH) emit({ type: "itchUpdates", records: itchRecs(), list: [], error: "" }, 0);
      return ok();
    },
    ps_itchUpdate: (key) => { itchRun(key, [], { type: "itchDone", key, name: "Onimusha: Way of the Sword", path: "C:\\Users\\you\\AppData\\Roaming\\Lootnest\\downloads\\itch\\7\\onimusha-1.3.0.zip", updKey: "found:" + key }); return ok(); },
    ps_gogSignIn: (pasted) => {
      if (!/code=|^[\w.~-]{8,}$/.test(pasted.trim())) return Promise.reject("That isn't the address GOG showed after you signed in. Copy the whole address from the browser's address bar, or just the code after code=.");
      setTimeout(() => { settings.gogUser = "player1"; emit({ type: "gog", signedIn: true, user: "player1" }, 0); }, 600);
      return ok();
    },
    ps_gogSignOut: () => { settings.gogUser = ""; return ok(); },
    ps_gogRefresh: () => { emit({ type: "owned", games: OWNED, gogReading: true }, 0); setTimeout(() => all.ps_ownedGames(), 1500); return ok(); },
    ps_gogInstallers: (id, parent) => {
      const dir = parent || "C:\\Users\\you\\Games", o = GOG_OWNED.find((x) => +x.storeId === id);
      emit({ type: "gogInstallers", id, installers: GOG_INS[id] || [], pick: "en1installer0", dir, target: dir + "\\" + (o ? o.name : "Game"), free: dir.startsWith("C") ? 182e9 : 1.2e12, dataDrive: "C:", dataFree: 182e9, kept: 0 }, 300);
      return ok();
    },
    ps_gogInstall: (r) => {
      const o = GOG_OWNED.find((x) => +x.storeId === r.id), x = (GOG_INS[r.id] || []).find((i) => i.id === r.installerId);
      if (!o || !x) return Promise.reject("Choose one of the game's installers.");
      gogRun(o.key, x.files, ["install", "check"], { type: "gogDone", key: o.key, name: o.name, libKey: GOG_KEY });
      return ok();
    },
    ps_gogCancel: () => { emit({ type: "gogDone", key: "owned:gog:1207664645", name: "The Long Field", cancelled: true }); return ok(); },
    ps_gogCheck: () => {
      if (GOG) emit({ type: "gogUpdates", records: gogRecs(), list: settings.gogUser ? [{ key: GOG_KEY, version: "1.5.78", size: 9.6e8 }] : [], error: "" }, 200);
      return ok();
    },
    ps_gogRecords: () => {
      if (GOG) emit({ type: "gogUpdates", records: gogRecs(), list: [], error: "" }, 0);
      return ok();
    },
    ps_gogUpdate: (key) => { gogRun(key, [{ size: 9.6e8 }], [], { type: "gogDone", key, name: "Hollow Knight", path: "C:\\Users\\you\\AppData\\Roaming\\Lootnest\\downloads\\gog\\1308320804\\setup_hollow_knight_1.5.78.exe", updKey: "found:" + key }); return ok(); },
    ps_storeAction: () => ok(),
    ps_removeGame: (key, go) => {
      const f = found.find((x) => x.key === key);
      if (!f) return Promise.reject("That game isn't on the list anymore. Scan again from the Library.");
      if (go) setTimeout(() => emit({ type: "gameRemoved", key, name: f.name, keep: "C:\\Users\\Ana\\AppData\\Roaming\\Lootnest\\backups\\removed" }), 900);
      else setTimeout(() => emit({ type: "removePlan", key, plan: { name: f.name, dir: f.dir, keep: "", size: 38.2 * 2 ** 30, saves: /phantom/i.test(f.name)
        ? [{ from: f.dir + "\\ProjectPBZ\\Saved\\SaveGames", rel: "ProjectPBZ/Saved/SaveGames", size: 14.6 * 2 ** 20 }, { from: "C:\\Users\\Ana\\AppData\\Local\\PBZ\\Config", size: 48 * 2 ** 10 }] : [] } }), 300);
      return ok();
    },
    // Sizes: from each name, so they stay the same between shots.
    ps_sizes: () => {
      const GB = 2 ** 30, h = (t) => [...t].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
      const size = (key, name, dir, profiles) => { const n = h(name); return { key, dir, install: (n % 120 + 2) * GB * 0.93, saves: (n % 40 + 1) * 3.1 * 2 ** 20, profiles: profiles ? (n % 9 + 1) * 41 * 2 ** 20 : 0, copies: (n % 5) * 57 * 2 ** 20 }; };
      const list = [...games.map((g) => size("game:" + g.id, g.name, "C:\\Program Files (x86)\\Steam\\steamapps\\common\\" + g.name, true)),
        ...found.filter((f) => !/forza/i.test(f.name)).map((f) => size(f.key, f.name, f.dir, false))];
      return ok({ games: list, counting: false, safe: false, drives: [
        { root: "C:\\", free: 31.4 * GB, size: 476 * GB, games: "C:\\Games" }, { root: "D:\\", free: 640 * GB, size: 1863 * GB, games: "D:\\Games" },
        { root: "E:\\", free: 812 * GB, size: 931 * GB, games: "E:\\Games" }] });
    },
    // ?move=hold: the move keeps going from 35% at about 160 MB/s, for its
    // screenshots (the time left shows after 3 s); ?move=tail: the end of a
    // move, 2,400 small files at about 40 a second. Else it ends in 1.5 s.
    ps_moveFolderGame: (key, dst) => {
      const f = found.find((x) => x.key === key) || {}, total = 38.2 * 2 ** 30, filesTotal = 9120;
      const to = dst + "\\" + (f.name || "Game"), newKey = "dir:" + to.toLowerCase();
      const tail = q.get("move") === "tail";
      const say = (done, files) => window.__ps({ type: "folderMoveProgress", key, name: f.name || "The game", from: f.dir || "", to, done, total, files, filesTotal, step: "" });
      let done = tail ? total - 2400 * 60e3 : 0.35 * total, files = tail ? filesTotal - 2400 : 2100;
      setTimeout(() => say(done, files), 100);
      const tick = setInterval(() => {
        const r = 0.9 + Math.random() * 0.2;
        if (tail) { const n = Math.round(10 * r); files = Math.min(filesTotal, files + n); done = Math.min(total, done + n * 60e3); } else { done = Math.min(total, done + 40 * 2 ** 20 * r); if (Math.random() < 0.3) files++; }
        say(done, files);
      }, 250);
      if (!["hold", "tail"].includes(q.get("move"))) setTimeout(() => { clearInterval(tick); if (f.key) { f.key = newKey; f.dir = to; } window.__ps({ type: "folderMoveDone", key, name: f.name || "The game", to, newKey, hydra: f.source === "hydra" }); }, 1500);
      return ok();
    },
    ps_moveFolderCancel: () => ok(),
    ps_mods: (key) => {
      const dir = modDir(key), ac = /onimusha/i.test(dir) ? "Easy Anti-Cheat" : "";
      if (!dir) return Promise.reject("Lootnest doesn't know where this game's folder is, so it can't put mods into it.");
      const sets = {}, rows = (set) => set.filter((e) => (MODS[key] || {})[e.id]).map((e) => ({ ...MODS[key][e.id], on: e.on }));
      const conflicts = {}, clash = (set) => {
        const by = {};
        set.filter((e) => e.on).forEach((e) => (MODFILES[e.id] || []).forEach((r) => (by[r] = by[r] || []).push(e.id)));
        return Object.keys(by).sort().filter((r) => by[r].length > 1).map((rel) => ({ rel, mods: by[rel] }));
      };
      ["", ...Object.keys(SETS[key] || {})].forEach((o) => { const set = modSet(key, o)[1]; sets[o] = rows(set); conflicts[o] = clash(set); });
      return ok({ dir, sets, conflicts, uses: key.startsWith("game:") ? Object.fromEntries(PLAYERS.map((p) => [p.id, modOwner(key, p.id)])) : {}, deployed: DEPLOYED[key] || null, pending: false,
        elsewhere: (AWAY[key] || []).filter((E) => E.mods.length || E.inFolder),
        safe: q.get("safe") === "1" ? "Lootnest is in safe mode, which leaves the game's folder as it is. Restart it normally to change its mods." : "",
        refused: ac ? `This game ships with ${ac}, which can ban an account over changed game files, so Lootnest doesn't put mods into it.`
          : /Program Files/.test(dir) ? "Windows protects the games under Program Files and WindowsApps, so Lootnest doesn't put mods there. A game in a folder outside them can have mods." : "" });
    },
    // Nexus Mods (app/nexus.go): ?nexus=1 turns it on; &nexus=none has no
    // game, &nexus=error can't reach Nexus. A Download arrives in
    // Downloads 1.5 s later unless &nxwait=hold.
    ps_nexusGame: (key) => {
      const name = (found.find((x) => x.key === key) || games.find((x) => "game:" + x.id === key) || {}).name || "The game";
      const v = q.get("nexus");
      emit(v === "error" ? { type: "nexusGame", key, name, error: "Couldn't reach Nexus Mods. Check the connection and try again." }
        : v === "none" ? { type: "nexusGame", key, name, none: true } : { type: "nexusGame", key, name, game: { id: 9001, name, domain: "game", mods: 6664 } }, 300);
      return ok();
    },
    ps_nexusGames: (term) => { emit({ type: "nexusGames", q: term, games: [{ id: 9001, name: term, domain: "game", mods: 6664 }, { id: 9002, name: term + " Remastered", domain: "gamer", mods: 412 }] }, 300); return ok(); },
    ps_nexusPick: () => ok(),
    ps_nexusSearch: (key, term, sort, offset, seq) => {
      const all = NX_MODS.filter((m) => !term || term.toLowerCase().split(/\s+/).every((w) => m.name.toLowerCase().includes(w)));
      emit({ type: "nexusMods", key, q: term, sort, offset, seq, mods: all.slice(offset, offset + 24), total: term ? all.length : 6469, domain: "game" }, q.get("nxslow") ? 60000 : 400);
      return ok();
    },
    ps_nexusMod: (key, id) => {
      const m = NX_MODS.find((x) => x.id === id) || NX_MODS[0];
      emit({ type: "nexusMod", key, modId: id, url: "", mod: { ...m, picture: m.thumb, description: "Better Lighting reworks the sky, fog and interiors for every hour of the day.\n\nInstall: put the files into the game's folder, where the game's program is.\n\nWorks with the current version of the game.",
        needs: [{ modId: 2, name: "Script Loader", notes: "Needed for every script mod" }, { name: "Asset loader from its author's site", notes: "Latest version", url: "https://example.com/loader/", external: true }],
        files: [{ id: 11, name: m.name, version: m.version, category: "MAIN", size: 48.2e6, date: Date.now() / 1000 - 86400 * 3, primary: true, description: "The whole mod." },
          { id: 12, name: m.name + " Lite", version: m.version, category: "OPTIONAL", size: 12.1e6, date: Date.now() / 1000 - 86400 * 3, description: "Fewer changes, for older PCs." },
          { id: 13, name: m.name, version: "1.0", category: "OLD_VERSION", size: 41e6, date: Date.now() / 1000 - 86400 * 200 }] } }, 300);
      return ok();
    },
    ps_nexusGet: (key, id, file) => {
      if (!file) return ok();
      const m = NX_MODS.find((x) => x.id === id) || NX_MODS[0];
      const w = { key, game: "The game", domain: "game", modId: id, fileId: file, mod: m.name, file: m.name + " " + m.version, date: 0, since: new Date().toISOString() };
      NX_WAITS = NX_WAITS.filter((x) => !(x.key === key && x.modId === id)).concat(w);
      emit({ type: "nexusWaits", waits: NX_WAITS });
      // Its download into Lootnest's folder: &nxprog=1 holds it at 62%.
      const prog = (f) => emit({ type: "nexusProgress", progress: { [key + "/" + id]: { got: Math.round(48.2e6 * f), total: 48.2e6 } } });
      if (q.get("nxprog")) prog(0.62);
      else if (q.get("nxwait") !== "hold") { setTimeout(() => prog(0.2), 400); setTimeout(() => prog(0.7), 900); }
      if (q.get("nxwait") !== "hold") setTimeout(() => {
        NX_WAITS = NX_WAITS.filter((x) => x !== w);
        emit({ type: "nexusWaits", waits: NX_WAITS });
        emit({ type: "nexusArrived", arrival: { ...w, path: "C:\\Users\\Alex\\Downloads\\" + m.name + "-" + id + "-1-2-1792931965.zip", name: m.name + "-" + id + "-1-2-1792931965.zip", size: 48.2e6 } });
      }, 1500);
      return ok();
    },
    ps_nexusForget: (key, id) => { NX_WAITS = NX_WAITS.filter((x) => !(x.key === key && x.modId === id)); emit({ type: "nexusWaits", waits: NX_WAITS }); return ok(); },
    ps_nexusWaits: () => { emit({ type: "nexusWaits", waits: NX_WAITS }); return ok(); },
    ps_nexusAdd: (key, path) => {
      const name = path.split("\\").pop().replace(/-\d+-.*$/, "");
      const mod = { id: "m" + Date.now(), name, files: 18, bytes: 48.2e6, into: "", on: false, nexus: "https://www.nexusmods.com/game/mods/1", nexusId: 1 };
      MODS_PENDING[mod.id] = mod;
      emit({ type: "modPlan", key, path, mod, plan: { added: 16, replaced: 2, bytes: 48.2e6, replaces: ["shaders/sky.fx", "shaders/fog.fx"] } }, 500);
      return ok();
    },
    ps_addMod: (key, path) => {
      if (/skip|save/i.test(path)) {
        emit({ type: "modPlan", key, path, save: true, mod: { id: "m" + Date.now(), name: "Prologue Skip with Gold Medals", files: 1, bytes: 657e3, atRoot: true, on: false } }, 400);
        return ok();
      }
      const refused = /\.zip$/i.test(path);
      const mod = { id: "m" + Date.now(), name: path.split("\\").pop().replace(/\.(zip|7z|rar)$/i, ""), files: refused ? 3 : 212, bytes: refused ? 4.1e6 : 1.9e9, into: refused ? "" : "ProjectPBZ", on: false };
      if (!refused) MODS_PENDING[mod.id] = mod;
      emit(refused ? { type: "modPlan", key, path, mod, refused: "The mod brings steam_api64.dll, which a store, its copy protection or a Steam emulator reads to start the game, so Lootnest doesn't put it in." }
        : { type: "modPlan", key, path, mod, plan: { added: 168, replaced: 44, bytes: 1.9e9, replaces: Array.from({ length: 44 }, (_, i) => `ProjectPBZ/Content/Paks/pakchunk${i}-WindowsNoEditor.pak`) } }, 500);
      return ok();
    },
    ps_modToggle: (key, owner, id, on) => {
      const [o, set] = modSet(key, owner), m = set.find((x) => x.id === id);
      if (m) m.on = on; else if (MODS_PENDING[id]) { (MODS[key] = MODS[key] || {})[id] = MODS_PENDING[id]; set.push({ id, on: true }); }
      (SETS[key] = SETS[key] || {})[o] = set;
      return ok();
    },
    ps_modOrder: (key, owner, ids) => {
      const [o, set] = modSet(key, owner), next = ids.map((id) => set.find((x) => x.id === id)).filter(Boolean);
      if (next.length !== set.length || new Set(ids).size !== ids.length) return Promise.reject("The list of mods changed. Try again.");
      (SETS[key] = SETS[key] || {})[o] = next;
      return ok();
    },
    ps_modSetOwn: (key, owner, on) => { (SETS[key] = SETS[key] || {})[owner] = modSet(key, owner)[1].map((e) => ({ id: e.id, on: e.on && on })); return ok(); },
    ps_modRemove: (key, id) => {
      const drop = () => { delete (MODS[key] || {})[id]; Object.values(SETS[key] || {}).forEach((set) => { const i = set.findIndex((e) => e.id === id); if (i >= 0) set.splice(i, 1); }); };
      const d = DEPLOYED[key];
      if (!(d || { mods: [] }).mods.includes(id)) { drop(); delete MODS_PENDING[id]; return ok(false); }
      return modsRun(key, "remove", () => {
        drop();
        const on = modSet(key, d.owner || "")[1].filter((m) => m.on);
        if (on.length) DEPLOYED[key] = { mods: on.map((m) => m.id), owner: d.owner }; else delete DEPLOYED[key];
      }).then(() => true);
    },
    ps_modsApply: (key, owner) => modsRun(key, "apply", () => {
      const [o, set] = modSet(key, owner), on = set.filter((m) => m.on);
      if (on.length) DEPLOYED[key] = { mods: on.map((m) => m.id), owner: o }; else delete DEPLOYED[key];
    }),
    ps_modsRestore: (key) => modsRun(key, "restore", () => { delete DEPLOYED[key]; }),
    ps_modsBring: (key, from, owner, ids) => {
      const E = (AWAY[key] || []).find((x) => x.key === from);
      if (!E) return Promise.reject("Those mods aren't kept for this game any more.");
      return modsRun(key, "bring", () => {
        const [o, set] = modSet(key, owner);
        E.mods.filter((m) => ids.includes(m.id)).forEach((m) => {
          (MODS[key] = MODS[key] || {})[m.id] = { ...m };
          const e = set.find((x) => x.id === m.id);
          if (e) e.on = true; else set.push({ id: m.id, on: true });
        });
        (SETS[key] = SETS[key] || {})[o] = set;
        E.mods = E.mods.filter((m) => !ids.includes(m.id));
        if (E.inFolder) { E.inFolder = false; DEPLOYED[key] = { mods: set.filter((m) => m.on).map((m) => m.id), owner: o }; }
      });
    },
    ps_setPrimaryCopy: (group, key) => { GROUPS.forEach((g) => { if (g.key === group) g.primary = key; }); return ok(); },
    ps_separateCopies: (group, apart) => { if (apart) SEPARATE.add(group); else SEPARATE.delete(group); return ok(); },
    ps_cover: (appId, name) => (STATE === "offline" ? offline() : ok(gameArt(appId, name, "cover"))),
    ps_art: (appId, name, key, kind) => (STATE === "offline" ? ok("") : ok(gameArt(appId, name, kind))),
    ps_customArt: (key, kind) => ok(CUSTOM[key + ":" + kind] || ""),
    ps_setCustomArt: (key, kind) => { CUSTOM[key + ":" + kind] = kind === "cover" ? MINE : art(1086940, kind); return ok(); },
    ps_clearCustomArt: (key, kind) => { delete CUSTOM[key + ":" + kind]; return ok(); },
    // Onimusha has an icon in its exe; the other games have none.
    ps_gameIcon: (exe) => ok(/onimusha/i.test(exe) ? "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="6" fill="#7a1f2b"/><path d="M9 23 16 7l7 16-7-4z" fill="#e8c36a"/></svg>') : ""),
    ps_gameNews: (key) => { if (STATE === "offline") emit({ type: "news", key, error: "Couldn't reach Steam's news feed.", items: [] }); else if (STATE !== "loading") emit({ type: "news", key, items: NEWS, newer: /phantom/i.test(key) ? { title: "Phantom Blade Zero - Patch Notes (Version 1.0302256)", date: iso(3 * d), update: true } : undefined }); return ok(); },
    // Game details: Baldur's Gate 3 has everything, other Steam games a
    // summary and facts, games without a Steam id none (or the user's edits).
    // Steam reviews for Community; ?reviews=error|none for those states.
    ps_gameReviews: (key, kind) => { setTimeout(() => {
      const rq = q.get("reviews");
      if (rq === "error") return emit({ type: "reviews", key, kind, error: "Couldn't reach the Steam store." });
      const all = [
        { id: "1001", up: true, hours: 86.4, total: 212.5, helpful: 1843, funny: 12, at: iso(40 * d), text: "The best RPG I've played in ten years.\n\nEvery choice matters, the companions feel like people, and the third act still surprised me on my second run. Play it with a friend if you can: co-op is where it shines." },
        { id: "1002", up: true, hours: 12, total: 31.2, helpful: 402, funny: 88, at: iso(12 * d), text: "Spent two hours making my character. Worth it." },
        { id: "1003", up: false, hours: 54.1, total: 54.1, helpful: 233, funny: 4, at: iso(70 * d), early: true, text: "Act three runs badly on my PC and a few quests broke for me. The first two acts are great, but I'd wait for another patch before starting a fresh run. ".repeat(4).trim(), cut: true },
        { id: "1004", up: true, hours: 140.9, total: 301, helpful: 97, funny: 1, at: iso(5 * d), free: true, text: "Honour mode is brutal and fair. Save often (or don't, that's the point)." },
      ];
      const items = rq === "none" ? [] : all.filter((r) => kind === "all" || (kind === "positive") === r.up);
      emit({ type: "reviews", key, kind, items, appId: 1086940 });
    }, 300); return ok(); },
    ps_gameDetails: (key) => {
      if (STATE === "offline") emit({ type: "details", key, error: "Couldn't reach the Steam store. Lootnest tries again next time you open this page." });
      else if (STATE !== "loading") emit(detailsEv(key));
      return ok();
    },
    ps_saveDetailsEdit: (key, e) => { if (Object.keys(e).length) DETEDITS[key] = e; else delete DETEDITS[key]; emit(detailsEv(key)); return ok(); },
    ps_cloudStatus: () => ok({ state: "overlap", count: 1 }),
    ps_steamSetup: () => ok({ games: [], steamRunning: false }),
    ps_backupInfo: () => ok({
      sync: CLOUD, locked: false, dir: settings.backupDir, target: CLOUD ? settings.backupDir + "\\Lootnest" : "", auto: CLOUD, keep: 5, encrypted: false, computer: "COCONUT",
      status: STATE === "error" ? { error: "The backup folder (C:\\Users\\cris\\OneDrive) isn't there. Is the drive connected, and the cloud app running?", errorAt: iso(60e3), last: iso(3 * d), size: 48e6 } : { last: iso(25 * 60e3), size: 48211000 },
      folders: [{ name: "OneDrive", path: "C:\\Users\\cris\\OneDrive" }, { name: "Google Drive", path: "G:\\My Drive" }],
    }),
    ps_savesStatus: () => { if (STATE !== "loading") emit({ type: "savesStatus", status: STATE === "error" ? { error: "The cloud folder (C:\\Users\\cris\\OneDrive) isn't there.", games: [], players: [] } : { games: [{ gameId: "cs2", playerId: "p1", state: "same", computer: "COCONUT", changed: iso(h) }, { gameId: "cs2", playerId: ids[1] || "p1", state: CALM ? "same" : "conflict", computer: "LAPTOP", changed: iso(3 * h), here: iso(2 * h) }, { gameId: "bg3", playerId: "p1", state: "down", computer: "LAPTOP", changed: iso(3 * h) }], players: [] } }); return ok(); },
    ps_findGames: (term) => {
      const cap = (id) => `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/capsule_231x87.jpg`;
      const all = [
        { appId: 1245620, name: "ELDEN RING", image: cap(1245620), price: { currency: "EUR", initial: 5999, final: 2999, discount: 50 } },
        { appId: 2622380, name: "ELDEN RING NIGHTREIGN", image: cap(2622380), price: { currency: "EUR", initial: 3999, final: 3999 } },
        { appId: 1091500, name: "Cyberpunk 2077", image: cap(1091500), price: { currency: "EUR", initial: 5999, final: 2999, discount: 50 }, owned: "found:steam:1091500" },
        { appId: 570, name: "Dota 2", image: cap(570) },
      ];
      setTimeout(() => {
        if (STATE === "offline") emit({ type: "findGames", q: term, error: "Couldn't reach the Steam store. Check the connection and try again." });
        else emit({ type: "findGames", q: term, hits: all.filter((h) => h.name.toLowerCase().includes(term.trim().toLowerCase().split(" ")[0]) || term.trim().length < 2) });
      }, 150);
      return ok();
    },
    ps_storeFront: () => {
      const hdr = (id) => `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${id}/header.jpg`;
      const eur = (i, f) => ({ currency: "EUR", initial: i, final: f, discount: i > f ? Math.round((i - f) * 100 / i) : 0 });
      const g = (appId, name, p, extra) => Object.assign({ appId, name, image: hdr(appId), price: p }, extra || {});
      setTimeout(() => {
        if (STATE === "offline") { emit({ type: "storeFront", error: "Couldn't reach the Steam store. Check the connection and try again." }); return; }
        // Phantom Blade Zero's picture 404s.
        emit({ type: "storeFront", front: {
          daily: g(1145360, "Hades", eur(2450, 612)),
          specials: [g(1245620, "ELDEN RING", eur(5999, 2999)), g(1086940, "Baldur's Gate 3", eur(5999, 4799)), g(413150, "Stardew Valley", eur(1399, 979)), g(1091500, "Cyberpunk 2077", eur(5999, 2999), { owned: "found:steam:1091500" }),
            g(367520, "Hollow Knight", eur(1499, 749)), g(1426210, "It Takes Two", eur(3999, 1599)), g(242760, "The Forest", eur(1699, 424)), g(250900, "The Binding of Isaac: Rebirth", eur(1499, 449))],
          deals: [g(632470, "Disco Elysium - The Final Cut", { currency: "USD", discount: 80 }, { store: "IndieGala", usd: 7.89, score: 97, url: "https://www.cheapshark.com/redirect?dealID=a" }),
            g(49520, "Borderlands 2", { currency: "USD", discount: 90 }, { store: "Steam", usd: 1.99, score: 89, url: "https://www.cheapshark.com/redirect?dealID=b" }),
            g(115800, "Owlboy", { currency: "USD", discount: 90 }, { store: "GOG", usd: 1.99, score: 88, url: "https://www.cheapshark.com/redirect?dealID=c" }),
            g(1551360, "Forza Horizon 5", { currency: "USD", discount: 50 }, { store: "Steam", usd: 29.99, score: 92, url: "https://www.cheapshark.com/redirect?dealID=d" }),
            g(271590, "Grand Theft Auto V Legacy", { currency: "USD", discount: 50 }, { store: "Fanatical", usd: 14.99, score: 96, url: "https://www.cheapshark.com/redirect?dealID=e" }),
            g(1145350, "Hades II", { currency: "USD", discount: 20 }, { store: "GreenManGaming", usd: 23.99, score: 95, url: "https://www.cheapshark.com/redirect?dealID=f" })],
          top: [g(4115450, "Phantom Blade Zero", eur(5999, 5999), { image: "missing-header.jpg" }), g(570, "Dota 2", null), g(730, "Counter-Strike 2", null, { owned: "game:cs2" }),
            g(1086940, "Baldur's Gate 3", eur(5999, 5999)), g(1245620, "ELDEN RING", eur(5999, 2999)), g(2358720, "Black Myth: Wukong", eur(5999, 5999)),
            g(1091500, "Cyberpunk 2077", eur(5999, 2999)), g(413150, "Stardew Valley", eur(1399, 1399)), g(1145360, "Hades", eur(2450, 612)), g(271590, "Grand Theft Auto V Legacy", eur(2999, 1499))],
        } });
      }, 150);
      return ok();
    },
    ps_gameOffer: (appId, name) => {
      const req = (rec) => [{ value: "Requires a 64-bit processor and operating system" }, { label: "OS", value: rec ? "Windows 10/11" : "Windows 10" },
        { label: "Processor", value: rec ? "INTEL CORE I7-8700K or AMD RYZEN 5 3600X" : "INTEL CORE I5-8400 or AMD RYZEN 3 3300X" },
        { label: "Memory", value: rec ? "16 GB RAM" : "12 GB RAM" }, { label: "Graphics", value: rec ? "NVIDIA GEFORCE GTX 1070 8 GB or AMD RADEON RX VEGA 56 8 GB" : "NVIDIA GEFORCE GTX 1060 3 GB or AMD RADEON RX 580 4 GB" },
        { label: "DirectX", value: "Version 12" }, { label: "Storage", value: "60 GB available space" }];
      const offer = { appId, name, header: `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`, free: appId === 570,
        steam: appId === 570 ? null : { currency: "EUR", initial: 5999, final: 2999, discount: 50 },
        deals: appId === 570 ? [] : [{ store: "GameBillet", price: 26.69, retail: 59.99, savings: 56, url: "https://www.cheapshark.com/redirect?dealID=a" }, { store: "Fanatical", price: 27.99, retail: 59.99, savings: 53, url: "https://www.cheapshark.com/redirect?dealID=b" },
          { store: "GOG", price: 59.99, retail: 59.99, savings: 0, url: "https://www.cheapshark.com/redirect?dealID=c" }],
        lowest: appId === 570 ? 0 : 23.99, lowestAt: iso(120 * d), minimum: req(false), recommended: req(true), storeUrl: `https://store.steampowered.com/app/${appId}/` };
      const weak = appId === 2622380, mid = appId === 1086940;
      const runs = (g, c) => ({ runs: [g, c].includes("below") ? "below" : [g, c].includes("minimum") ? "minimum" : [g, c].includes("recommended") ? "recommended" : "high",
        limit: g !== "high" && g !== "recommended" ? "Graphics" : "", parts: [
          { part: "Graphics", have: weak ? 2300 : mid ? 4200 : 13500, min: 3900, rec: 5900, runs: g, known: true },
          { part: "Processor", have: 29.1, min: 9.2, rec: 13.5, runs: c, known: true },
          { part: "Memory", have: 16 * 2 ** 30, min: 12 * 2 ** 30, rec: 16 * 2 ** 30, runs: "recommended", known: true },
          { part: "Storage", have: 412 * 2 ** 30, min: 60 * 2 ** 30, rec: 60 * 2 ** 30, runs: "recommended", known: true }] });
      const verdict = appId === 570 ? { runs: "", parts: [{ part: "Graphics", have: 13500 }, { part: "Processor", have: 29.1 }, {}, {}] } : weak ? runs("below", "high") : mid ? runs("minimum", "high") : runs("high", "high");
      setTimeout(() => emit({ type: "gameOffer", appId, owned: appId === 1091500 ? "found:steam:1091500" : "", offer, verdict,
        pc: { cpu: "AMD Ryzen 7 5800X 8-Core Processor", gpu: "NVIDIA GeForce RTX 3070", vram: 8 * 2 ** 30, ram: 16 * 2 ** 30, free: 412 * 2 ** 30, freeOn: "D:", windows: "Windows 11" } }), 200);
      return ok();
    },
    ps_gameSaves: (key) => {
      if (STATE === "loading") return ok();
      const f = found.find((x) => x.key === key) || {};
      const info = { key, locations: [], versions: [], source: "" };
      if (/phantom blade/i.test(f.name || "")) info.local = [{ id: "n1", created: iso(3 * h), computer: "COCONUT", size: 2.3e6 }, { id: "n2", created: iso(2 * d), computer: "COCONUT", size: 2.1e6 }];
      if (f.source === "steam") info.off = "steam";
      else if (!CLOUD) info.off = "nocloud";
      else if (STATE === "error") info.error = "The cloud folder (C:\\Users\\cris\\OneDrive) isn't there. Is the drive connected, and the cloud app running?";
      else if (f.name === "Onimusha: Way of the Sword") info.source = "";
      else Object.assign(info, { source: "list", provider: "OneDrive", cloudDir: "C:\\Users\\cris\\OneDrive\\Lootnest\\saves\\name-" + (f.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        locations: [{ path: "%APPDATA%\\" + (f.name || "Game").replace(/\W+/g, "") + "\\Saves", resolved: "C:\\x", size: 18.4e6 }],
        versions: [{ id: "a", created: iso(h), computer: "COCONUT", size: 5.1e6 }, { id: "b", created: iso(2 * d), computer: "LAPTOP", size: 4.9e6 }] });
      emit({ type: "gameSaves", info });
      return ok();
    },
    ps_log: () => ok("10:42 Launched Counter-Strike 2 for Sam\n10:20 Saved Alex's files for It Takes Two"),
    ps_setTags: (key, tags) => { if (tags.length) TAGS[key] = tags; else delete TAGS[key]; return ok(); },
    ps_tagOp: tagOp,
    ps_saveView: saveView,
    ps_deleteView: (n) => { const i = viewAt(n); if (i < 0) return Promise.reject("That view doesn't exist."); VIEWS.splice(i, 1); return ok(); },
    ps_ignoreFound: (k) => { const i = found.findIndex((f) => f.key === k); if (i >= 0) { HIDDEN[k] = found[i].name; GONE[k] = found.splice(i, 1)[0]; } return ok(); },
    ps_unhideFound: (k) => { if (GONE[k]) { found.push(GONE[k]); delete GONE[k]; } delete HIDDEN[k]; return ok(); },
    ps_setShelf: (pid, key, patch) => { shelf[pid] = shelf[pid] || {}; const e = { ...shelf[pid][key], ...patch, updated: new Date().toISOString() }; if (e.status || e.rating || e.note || e.offset) shelf[pid][key] = e; else delete shelf[pid][key]; return ok(); },
    // Saving profiles gives new ones an id, as Go does.
    ps_savePlayers: (list) => { FIRSTP = null; PLAYERS.splice(0, PLAYERS.length, ...list.map((p, i) => ({ ...p, id: p.id || "p" + (Date.now() % 100000) + i }))); return ok(); },
    // A first-timer is asked how to start, as in Go.
    // Load someone's files (the page's profile switch): they're in after a moment.
    ps_load: (req) => {
      if (!req.newProfile && !(profiles[req.gameId] || []).includes(req.playerId) && req.gameId in profiles) return ok({ need: "newMode" });
      setTimeout(() => { active[req.gameId] = req.playerId; emit({ type: "sessions", sessions: [], active: Object.assign({}, active) }); }, 900);
      return ok({});
    },
    ps_play: (req) => ok(!req.newProfile && !(profiles[req.gameId] || []).includes(req.playerId) && req.gameId in profiles ? { need: "newMode" } : {}),
    // Each player's profile: saved a while ago, a few MB.
    ps_profileInfo: (gid) => { if (STATE !== "loading") emit({ type: "profileInfo", gameId: gid, info: Object.fromEntries((profiles[gid] || []).map((p, j) => [p, { saved: iso((j + 1) * 22 * h), size: (j + 1) * 7.3 * 1048576 }])) }); return ok(); },
    // Achievements: CS2 from Steam's cache, a folder game from a file on this PC.
    // Which games play with a controller (app/padplay.go): Counter-Strike 2
    // with a keyboard and a mouse only.
    ps_padSupport: () => { setTimeout(() => emit({ type: "padSupport", pads: Object.assign({ "game:cs2": "none", "game:bg3": "full", "game:ittakestwo": "full" }, PADS) }), 50); return ok(); },
    ps_setPadPlay: (key, pad) => { PADS[key] = pad || undefined; setTimeout(() => emit({ type: "padSupport", pads: Object.assign({ "game:cs2": "none", "game:bg3": "full" }, PADS) }), 50); return ok(); },
    ps_achievements: (key) => {
      const mk = (n, got, names) => names.slice(0, n).map((nm, i) => ({ id: "ACH_" + i, name: nm, description: "Do the thing number " + (i + 1), unlocked: i < got, at: i < got ? iso((i + 1) * 9 * h) : undefined, percent: [62.4, 31, 12.8, 4.2, 0.9, 48, 22, 7.5][i % 8], hidden: i === n - 1 }));
      const names = ["First blood", "The Fool", "Clean sweep", "Night owl", "Against all odds", "Pacifist", "Collector", "Completionist", "Speed demon", "Old friends", "Last one standing", "Secret ending"];
      const set = key === "game:cs2" ? { appId: 730, source: "steam", total: 12, unlocked: 5, list: mk(12, 5, names) }
        : key === "dir:d:\\games\\onimusha" ? null
        : key.startsWith("dir:") ? { appId: 1091500, source: "pc", total: 12, unlocked: 3, list: mk(12, 3, names) }
        : key.startsWith("steam:") ? { appId: 1091500, source: "steam", total: 12, unlocked: 12, list: mk(12, 12, names) }
        : key === "game:bg3" ? { appId: 1086940, source: "pc", total: 12, unlocked: 7, list: mk(12, 7, names),
          players: Object.fromEntries((profiles.bg3 || []).map((p, i) => [p, { source: "pc", total: 12, unlocked: [7, 2, 11, 4, 0, 9][i % 6], list: mk(12, [7, 2, 11, 4, 0, 9][i % 6], names) }])) } : null;
      // How far the story is (core.StoryOf): Baldur's Gate 3 by acts per
      // profile, a folder game by chapters.
      const acts = (n) => ({ percent: [0, 33, 67, 100][n], finished: n === 3, steps: ["Act 1", "Act 2", "The end"].map((label, i) => ({ label, done: i < n })) });
      if (set && key === "game:bg3") { set.story = acts(2); Object.values(set.players || {}).forEach((ps, i) => { ps.story = acts([2, 1, 3, 0, 1, 2][i % 6]); }); }
      if (set && key.startsWith("dir:")) set.story = { percent: 50, steps: ["Chapter 1", "Chapter 2", "Chapter 3", "Chapter 4", "Chapter 5", "Epilogue"].map((label, i) => ({ label, done: i < 3 })) };
      // ?why=start|private|none|set: what Steam's way still needs, for a game with none.
      const W = { start: { steam: true, key: false, on: false, said: "" }, private: { steam: true, key: true, on: true, said: "private" },
        none: { steam: true, key: true, on: true, said: "none" }, set: { steam: true, key: true, on: true, said: "" } }[q.get("why") || "start"];
      const why = set ? undefined : { appId: 1174180, ...W };
      if (STATE !== "loading") emit({ type: "achievements", key, set, why });
      return ok();
    },
    ps_testToast: () => ok(),
    ps_gameBackups: (id) => ok([
      { id: "20261107-201500", when: iso(40 * 60e3), owner: "p2", size: 15e6 },
      { id: "20261107-181000", when: iso(3 * h), owner: "p1", size: 7.3e6 },
      { id: "20261106-210000", when: iso(d), owner: "p2", size: 14e6 },
    ]),
    ps_restoreBackup: () => ok({ owner: "p1", where: "profile" }),
    ps_dismissConflict: () => ok(),
    ps_gameFacts: (dir) => ok({ antiCheat: /onimusha/i.test(dir) ? "Easy Anti-Cheat" : "" }),
    ps_bigPicture: () => ok(),
    ps_win: (op) => { if (op === "max") WIN.max = !WIN.max; return ok({ frame: true, max: WIN.max }); },
    ps_tvExit: () => ok(),
    // Settings, TV: ?link=none|set|busy|off (default none).
    ps_linkStatus: () => {
      const m = q.get("link") || "none", set = m !== "none";
      setTimeout(() => emit({ type: "link", status: { pinned: q.get("link") !== "unpinned", version: "0.4.6", installed: set, set, off: m === "off", running: m !== "off", busy: m === "busy" ? "download" : "",
        info: set && m !== "off" ? { version: "0.4.6", name: "Lootnest on DESKTOP-7", virtualDisplay: true, encoder: "", runningApp: "", lootnestApp: "a1" } : null,
        tvs: set ? [{ name: "Living room TV", uuid: "tv-1", perm: 117448448, connected: false }] : [],
        lg: set && q.get("lg") === "1" ? [{ name: "Living room TV", ip: "192.168.1.41", version: "1.4.0", latest: "1.6.1", installed: "2026-11-15T18:00:00Z", extended: "2026-11-15T19:00:00Z",
          stream: { seconds: 840, format: "H265", width: 1920, height: 1080, fps: 60, arrived: 59.2, shown: 59.2, lostPct: 1.33, badSecs: 120, hostMs: 4.1, decoderMs: 5.1, roundTrip: 12, roundMax: 31, jitter: 9 },
          streamKind: "network", streamSays: "The network lost 1.3% of the picture, in 120 of 840 seconds. A lighter Quality on the TV, its 5 GHz Wi-Fi or a cable will help most.", streamAt: "2026-11-16T20:10:00Z" }] : [], tvApp: q.get("tvapp") !== "0",
        android: set && q.get("atv") === "1" ? [{ name: "Bedroom TV", ip: "192.168.1.52", model: "Google Chromecast", android: "12", version: "1.0.0", latest: "1.0.0", installed: "2026-11-18T18:00:00Z" }] : [], androidApp: q.get("atvapp") !== "0" } }), 60);
      if (m === "busy") setTimeout(() => emit({ type: "linkStep", step: "download", done: 31457280, total: 73400320 }), 80);
      return ok();
    },
    ps_linkSetup: () => ok(),
    ps_linkPair: () => { setTimeout(() => emit({ type: "linkPaired", ok: true, name: "TV" }), 300); return ok(); },
    ps_linkUnpair: () => ok(),
    ps_linkEnd: () => ok(),
    ps_linkPower: () => ok(),
    ps_linkLogs: () => ok(),
    ps_linkFindTVs: () => { setTimeout(() => emit({ type: "linkTVs", tvs: [{ name: "[LG] webOS TV OLED55C3", ip: "192.168.1.41" }] }), 400); return ok(); },
    ps_linkInstallTV: () => {
      if (q.get("lg") === "public") { setTimeout(() => emit({ type: "linkTVDone", public: true, error: "Windows treats this network as public, so the TV can't reach this PC. Make it private, then install again." }), 300); return ok(); }
      setTimeout(() => emit({ type: "linkStep", step: "tvinstall", done: 0, total: 0 }), 100); return ok();
    },
    ps_linkForgetLG: () => ok(),
    // Add an Android TV: ?atv=1 a saved one; ?atvrun=allow|busy|public|done.
    ps_linkFindAndroidTVs: () => { setTimeout(() => emit({ type: "linkAndroidFound", ips: ["192.168.1.52", "192.168.1.60"] }), 400); return ok(); },
    ps_linkInstallAndroidTV: () => {
      const r = q.get("atvrun") || "busy";
      if (r === "allow") setTimeout(() => emit({ type: "linkAndroidDone", allow: true, error: "The TV didn't allow this computer: when it asks \"Allow USB debugging?\", choose Always allow from this computer, then try again." }), 300);
      else if (r === "public") setTimeout(() => emit({ type: "linkAndroidDone", public: true, error: "Windows treats this network as public, so the TV can't reach this PC. Make it private, then install again." }), 300);
      else if (r === "done") setTimeout(() => emit({ type: "linkAndroidDone", ok: true, name: "Bedroom TV" }), 300);
      else setTimeout(() => emit({ type: "linkStep", step: "adbconnect", done: 0, total: 0 }), 100);
      return ok();
    },
    ps_linkForgetAndroid: () => ok(),
    ps_tvResume: () => ok(),
    ps_tvStay: () => ok(),
    ps_tvCloseGame: () => ok(),
    ps_tvPointer: () => ok(),
    // ?fps=ask|update|reader|ok|exclusive: what Windows allows the FPS counter.
    ps_fpsState: () => ok(fpsStub()),
    ps_fpsSet: (on) => { settings.fpsCounter = !!on; return ok(fpsStub()); },
    ps_fpsAllow: () => { FPS_ACCESS = "ok"; FPS_READER = true; return ok(fpsStub()); },
    ps_fpsRemove: () => { FPS_ACCESS = "ask"; FPS_READER = false; return ok(fpsStub()); },
    ps_mediaApps: () => ok([{ id: "youtube", name: "YouTube" }, { id: "spotify", name: "Spotify" }, { id: "discord", name: "Discord" }, { id: "stremio", name: "Stremio" }]),
    ps_launchApp: () => ok(),
    ps_linkMakePrivate: () => { setTimeout(() => emit({ type: "linkPrivate", ok: true }), 400); return ok(); },
    ps_saveSettings: (r) => { Object.assign(settings, r.settings); return ok(); },
    ps_saveCheck: () => {
      setTimeout(() => emit({ type: "saveCheck", check: { profiles: 4, net: 3, points: 1, cloud: false, gone: CALM ? [] : [{ key: "dir:d:\\games\\hydra\\hollow tale", name: "Hollow Tale" }],
        unknown: CALM ? [] : [{ key: "dir:d:\\games\\onimusha", name: "Onimusha: Way of the Sword" }], unknownN: CALM ? 0 : 1,
        ...(q.has("onedrive") ? { oneDriveIn: "Documents", oneDrive: [{ key: "game:bg3", name: "Baldur's Gate 3" }, { key: "dir:d:\\games\\phantom blade zero", name: "Phantom Blade Zero" }] } : { oneDrive: [] }) } }), 120);
      return ok();
    },
    // Saves: every copy kept, newest first, and their sums per game.
    ps_openHydra: () => ok(null),
    ps_vendor: () => ok(""),
    ps_shareImage: (how, title) => ok(how === "save" ? `C:\\Users\\you\\Pictures\\Lootnest\\Achievements\\${title} 2026-11-15.png` : ""),
    // Will it run, players with a PC like this one (?peers=1 turns the setting on).
    ps_gamePeers: (key) => { setTimeout(() => emit({ type: "peers", key, report: { gpus: ["NVIDIA GeForce RTX 3070", "AMD Radeon RX 6750 XT", "NVIDIA GeForce RTX 5060"], count: 290, positive: 231, hours: 93.9, perf: 23, perfBad: 6, read: 195, fps: 100, fpsCount: 4,
      quotes: [{ up: true, text: "Amazing game with insane graphics and great optimisation (100+ fps all high with raytracing)", gpu: "NVIDIA GeForce RTX 3070", cpu: "AMD Ryzen 5 5600X 6-Core Processor", ram: 32, hours: 101.9 },
        { up: false, text: "Also tons of game crashes after the latest update.", gpu: "AMD Radeon RX 6750 XT", cpu: "Intel(R) Core(TM) i9-14900K", ram: 32, hours: 290.1 },
        { up: true, text: "Good, 80 frames on max graphics.", gpu: "NVIDIA GeForce RTX 3070", cpu: "AMD Ryzen 5 5600X 6-Core Processor", ram: 16, hours: 92.3 }] } }), 400); return ok(); },
    // Profiles off: the game leaves the config and is a scanned game again.
    ps_deleteGame: (id) => { const g = games.find((x) => x.id === id); games = games.filter((x) => x.id !== id);
      if (g && g.launch.type === "steam") found.push({ key: "steam:" + g.launch.appId, name: g.name, source: "steam", appId: g.launch.appId, ready: true }); return ok(); },
    ps_copyFiles: (key, kind, id) => ok(kind === "net" ? { count: 2, files: [{ path: "loc0/SaveGames/Slot1.sav", size: 2.1e6, mod: iso(3 * h) }, { path: "loc0/SaveGames/Settings.ini", size: 2048, mod: iso(2 * d) }] }
      : { count: 14, files: Array.from({ length: 6 }, (_, i) => ({ path: `Public/Savegames/Story/${["Quicksave_12", "Autosave_8", "Act3_LowerCity", "Act2_Moonrise", "Act1_Camp", "profile8"][i]}.lsv`, size: [41e6, 39e6, 38e6, 35e6, 30e6, 4096][i], mod: iso((i + 1) * 3 * h) })) }),
    ps_nameCopy: (key, kind, id, name) => { COPYNAMES[`${key}|${kind}|${id}`] = name; return ok(); },
    ps_savesOverview: () => {
      const c = (key, kind, id, ago, size, more) => ({ key, kind, id, at: iso(ago), size, ...more, name: COPYNAMES[`${key}|${kind}|${id}`] || (more || {}).name });
      const pbz = "dir:d:\\games\\phantom blade zero", tale = "dir:d:\\games\\hydra\\hollow tale";
      const recent = N === "0" ? [] : [
        c("game:bg3", "point", "20261107-214500", 10 * 60e3, 9e7, { name: "Before the update", owner: "p1" }),
        c("game:bg3", "swap", "20261107-201500", 40 * 60e3, 15e6, { owner: "p2" }),
        c("game:bg3", "point", "20261107-201500", 40 * 60e3, 9e7, { name: "Before the Netherbrain", owner: "p1" }),
        c(pbz, "net", "n1", 3 * h, 2.3e6),
        c("game:cs2", "swap", "20261107-181000", 3 * h, 7.3e6, { owner: "p1" }),
        c(tale, "net", "t1", 9 * h, 412e3),
        c("game:bg3", "swap", "20261106-210000", d, 14e6, { owner: "p2" }),
        c(pbz, "net", "n2", 2 * d, 2.1e6),
        c("game:bg3", "point", "20261104-210000", 3 * d, 8e7, { name: "Act 2 start", owner: "p1" }),
        c(tale, "net", "t2", 4 * d, 398e3),
      ];
      const games = [];
      recent.forEach((x) => { let g = games.find((y) => y.key === x.key); if (!g) games.push((g = { key: x.key, last: x.at, copies: 0, points: 0, size: 0 })); g.copies++; g.size += x.size; if (x.kind === "point") g.points++; });
      setTimeout(() => emit({ type: "savesOverview", recent, games }), 80);
      return ok();
    },
    ps_savePoints: (key) => {
      // The game's own saves, kept by themselves (seven, so only five show).
      const gameSaves = (n) => Array.from({ length: n }, (_, i) => ({ id: `20261107-22${String(50 - i).padStart(2, "0")}00`, name: `Saved by the game, ${22}:${String(50 - i * 6).padStart(2, "0")}`, created: iso((2 + i * 6) * 60e3), player: "p1", playtime: 313500 - i * 300, unlocked: 21, size: 9e7, locs: ["a"], game: true }));
      if (!POINTS[key]) POINTS[key] = key === "game:bg3" ? [
        ...gameSaves(q.get("gamesaves") === "0" ? 0 : 7),
        { id: "20261107-214500", name: "Before the update", created: iso(10 * 60e3), player: "p1", playtime: 313000, unlocked: 21, size: 9e7, locs: ["a"], auto: true, update: true },
        { id: "20261107-201500", name: "Before the Netherbrain", created: iso(40 * 60e3), player: "p1", playtime: 312000, unlocked: 21, size: 9e7, locs: ["a"], thumb: art(1091500, "hero") },
        { id: "20261107-195000", name: "Before going back to Act 2 start", created: iso(70 * 60e3), player: "p1", playtime: 310000, unlocked: 20, size: 9e7, locs: ["a"], auto: true },
        { id: "20261104-210000", name: "Act 2 start", created: iso(3 * d), player: "p1", playtime: 250000, unlocked: 14, size: 8e7, locs: ["a"], thumb: art(1086940, "hero") },
        { id: "20261101-180000", name: "Honour mode, gate", created: iso(6 * d), player: "p2", playtime: 90000, unlocked: 6, size: 6e7, locs: ["a"] },
      ] : [];
      // ?pointrun=1: the game runs (Save now); ?qs=F5 chooses its quick save key.
      if (QS[key] === undefined) QS[key] = (q.get("qs") || "");
      const runs = q.get("pointrun") === "1", ac = key === "game:cs2" ? "Valve Anti-Cheat" : "";
      setTimeout(() => emit({ type: "savePoints", key, points: POINTS[key], player: "p1", running: runs, profiles: key.startsWith("game:"), quickSave: QS[key], suggest: key === "game:bg3" ? "F5" : "", antiCheat: ac }), 80);
      return ok();
    },
    // A week of Baldur's Gate 3: sessions, save points, unlocks, an update.
    ps_gameTimeline: (key) => {
      const p2 = ids[1] || "p1";
      const ev = (kind, ago, o) => ({ kind, at: iso(ago), ...(kind === "session" ? { start: iso(ago + o.seconds * 1e3) } : {}), ...o });
      const items = key !== "game:bg3" ? [] : [
        ev("point", 10 * 60e3, { name: "Before the update", profile: "p1" }),
        ev("update", 12 * 60e3, { name: "Patch8_Hotfix2.zip", version: "4.1.1.6" }),
        ev("session", 30 * 60e3, { profile: "p1", seconds: 4800 }),
        ev("shot", 32 * 60e3, { name: "2026-11-08 20-58-12.png", thumb: art(1145350, "hero") }),
        ev("point", 40 * 60e3, { name: "Before the Netherbrain", profile: "p1" }),
        ev("shot", 50 * 60e3, { name: "2026-11-08 20-40-03.png", thumb: art(1426210, "hero") }),
        ev("unlock", 55 * 60e3, { name: "Descent From Avernus", profile: "p1" }),
        ev("point", 70 * 60e3, { name: "Before going back to Act 2 start", profile: "p1" }),
        ev("session", d + 2 * h, { profile: p2, seconds: 2700 }),
        ev("unlock", d + 2.5 * h, { name: "Hag Hunter", profile: p2 }),
        ev("session", d + 5 * h, { profile: "p1", seconds: 7380 }),
        ev("unlock", d + 6 * h, { name: "Relic Hunter", profile: "p1" }),
        ev("session", 2 * d + 3 * h, { profile: "p1", seconds: 3900 }),
        ev("session", 3 * d + 1 * h, { profile: "p1", seconds: 10800 }),
        ev("point", 3 * d + 2 * h, { name: "Act 2 start", profile: "p1" }),
        ev("unlock", 3 * d + 3 * h, { name: "Goblin Hunter", profile: "p1" }),
        ev("unlock", 3 * d + 4 * h, { name: "The Plot Thickens", profile: "p1" }),
        ev("session", 4 * d + 2 * h, { profile: p2, seconds: 1500 }),
        ev("session", 5 * d + 1 * h, { profile: "p1", seconds: 5400 }),
        ev("update", 5 * d + 3 * h, { name: "BG3_Patch8.7z" }),
        ev("session", 6 * d + 2 * h, { profile: p2, seconds: 6600 }),
        ev("point", 6 * d + 3 * h, { name: "Honour mode, gate", profile: p2 }),
        ev("unlock", 6 * d + 4 * h, { name: "Roleplayer", profile: p2 }),
        ev("session", 6 * d + 6 * h, { profile: "p1", seconds: 900 }),
        ev("session", 7 * d + 1 * h, { profile: "p1", seconds: 3000 }),
        ev("unlock", 7 * d + 2 * h, { name: "Act One", profile: "p1" }),
      ];
      // Counter-Strike 2: a few sessions and no captures, for the Game Bar tip.
      if (key === "game:cs2") items.push(ev("session", 3 * h, { profile: "p1", seconds: 3600 }), ev("session", 2 * d, { profile: "p1", seconds: 5400 }));
      setTimeout(() => emit({ type: "timeline", key, items }), 90);
      return ok();
    },
    ps_gameCaptures: (key) => {
      const items = CAPTURES.filter((c) => c.key === key), counts = {};
      items.forEach((c) => { counts[c.source] = (counts[c.source] || 0) + 1; });
      setTimeout(() => emit({ type: "captures", key, items, counts, gameBarOff: GAMEBAR_OFF }), 100);
      return ok();
    },
    ps_unsortedCaptures: () => {
      const items = CAPTURES.filter((c) => !c.key);
      setTimeout(() => emit({ type: "unsortedCaptures", items, total: items.length, folders: CAP_FOLDERS }), 100);
      return ok();
    },
    ps_assignCapture: (path, key) => {
      const c = CAPTURES.find((x) => x.path === path);
      if (!c) return Promise.reject("That capture isn't on the list anymore.");
      c.key = key;
      emit({ type: "capturesIndexed" });
      return ok();
    },
    ps_openCapture: () => ok(),
    // Full-size pictures for the lightbox: the harness has no larger art.
    ps_picture: (key, ref) => ok(ref.startsWith("capture:") ? (CAPTURES.find((c) => "capture:" + c.path === ref) || {}).thumb || "" : ref.startsWith("point:") ? ((POINTS[key] || []).find((p) => "point:" + p.id === ref) || {}).thumb || "" : art(1145350, "hero")),
    ps_makeSavePoint: (key, name) => {
      const first = q.get("pointrun") === "1" && QS[key];
      const p = { id: "20261107-213000", name: name || "Save point, 7 Nov, 21:30", created: new Date().toISOString(), player: "p1", playtime: 313000, unlocked: 21, size: 9e7, locs: ["a"], inGame: !!first };
      if (first) setTimeout(() => emit({ type: "pointStep", key, step: "saving" }), 50);
      setTimeout(() => emit({ type: "pointStep", key, step: "copying" }), first ? 1500 : 50);
      setTimeout(() => { POINTS[key] = [p, ...(POINTS[key] || [])]; emit({ type: "savePointMade", key, point: p }); api.ps_savePoints(key); }, first ? 1900 : 400);
      return ok();
    },
    ps_setQuickSave: (key, name) => { QS[key] = name; api.ps_savePoints(key); return ok(); },
    ps_restoreSavePoint: (key, id, play) => { setTimeout(() => emit({ type: "pointStep", key, step: "copying" }), 100); setTimeout(() => emit({ type: "savePointMade", key, restored: id, point: (POINTS[key] || []).find((p) => p.id === id), play: !!play && !/[?&]noplay=1/.test(location.search) }), 1200); return ok(); },
    ps_deleteSavePoint: (key, id) => { POINTS[key] = (POINTS[key] || []).filter((p) => p.id !== id); api.ps_savePoints(key); return ok(); },
    ps_branchSavePoint: () => ok("p1"),
    ps_setOffline: (key, on) => {
      setTimeout(() => { if (on) OFFLINE[key] = ["D:\\Games\\Onimusha\\Onimusha.exe", "D:\\Games\\Onimusha\\CrashReporter.exe"]; else delete OFFLINE[key]; emit({ type: "offline", key, on }); }, 300);
      return ok();
    },
    ps_achDoctor: (key) => {
      setTimeout(() => emit({ type: "achDoctor", key, steps: [
        { state: "ok", title: "It's Steam game 2134500", detail: "Lootnest found its Steam id from steam_appid.txt, or a tool's settings, next to the game." },
        { state: "ok", title: "Goldberg (GSE) is next to the game", detail: "Lootnest reads the achievement files it keeps.", path: "D:\\Games\\Onimusha" },
        { state: "warn", title: "No achievement file yet", detail: "Tools usually write it when the first achievement unlocks. Lootnest looked in 17 places, such as C:\\Users\\cris\\AppData\\Roaming\\Goldberg SteamEmu Saves\\2134500\\achievements.json." },
        { state: "warn", title: "Achievements show by their ids", detail: "For their names, descriptions and pictures, add your free Steam Web API key in Settings, Online." },
      ], nameInGame: { name: "goldberg", settings: "D:\\Games\\Onimusha\\steam_settings" } }), 250);
      return ok();
    },
    ps_allAchievements: () => {
      const rec = (n, off) => Array.from({ length: n }, (_, i) => ({ id: "A" + i, name: ["First blood", "The Fool", "Clean sweep", "Night owl", "Against all odds", "Pacifist"][i % 6], unlocked: true, at: iso((i + off) * 7 * h), percent: [48.2, 22.5, 7.4, 1.3, 63, 12][(i + off) % 6] }));
      const rar = (list) => list.map((a, i) => ({ ...a, id: "R" + i })).sort((x, y) => x.percent - y.percent);
      const named = (n) => [{ name: "Legend of the Gate", percent: 0.8 }, { name: "Ace", percent: 3.1 }, { name: "Speed demon", percent: 6.4 }, { name: "Collector", percent: 18 }].slice(0, n).map((x, i) => ({ id: "S" + i, unlocked: true, ...x }));
      const games = [
        { key: "game:cs2", name: "Counter-Strike 2", source: "steam", total: 167, unlocked: 61, recent: rec(4, 1), rarest: named(2) },
        { key: "game:bg3", name: "Baldur's Gate 3", source: "pc", total: 54, unlocked: 21, recent: rec(3, 2), players: Object.fromEntries((profiles.bg3 || []).map((p, i) => [p, { unlocked: [21, 54, 9][i % 3], recent: rec(3, i + 2), rarest: rar(rec(3, i + 2)).slice(0, 2) }])) },
        { key: "steam:1091500", name: "Cyberpunk 2077", source: "steam", total: 57, unlocked: 57, recent: rec(2, 5), rarest: named(4).slice(2) },
      ];
      if (STATE !== "loading") emit({ type: "allAchievements", games });
      return ok();
    },
    // A run to try a save in: a profile of the person, as Go makes it.
    ps_saveRecap: (name, year) => ok("C:\\Users\\you\\Pictures\\Lootnest\\" + name + " in " + year + ".png"),
    ps_trySave: (gid, from, loc, src, name) => {
      const base = PLAYERS.find((p) => p.id === from) || PLAYERS[0];
      const per = PLAYERS.find((p) => p.id === base.of) || base;
      const id = "p" + (Date.now() % 100000);
      PLAYERS.push({ id, name: name || [...per.name].slice(0, 17).join("").trim() + " trying", color: per.color, of: per.id, game: gid });
      (profiles[gid] = profiles[gid] || []).push(id);
      return ok({ id, where: "C:\\Users\\you\\AppData\\Roaming\\Larian Studios\\Baldur's Gate 3\\PlayerProfiles\\Public\\Savegames\\Story", files: ["SRDR30000"], left: ["SRDR30015", "SRDR30015.bak"] });
    },
    ps_browse: (id, kind) => {
      if (kind === "installer") emit({ type: "browse", reqId: id, path: "C:\\Users\\cris\\Downloads\\setup-pbz-update-1.0.3.exe" });
      else if (kind === "trySaveFile" || kind === "trySaveDir") emit({ type: "browse", reqId: id, path: kind === "trySaveFile" ? "C:\\Users\\cris\\Downloads\\BG3 Act 3 save from Mihnea.zip" : "C:\\Users\\cris\\Downloads\\BG3 save" });
      else if (kind === "program") emit({ type: "browse", reqId: id, path: "C:\\Program Files\\MSI Afterburner\\MSIAfterburner.exe" });
      else if (kind === "startWith") emit({ type: "browse", reqId: id, path: "D:\\Games\\Phantom Blade Zero\\Launcher.exe" });
      else if (kind === "workDir") emit({ type: "browse", reqId: id, path: "D:\\Games\\Phantom Blade Zero\\Binaries\\Win64" });
      else if (kind === "gameDir") emit({ type: "browse", reqId: id, path: "E:\\Jocuri PC" });
      else if (kind === "playniteDir") emit({ type: "browse", reqId: id, path: "D:\\Apps\\Playnite" });
      else if (kind === "winDir") emit({ type: "browse", reqId: id, path: "/home/alex/Kept/Lootnest" });
      else if (kind === "art") emit({ type: "browse", reqId: id, path: "C:\\Users\\cris\\Pictures\\My cover.png" });
      else if (kind === "plugin") emit({ type: "browse", reqId: id, path: "C:\\Users\\cris\\Downloads\\handy-tools.zip" });
      else if (kind === "mod" || kind === "modDir") emit({ type: "browse", reqId: id, path: kind === "mod" ? (q.get("modsave") ? "C:\\Users\\cris\\Downloads\\Prologue Skip with Gold Medals.zip" : "C:\\Users\\cris\\Downloads\\PBZ Reshade and Steam fix.zip") : "C:\\Users\\cris\\Downloads\\PBZ HD Textures" });
      else if (kind === "update" || kind === "updateDir") emit({ type: "browse", reqId: id, path: kind === "update" ? "C:\\Users\\cris\\Downloads\\PBZ.Update.v1.0.2.to.v1.0.3.rar" : "C:\\Users\\cris\\Downloads\\PBZ Update" });
      else emit({ type: "browse", reqId: id, cancelled: true });
      return ok();
    },
    ps_updates: () => {
      setTimeout(() => emit({ type: "updates", newsOn: true, games: N === "0" ? [] : [
        { key: "found:dir:d:\\games\\phantom blade zero", name: "Phantom Blade Zero", source: "hydra", dir: "D:\\Games\\Phantom.Blade.Zero-InsaneRamZes", changed: iso(9 * d),
          newer: { title: "Phantom Blade Zero - Patch Notes (Version 1.0302256)", date: iso(3 * d), update: true }, applied: [] },
        { key: "found:dir:d:\\games\\hydra\\hollow tale", name: "Hollow Tale", source: "hydra", dir: "D:\\Games\\Hydra\\Hollow Tale", changed: iso(2 * d),
          version: "1.2", applied: [{ id: "20261105-201500", source: "HollowTale-1.1-to-1.2.zip", at: iso(2 * d), added: ["a"], replaced: ["b", "c"], state: "applied", from: "1.1", to: "1.2" }, { id: "20261101-101500", source: "HollowTale-1.0-to-1.1.zip", at: iso(6 * d), added: [], replaced: ["b"], state: "applied", from: "1.0", to: "1.1" }] },
        { key: "found:dir:d:\\games\\onimusha", name: "Onimusha: Way of the Sword", source: "added", dir: "D:\\Games\\Onimusha", changed: iso(20 * d), noNews: true, applied: [] },
      ] }), 120);
      return ok();
    },
    ps_newCopies: () => {
      setTimeout(() => emit({ type: "newCopies", offers: [{ old: { key: "dir:d:\\games\\phantom.blade.zero.v1.0.1", name: "Phantom Blade Zero", dir: "D:\\Games\\Phantom.Blade.Zero.v1.0.1" },
        new: { key: "dir:d:\\games\\phantom blade zero", name: "Phantom Blade Zero", dir: "D:\\Games\\Phantom Blade Zero" }, oldGone: false, saves: ["ProjectPBZ/Saved"], profiles: false }] }), 100);
      return ok();
    },
    ps_carryOver: (oldKey) => { setTimeout(() => emit({ type: "carried", old: oldKey, saves: [{ rel: "ProjectPBZ/Saved", size: 7e7, replaced: true }], oldThere: true }), 500); return ok(); },
    ps_deleteOldCopy: (oldKey) => { setTimeout(() => emit({ type: "carried", old: oldKey, deleted: true }), 400); return ok(); },
    ps_updatePlan: (key, path) => {
      if (/\.exe$/i.test(path)) { setTimeout(() => emit({ type: "updatePlan", key, path, dir: "D:\\Games\\Phantom.Blade.Zero.v1.0.1", free: 412 * 2 ** 30, plan: { kind: "installer", source: path, name: "setup-pbz-update-1.0.3.exe", gameSize: 61 * 2 ** 30, free: 412 * 2 ** 30 } }), 150); return ok(); }
      if (/\.(rar|7z)$/i.test(path)) setTimeout(() => emit({ type: "updatePlan", key, path, opening: true }), 50);
      setTimeout(() => emit({ type: "updatePlan", key, path, dir: "D:\\Games\\Phantom.Blade.Zero.v1.0.1", free: 412 * 2 ** 30,
        check: { have: "1.0.1", from: "1.0.2", to: "1.0.3", state: "skips" }, plan: {
        source: path, kind: /\.zip$/i.test(path) ? "zip" : "folder", skipped: "PBZ Update v1.0302256", added: 3, replace: 12, bytes: 2.4 * 2 ** 30, kept: 2.1 * 2 ** 30,
        where: [{ path: "ProjectPBZ", files: 14 }, { path: "", files: 1 }], readme: ["README.txt"] } }), 200);
      return ok();
    },
    ps_updateApply: (key) => { setTimeout(() => emit({ type: "updateDone", key, update: { id: "20261107-190000", source: "PBZ-Update-v1.0302256.zip", added: ["a", "b", "c"], replaced: new Array(12).fill("x"), state: "applied" } }), 600); return ok(); },
    ps_updateInstaller: (key, path, full) => {
      ["copying", "installer", "checking"].forEach((step, i) => setTimeout(() => emit({ type: "updateProgress", key, step }), 100 + i * 500));
      setTimeout(() => emit({ type: "updateDone", key, update: { id: "20261107-191000", kind: "installer", source: "setup-pbz-update-1.0.3.exe", added: ["a", "b"], replaced: new Array(40).fill("x"), state: "applied", noUndo: !full } }), 1700);
      return ok();
    },
    ps_updateUndo: (key) => { setTimeout(() => emit({ type: "updateDone", key, undone: true, update: { id: "x", source: "HollowTale-1.2.zip", added: [], replaced: [], state: "undone" } }), 400); return ok(); },
    ps_downloads: () => { setTimeout(() => emit({ type: "downloadsFound", matches: DL }), 80); return ok(); },
    ps_ignoreDownload: (path) => { DL = DL.filter((m) => m.path !== path); setTimeout(() => emit({ type: "downloadsFound", matches: DL }), 80); return ok(); },
    ps_recycleDownload: (path) => { DL = DL.filter((m) => m.path !== path); setTimeout(() => emit({ type: "downloadsFound", matches: DL }), 80); return ok(); },
    ps_saveLaunchOptions: (key, args, o) => { LAUNCH[key] = o; return ok(); },
    // As core.PlayniteImport would match the stub Library: every change a
    // match could bring in, whatever is switched on.
    ps_playniteFind: () => ok({ dir: N === "0" ? "" : "C:\\Users\\cris\\AppData\\Roaming\\Playnite\\library" }),
    ps_playnitePreview: (dir, player) => {
      const ch = (key, name, from, by, c) => ({ key, name, from, by, ...c });
      const plan = { matched: 9, changes: [
        ch("game:bg3", "Baldur's Gate 3", "Baldur's Gate 3", "store", { add: 43 * 3600, total: 43 * 3600, lastPlayed: iso(4 * d), status: "playing", stars: 5, favourite: true, categories: ["Co-op"] }),
        ch("steam:1091500", "Cyberpunk 2077", "Cyberpunk 2077", "store", { add: 12 * 3600, total: 12 * 3600, status: "finished", stars: 4, note: "Phantom Liberty next." }),
        ch("steam:413150", "Stardew Valley", "Stardew Valley", "store", { add: 88 * 3600, total: 88 * 3600, status: "complete", favourite: true, categories: ["Co-op", "Cozy"] }),
        ch("dir:c:\\gog games\\hollow knight", "Hollow Knight", "Hollow Knight", "store", { add: 31 * 3600 + 1200, total: 31 * 3600 + 1200, status: "stopped", stars: 4, tags: ["Metroidvania"] }),
        ch("dir:d:\\games\\phantom blade zero", "Phantom Blade Zero", "Phantom Blade Zero (v1.0.3)", "folder", { add: 5 * 3600, total: 5 * 3600, status: "next" }),
        ch("dir:d:\\games\\hydra\\hollow tale", "Hollow Tale", "Hollow Tale", "name", { lastPlayed: iso(30 * d), stars: 3 }),
      ], unmatched: ["Celeste", "Dead Cells", "Disco Elysium", "Hades", "Inscryption", "Outer Wilds", "Return of the Obra Dinn", "Slay the Spire", "Tunic", "Vampire Survivors", "Wingspan"] };
      emit({ type: "playnitePlan", player, req: dir, dir: /\\library$/.test(dir) ? dir : dir + "\\library", plan }, 300);
      return ok();
    },
    ps_playniteApply: () => { emit({ type: "playniteDone", id: "20261108-120000", games: 6, seconds: 179 * 3600 + 1200, skipped: 0 }, 300); return ok(); },
    ps_playniteUndo: () => ok(),
    // Bring Lootnest from Windows (Linux): ?win=1 (found), none, blocked.
    ps_winFind: () => ok({ found: q.get("win") === "none" ? [] : [
      { dir: "/run/media/alex/Windows/Users/Alex/AppData/Local/Lootnest", profiles: 3, games: 4, changed: iso(1 * d) },
      { dir: "/home/alex/Kept/Lootnest", profiles: 3, games: 4, changed: iso(9 * d) },
    ] }),
    ps_winPlan: (dir) => {
      const plan = { src: dir, profiles: 3, library: 41, here: true,
        drives: { C: "/run/media/alex/Windows", F: "/run/media/alex/Data" }, noDrive: ["D:"],
        games: [
          { id: "bg3", name: "Baldur's Gate 3", found: true, where: "/home/alex/.local/share/Steam/steamapps/common/Baldurs Gate 3", saves: 2 },
          { id: "eldenring", name: "Elden Ring", found: true, where: "/home/alex/.local/share/Steam/steamapps/common/ELDEN RING", saves: 1 },
          { id: "hollow", name: "Hollow Tale", found: true, where: "/run/media/alex/Data/Games/Hollow Tale", saves: 3 },
          { id: "stardew", name: "Stardew Valley", found: false, saves: 2 },
        ],
        missing: ["Phantom Blade Zero", "Stardew Valley (with profiles)", "Tunic"],
        secrets: ["Steam Web API key", "GOG connection"],
        left: ["TV streaming set-up (Lootnest Link)", "games kept offline (Windows Firewall's rules)"],
        blocked: q.get("win") === "blocked" ? "A swap of Elden Ring didn't finish on Windows. Start Lootnest on Windows once, so it finishes it, then bring it here." : "" };
      emit({ type: "winPlan", req: dir, plan }, 300);
      return ok();
    },
    ps_winApply: () => { emit({ type: "winDone", ok: true }, 600); return ok(); },
    ps_runningApps: () => ok([
      { name: "Discord.exe", path: "C:\\Users\\cris\\AppData\\Local\\Discord\\app-1.0.9170\\Discord.exe" },
      { name: "msedge.exe", path: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe" },
      { name: "Spotify.exe", path: "C:\\Users\\cris\\AppData\\Roaming\\Spotify\\Spotify.exe" },
      { name: "steamwebhelper.exe", path: "C:\\Program Files (x86)\\Steam\\bin\\cef\\cef.win7x64\\steamwebhelper.exe" },
      { name: "WhatsApp.exe", path: "C:\\Program Files\\WindowsApps\\WhatsApp\\WhatsApp.exe" },
    ]),
    // Settings, Controllers: Windows' view of the ?pad= controllers. With
    // ?translators=1, DS4Windows and Steam run, HidHide and ViGEmBus are
    // installed, and DS4Windows has made a virtual Xbox 360 pad. With
    // ?hidhide=0 as well, HidHide isn't there, so games see the copy too.
    ps_padBuzz: (id) => { setTimeout(() => emit({ type: "padBuzz", id, error: q.get("buzz") === "fail" ? "Windows wouldn't open the controller (another program may hold it for itself)." : undefined }), q.get("buzz") === "hold" ? 1e9 : 600); return ok(null); },
    ps_padName: (id, name) => { name = String(name || "").trim(); if (name) PAD_NAMES[id] = name; else delete PAD_NAMES[id]; return ok(null); },
    ps_controllers: () => {
      const W = {
        ds5: { name: "DualSense", family: "playstation", vid: 0x054c, pid: 0x0ce6, bus: "bluetooth" },
        ds4: { name: "DualShock 4 (second model)", family: "playstation", vid: 0x054c, pid: 0x09cc, bus: "usb" },
        xbox: { name: "Xbox Series controller", family: "xbox", vid: 0x045e, pid: 0x0b12, bus: "usb", xinput: true },
        switch: { name: "Switch Pro Controller", family: "nintendo", vid: 0x057e, pid: 0x2009, bus: "bluetooth" },
        generic: { name: "USB Gamepad", family: "generic", vid: 0x0079, pid: 0x0006, bus: "usb" },
      };
      // ?pad=ds5,ds5b: two DualSenses; PAD_NAMES are the names given (ps_padName).
      W.ds5b = { ...W.ds5, bus: "usb" };
      const pads = (q.get("pad") || "").split(",").filter((k) => W[k]).map((k, i) => ({ xinput: false, slot: 0, virtual: "", madeBy: "", ...W[k],
        id: `${W[k].bus === "usb" ? "usb" : "bthenum"}\\vid_${W[k].vid.toString(16).padStart(4, "0")}&pid_${W[k].pid.toString(16).padStart(4, "0")}\\${i}`, buzz: W[k].family === "playstation" }));
      pads.forEach((p) => { p.given = PAD_NAMES[p.id] || ""; });
      if (TRANSLATORS) pads.push({ name: "Xbox 360 controller", family: "xbox", vid: 0x045e, pid: 0x028e, bus: "", xinput: true, slot: 0, virtual: "vigem", madeBy: "DS4Windows" });
      const xinput = pads.filter((p) => p.xinput).map((p, i) => ({ slot: i + 1, kind: "gamepad", wireless: false }));
      if (xinput.length === 1) { const x = pads.find((p) => p.xinput); x.slot = 1; x.buzz = true; }
      // ?linux=1: read from the kernel, so no XInput slots and no Vibrate (app/controllers.go).
      if (q.get("linux") === "1") { pads.forEach((p) => { p.xinput = false; p.slot = 0; p.buzz = false; }); xinput.length = 0; }
      return ok({ pads, xinput, batteries: BATT, translators: TRANSLATORS ? [
        { name: "Steam Input", does: "Can translate your pad for the games Steam starts, shortcuts included, so they see an Xbox pad.", running: true, installed: true },
        { name: "DS4Windows", does: "Makes your PlayStation pad look like an Xbox pad to games.", running: true, installed: true },
        ...(HIDHIDE ? [{ name: "HidHide", does: "Hides the pads you choose from games, so they see only the translated one.", running: false, installed: true }] : []),
        { name: "ViGEmBus", does: "The driver that apps such as DS4Windows use to add a virtual Xbox or PlayStation pad.", running: true, installed: true },
      ] : [], vigem: q.get("vigem") !== "0", bridge: settings.padAsXbox ? (q.get("padx") === "2" ? "games see your 2 DualSenses as Xbox controllers, one each" : "games see your DualSense as an Xbox controller") : "", copiers: TRANSLATORS && !HIDHIDE ? ["DS4Windows"] : [], notes: TRANSLATORS ? ["Steam Input and DS4Windows both translating can make games see double input. For a game Steam starts, you can turn Steam Input off in the game's Properties, under Controller.",
        ...(HIDHIDE ? [] : ["Games may see two pads, your own and the copy DS4Windows makes, unless HidHide hides your own."])] : [] });
    },
    ps_steamProperties: () => ok(),
    ps_steamGames: () => ok([{ appId: 1091500, name: "Cyberpunk 2077", installDir: "Cyberpunk 2077" }]),
  };
  // Everything else answers quietly (the harness never changes anything).
  const handler = { get: (t, k) => t[k] || (() => (STATE === "offline" && /check|news|cover/i.test(k) ? offline() : ok({}))) };
  const all = new Proxy(api, handler);
  Object.keys(api).forEach((k) => { window[k] = api[k]; });
  // Functions the UI binds by name but the fixtures don't cover.
  ["ps_play", "ps_load", "ps_steamPick", "ps_savePlayers", "ps_saveSettings", "ps_saveGame", "ps_deleteGame", "ps_addFound", "ps_scan", "ps_open",
    "ps_shortcut", "ps_foundShortcut", "ps_launchFound", "ps_setShelf", "ps_syncNow", "ps_syncResolve", "ps_backupNow", "ps_setBackup", "ps_checkUpdate",
    "ps_setGameSaves", "ps_gameSaveNow", "ps_gameSaveRestore", "ps_gameSaveRestoreLocal", "ps_restoreOpen", "ps_restoreApply", "ps_restoreCancel", "ps_exportPlayer", "ps_importApply",
    "ps_inspectSteam", "ps_inspectExe", "ps_checkPath", "ps_cancelRequest", "ps_ignoreFound", "ps_unhideFound", "ps_foundGame", "ps_addLibraryGame", "ps_saveLibraryPref",
    "ps_setAvatar", "ps_removeAvatar", "ps_setBanner", "ps_removeBanner", "ps_setBackupPassword", "ps_moveInfo", "ps_moveGame", "ps_steamVerify",
    "ps_openGameFolder", "ps_applyHooks", "ps_fixBlocked", "ps_copy", "ps_installUpdate", "ps_quit"].forEach((k) => { if (!window[k]) window[k] = all[k]; });
  // ?pad=ds5,xbox: fake connected controllers, for the glyphs (a DualSense and its Xbox twin here).
  // Press with __harness.pads[i].buttons[b].pressed = true.
  const PAD_IDS = {
    ds5: "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)",
    ds4: "Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)",
    xbox: "Xbox 360 Controller (XInput STANDARD GAMEPAD)",
    switch: "Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)",
    generic: "USB Gamepad (STANDARD GAMEPAD Vendor: 0079 Product: 0006)",
  };
  // ?translators=1: DS4Windows's Xbox twin of the pad, as the Gamepad API shows it.
  const padKeys = (q.get("pad") || "").split(",").filter((k) => PAD_IDS[k]);
  if (TRANSLATORS && padKeys.length && !padKeys.includes("xbox")) padKeys.push("xbox");
  const pads = padKeys.map((k, index) =>
    ({ id: PAD_IDS[k], index, connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) }));
  if (pads.length) {
    navigator.getGamepads = () => pads;
    setTimeout(() => pads.forEach((gamepad) => window.dispatchEvent(Object.assign(new Event("gamepadconnected"), { gamepad }))));
  }
  window.__harness = { players: PLAYERS, found, games, pads, tags: TAGS, shelf, views: VIEWS };
})();
