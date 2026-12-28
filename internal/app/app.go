// Package app is the Lootnest desktop application: window, tray, watcher
// and the API the interface talks to.
package app

import (
	"crypto/rand"
	"embed"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"lootnest/internal/core"
	"lootnest/internal/plat"
)

const (
	Name        = "Lootnest"
	WindowClass = "LootnestMainWindow"
	MutexName   = `Local\Lootnest.SingleInstance.v1`
	UninstallID = "Lootnest"
	bgColor     = 0x0C0C1D // --shell: the title bar is the same plastic as the top bar
	borderColor = 0x2A3142 // --line
	groundColor = 0x0C0C1D // --shell: painted before the page, under the splash
)

// Version is set at build time with -ldflags "-X lootnest/internal/app.Version=..."
var Version = "1.0.0"

//go:embed ui/index.html
var uiHTML string

//go:embed ui/system.css
var uiSystemCSS string

//go:embed ui/app.css
var uiCSS string

// hls.js 1.7.4 (Apache 2.0, assets/THIRD_PARTY_NOTICES.txt) plays Steam's
// trailers, which the store serves only as HLS. It isn't part of the page:
// the page asks for it (ps_vendor) the first time a game has a trailer.
//
//go:embed ui/vendor/hls.min.js
var uiHLS string

// The script is ui/js/*.js joined in name order: one closure in ordered parts.
//
//go:embed ui/js/*.js
var uiJSParts embed.FS

func uiJS() string {
	var b strings.Builder
	files, _ := uiJSParts.ReadDir("ui/js")
	for _, f := range files {
		s, _ := uiJSParts.ReadFile("ui/js/" + f.Name())
		b.Write(s)
	}
	return b.String()
}

// Tilt Warp, Atkinson Hyperlegible Next and Figtree's digits (all three SIL
// Open Font License 1.1), embedded so the window looks the same on every PC
// without going online.
//
//go:embed ui/fonts/*.woff2
var uiFonts embed.FS

// uiFontNames are the files in ui/fonts that system.css asks for.
var uiFontNames = []string{"tilt-warp-latin", "atkinson-next-latin", "atkinson-next-latin-ext", "figtree-latin"}

// Kenney's Interface Sounds (CC0), embedded and inlined like the fonts.
//
//go:embed ui/sounds/*.ogg
var uiSounds embed.FS

// soundsJSON is {name: base64 OGG} for every file in ui/sounds.
func soundsJSON() string {
	m := map[string]string{}
	files, _ := uiSounds.ReadDir("ui/sounds")
	for _, f := range files {
		if b, err := uiSounds.ReadFile("ui/sounds/" + f.Name()); err == nil {
			m[strings.TrimSuffix(f.Name(), ".ogg")] = base64.StdEncoding.EncodeToString(b)
		}
	}
	j, _ := json.Marshal(m)
	return string(j)
}

// inlineFonts puts the fonts in ui/fonts in place of their @FONT:name@
// marks, as base64 for data: URLs.
func inlineFonts(css string) string {
	for _, name := range uiFontNames {
		if b, err := uiFonts.ReadFile("ui/fonts/" + name + ".woff2"); err == nil {
			css = strings.Replace(css, "@FONT:"+name+"@", base64.StdEncoding.EncodeToString(b), 1)
		}
	}
	return css
}

// SystemCSS is the design system (ui/system.css) with its fonts inlined,
// for the installer's page.
func SystemCSS() string { return inlineFonts(uiSystemCSS) }

// pageHTML is the UI with its stylesheet and fonts inlined, and a small
// loader in place of its script. Its Content-Security-Policy allows only
// scripts with a nonce made for each start, images and fonts from data:
// URLs, Steam's image servers and itch.io's and GOG's covers, and nothing
// else: no inline handlers, no fetches.
//
// The script and the sounds aren't in the page itself: WebView2's
// NavigateToString takes at most 2 MB once it has made the page a base64
// data: URL, so about 1.5 MB of HTML, and a page over that shows nothing at
// all (2.23.0's was 1.58 MB: an empty window, "the interface hasn't
// loaded"). The loader asks for the script (ps_vendor "app", appScript) and
// runs it with the page's nonce, as the trailers' hls.js is run.
func pageHTML() string {
	nonce := make([]byte, 18)
	_, _ = rand.Read(nonce)
	n := base64.RawStdEncoding.EncodeToString(nonce)
	h := strings.Replace(uiHTML, "/*@CSS*/", inlineFonts(uiSystemCSS+"\n"+uiCSS), 1)
	h = strings.ReplaceAll(h, "@NONCE@", n)
	return strings.Replace(h, "/*@JS*/", pageLoader, 1)
}

// maxPageHTML is how big pageHTML may be: NavigateToString's 2 MB as base64,
// less room to spare (page_test.go).
const maxPageHTML = 1_200_000

// pageLoader waits for the bindings (they're made as the page is created,
// but ask again if not yet), gets the script and runs it with this
// script's nonce. A failed ask is tried again for ten seconds.
const pageLoader = `(function () {
  var nonce = document.currentScript.nonce, tries = 0;
  function go() {
    if (typeof window.ps_vendor !== "function") { setTimeout(go, 25); return; }
    window.ps_vendor("app").then(function (src) {
      var s = document.createElement("script");
      s.nonce = nonce; s.textContent = src; document.body.append(s);
    }, function () { if (++tries < 40) setTimeout(go, 250); });
  }
  go();
})();`

// appScript is the page's script with the sounds in it, made once.
var appScript = sync.OnceValue(func() string {
	return strings.Replace(uiJS(), "/*@SOUNDS*/{}", soundsJSON(), 1)
})

type App struct {
	w    view // the window and its page (window_windows.go)
	hwnd uintptr

	store *core.Store
	eng   *core.Engine
	env   *core.Env

	mu       sync.Mutex
	cfg      *core.Config
	firstRun bool
	loadErr  string
	sessions map[string]*Session
	pending  string
	pendReq  string
	requests map[string]string // open Steam requests: reqID -> gameID
	ready    bool

	hookMu       sync.Mutex
	hooksPending bool
	found        []core.FoundGame
	scanning     bool
	sources      []core.SourceCheck // what the last scan saw of each source
	sourcesAt    time.Time
	seat         string     // the profile seated in the window ("Who's here")
	bigPicture   bool       // the window is in Big Picture
	hidFor       string     // the game Big Picture's window hid itself for
	openBP       bool       // open in Big Picture once the page is ready
	tv           bool       // TV mode: Big Picture on the primary display for a streaming host (tv.go)
	tvHolder     uint32     // the "--tv" process holding the stream
	tvWasHidden  bool       // the window was in the tray before TV mode
	tvMenuOn     bool       // TV mode's Home menu is over the game
	tvPSDown     bool       // a PlayStation pad's PS button is held
	tvPlaying    string     // the game TV mode started last, for the bar on the PC
	tvKeyHeld    bool       // Ctrl+Shift+F11 is Lootnest's while TV mode is on
	conGame      string     // the game running over Big Picture or TV mode (console.go); show() doesn't forget it
	conWin       uintptr    // that game's window, when Lootnest found it
	conGen       int        // which launch the curtain is following
	conStart     time.Time  // when the last game or app was started from Big Picture or TV mode
	guideOn      bool       // the Home button is being watched
	padFeedOn    bool       // the controller is read for the page (padfeed.go)
	pointerFor   string     // the program over Lootnest the controller is a mouse for (pointer.go)
	pointerRun   bool       // its loop runs
	pad          *padBridge // a PlayStation pad shown to games as an Xbox one (padbridge.go)
	padNote      string     // why the last try couldn't, said once
	openTV       bool       // TV mode was asked for before the page was ready
	safe         bool       // safe mode: started with every optional background piece off
	restartArgs  string     // start Lootnest again with these once this one quits

	page      core.PageSource // the one document that may call ps_*
	dropped   int             // calls from any other since the last log line
	droppedAt time.Time

	platWindow     // the system's own window, besides w (window_linux.go)
	tray           *plat.Tray
	quitting       bool
	trayHintShown  bool
	taskbarCreated uint32
	winShape       [2]bool // the window's frame and maximized, as last told to the page (winframe.go)
	winShapeSent   bool
	exePath        string

	logMu sync.Mutex
}

type Options struct {
	StartHidden bool
	LaunchGame  string
	MigrateErr  error // moving PlaySwap's data folder failed; it's used where it is
	Safe        bool  // --safe-mode, or Shift held at start
}

func newEnv(a *App) *core.Env {
	e := systemEnv(a)
	e.SaveDB = func() *core.SaveDB {
		if a == nil {
			return nil
		}
		a.mu.Lock()
		on := a.cfg != nil && a.cfg.Settings.SaveDB
		a.mu.Unlock()
		if !on {
			return nil
		}
		return loadSaveDB()
	}
	e.PluginSaves = func() []core.PluginSaveDB {
		if a == nil {
			return nil
		}
		return a.plugins().saves
	}
	return e
}

// steamAccount is the Steam account chosen in Settings, or "".
func (a *App) steamAccount() string {
	if a == nil {
		return ""
	}
	a.mu.Lock()
	defer a.mu.Unlock()
	if a.cfg == nil {
		return ""
	}
	return a.cfg.Settings.SteamAccountID
}

// Run starts the app and blocks until it quits.
func Run(opt Options) error {
	a := &App{sessions: map[string]*Session{}, requests: map[string]string{}}
	a.exePath = AppExe()
	finishFromWindows()
	a.store = &core.Store{Dir: DataDir()}
	if err := os.MkdirAll(a.store.Dir, 0o755); err != nil {
		return err
	}
	a.env = newEnv(a)
	a.eng = &core.Engine{Store: a.store, Env: a.env, Log: a.logf, Name: func(id string) string {
		a.mu.Lock()
		defer a.mu.Unlock()
		return a.cfg.PlayerName(id)
	}, Warn: func(title, text string) { a.notify(title, text) }}

	cfg, first, err := a.store.LoadConfig()
	if err != nil {
		a.loadErr = err.Error()
		a.logf("ERROR %v", err)
	}
	if first && len(cfg.Players) > 1 {
		// One profile to start with, yours, named as you are in Windows:
		// add someone else, or runs of your own, whenever you like.
		cfg.Players = cfg.Players[:1]
		if n := windowsUserName(); n != "" {
			cfg.Players[0].Name = n
		}
	}
	a.cfg, a.firstRun = cfg, first
	a.pending = opt.LaunchGame
	a.safe = opt.Safe
	a.openBP = cfg.Settings.OpenBigPicture && !first && !opt.StartHidden && opt.LaunchGame == "" && !a.safe
	a.logf("Lootnest %s started (steam: %q)", Version, a.env.SteamPath)
	if fromWindowsNote != "" {
		a.logf("%s", fromWindowsNote)
	}
	core.ItchTrace = func(host, path string) { a.logf("itch.io: asked %s%s", host, path) }
	core.GogTrace = func(host, path string) { a.logf("GOG: asked %s%s", host, path) }
	if a.safe {
		a.logf("Safe mode: the safety net, Downloads, achievement and update checks, Steam set-up, hotkeys, cloud uploads and backups are off")
	}
	if opt.MigrateErr != nil {
		a.logf("Couldn't move PlaySwap's data to the Lootnest folder yet (%v); using %s for now", opt.MigrateErr, DataDir())
	}
	// A swap cut short when Lootnest closed or the PC turned off is done
	// again first, before anything saves the files in place.
	var recovered []string
	if err == nil && !first {
		var rerr error
		recovered, rerr = a.eng.RecoverSwaps(a.cfg, a.cfg.Settings.BackupsToKeep)
		if rerr != nil {
			a.logf("ERROR %v", rerr)
		}
		go a.finishMods()
	}
	// Games set up by older versions to swap Steam's whole folder for them
	// (with Steam Cloud's records): swap the folders inside it instead.
	if err == nil && !first {
		fixed := false
		for i := range a.cfg.Games {
			changed, serr := a.eng.SplitSteamAppFolder(a.cfg, &a.cfg.Games[i])
			if serr != nil {
				a.logf("ERROR updating the folders of %s: %v", a.cfg.Games[i].Name, serr)
			}
			fixed = fixed || changed
		}
		// A key saved in plain text by an earlier version gets encrypted.
		if k := a.cfg.Settings.SteamAPIKey; k != "" && !strings.HasPrefix(k, secretPrefix) {
			if enc, perr := protectSecret(k); perr == nil {
				a.cfg.Settings.SteamAPIKey, fixed = enc, true
			}
		}
		if k := a.cfg.Settings.GridDBKey; k != "" && !strings.HasPrefix(k, secretPrefix) {
			if enc, perr := protectSecret(k); perr == nil {
				a.cfg.Settings.GridDBKey, fixed = enc, true
			}
		}
		if k := a.cfg.Settings.ItchKey; k != "" && !strings.HasPrefix(k, secretPrefix) {
			if enc, perr := protectSecret(k); perr == nil {
				a.cfg.Settings.ItchKey, fixed = enc, true
			}
		}
		// Runs made before they had a game: tied to the one game they have
		// files in.
		if core.AssignRunGames(a.cfg, a.hasFiles(a.store.LoadState())) {
			a.logf("Runs are per game now: older runs were tied to the game they have files in")
			fixed = true
		}
		if fixed {
			if serr := a.store.SaveConfig(a.cfg); serr != nil {
				a.logf("ERROR %v", serr)
			}
		}
	}

	plat.EnableDPIAwareness()
	plat.AllowDarkMenus()
	dpi := plat.SystemDPI()
	scale := func(v int) int { return v * dpi / 96 }

	if err := a.openWindow(opt, dpi, scale); err != nil {
		return err
	}

	cleanRestoreLeftovers()
	a.bind()
	a.w.SetHtml(pageHTML())

	a.tray = plat.NewTray(a.hwnd, dpi)
	plat.SetToastFailed(func(t plat.Toast, err error) {
		// The note over the game couldn't be made: say why in the log, and
		// show it as a Windows notification instead.
		a.logf("ERROR a note over the game couldn't be shown (%v); it went to Windows' notifications", err)
		if a.tray != nil {
			a.ui(func() { a.tray.Notify(t.Title, strings.TrimSpace(t.Kicker+". "+t.Line)) })
		}
	})
	a.tray.Add(Name)
	a.trayReady()
	if len(recovered) > 0 {
		names := make([]string, len(recovered))
		a.mu.Lock()
		for i, id := range recovered {
			names[i] = a.gameName(id)
		}
		a.mu.Unlock()
		a.notify("Finished an interrupted swap", "Lootnest closed in the middle of loading a profile's files for "+strings.Join(names, ", ")+". It's finished now, and nobody's saves were changed.")
	}

	if !opt.StartHidden || opt.LaunchGame != "" {
		a.show()
	}
	go a.watch()
	go a.watchUI()
	go a.batteryLoop()
	a.watchEmergency()
	go func() {
		a.mu.Lock()
		tv := a.tv
		a.mu.Unlock()
		if !tv {
			a.tvTaskbarAtStart() // a TV mode that didn't end left it hidden
		}
		time.Sleep(2 * time.Second)
		a.startScan()
		if a.safe {
			return
		}
		a.autoHooks()
		go func() { a.recoverJobs(); a.syncScripts() }()
		go a.linkAtStart()
		a.nexusAtStart()
		go a.watchUpdates()
		go a.cleanupLegacy()
		go a.watchGameSaves()
		time.Sleep(time.Minute)
		a.backupIfDue()
	}()
	go func() {
		time.Sleep(20 * time.Second)
		a.mu.Lock()
		ready := a.ready
		a.mu.Unlock()
		if !ready {
			a.logf("WARNING the interface hasn't loaded after 20s (WebView2 problem?)")
		}
	}()
	a.w.Run()
	a.tray.Remove()
	a.logf("Lootnest quit")
	if a.restartArgs != "" {
		if err := plat.StartDetached(a.exePath, a.restartArgs, dirOf(a.exePath)); err != nil {
			a.logf("ERROR couldn't start Lootnest again: %v", err)
		}
	}
	return nil
}

// fromPage lets only the window's own page call ps_* (core.PageSource).
// Other calls are dropped, with a log line at most once a minute.
func (a *App) fromPage(src string) bool {
	if a.page.Trusted(src) {
		return true
	}
	a.dropped++
	if time.Since(a.droppedAt) > time.Minute {
		a.logf("WARNING ignored %d call(s) to Lootnest from a document that isn't its own page", a.dropped)
		a.dropped, a.droppedAt = 0, time.Now()
	}
	return false
}

// restart quits and starts Lootnest again, in safe mode or normally.
func (a *App) restart(safe bool) {
	a.quit(false)
	if a.quitting {
		a.restartArgs = "--restarted"
		if safe {
			a.restartArgs += " --safe-mode"
		}
	}
}

func (a *App) apiRestart(safe bool) { a.ui(func() { a.restart(safe) }) }

// ----------------------------------------------------------- window glue --

func (a *App) hook(hwnd, msg, wp, lp uintptr) (uintptr, bool) {
	switch {
	case msg == plat.WM_NCCALCSIZE:
		return plat.FrameSize(hwnd, wp, lp) // the caption is the page's (winframe.go)
	case msg == plat.WM_SIZE:
		a.noteWinSize()
	case msg == plat.WM_CLOSE:
		if a.quitting {
			return 0, false
		}
		a.mu.Lock()
		toTray := a.cfg.Settings.CloseToTray
		a.mu.Unlock()
		if toTray {
			a.cancelRequests()
			plat.ShowWindow(hwnd, plat.SW_HIDE)
			if !a.trayHintShown && a.tray != nil {
				a.trayHintShown = true
				a.tray.Notify("Lootnest is still running", "It keeps watching your games from the tray. Right-click the icon to quit.")
			}
			return 0, true
		}
		a.quit(false)
		return 0, true
	case msg == plat.WM_COPYDATA:
		if cmd, ok := plat.ReadCommand(lp); ok {
			if strings.HasPrefix(cmd, "tv:") || strings.HasPrefix(cmd, "tv?:") {
				return a.tvCommand(cmd), true
			}
			a.handleCommand(cmd)
			return 1, true
		}
	case msg == plat.WM_INPUT:
		// A PlayStation pad's PS button, in TV mode or Big Picture (tvHome),
		// and the rest of it for the page when it can't read it (padfeed.go).
		if r, ok := plat.RawPSReport(lp); ok {
			notePSPad(r)
			down := r.PS
			a.mu.Lock()
			pressed := down && !a.tvPSDown
			a.tvPSDown = down
			a.mu.Unlock()
			if pressed {
				a.tvHome()
			}
		}
	case msg == plat.WM_DISPLAYCHANGE:
		// A streaming host adds or removes its display: TV mode follows
		// the primary one.
		a.mu.Lock()
		tv := a.tv
		a.mu.Unlock()
		if tv && plat.IsVisible(hwnd) {
			plat.FullscreenPrimary(hwnd)
		}
	case msg == plat.WM_TRAY:
		switch lp & 0xFFFF {
		case plat.NIN_SELECT, plat.NIN_KEYSELECT, plat.WM_LBUTTONUP, plat.NIN_BALLOONUSERCLICK:
			a.show()
		case plat.WM_CONTEXTMENU, plat.WM_RBUTTONUP:
			a.trayMenu()
		}
		return 0, true
	case msg == plat.WM_HOTKEY && wp == hotkeyPoint:
		a.quickPoint()
		return 0, true
	case msg == plat.WM_HOTKEY && wp == hotkeyShot:
		a.quickShot()
		return 0, true
	case msg == plat.WM_HOTKEY && wp == hotkeyFPS:
		go a.fpsToggle()
		return 0, true
	case msg == plat.WM_HOTKEY && wp == hotkeyTV:
		a.logf("TV mode off: Ctrl+Shift+F11 on the PC")
		a.leaveTV()
		return 0, true
	case msg == plat.WM_DPICHANGED:
		plat.ApplyDPIRect(hwnd, lp)
		return 0, true
	case a.taskbarCreated != 0 && uint32(msg) == a.taskbarCreated:
		if a.tray != nil {
			a.tray.Add(Name)
			a.updateTrayTip()
		}
		return 0, true
	}
	return 0, false
}

func (a *App) trayMenu() {
	items, ids := a.trayItems()
	a.trayChoose(plat.ShowMenu(a.hwnd, items), ids)
}

// trayItems are the tray menu's lines, and the games its Play lines start.
func (a *App) trayItems() ([]plat.MenuItem, []string) {
	a.mu.Lock()
	defer a.mu.Unlock()
	items := []plat.MenuItem{}
	for _, s := range a.sessions {
		if s.Phase == "playing" {
			items = append(items, plat.MenuItem{Text: fmt.Sprintf("%s is playing %s", a.cfg.PlayerName(s.PlayerID), a.gameName(s.GameID)), Disabled: true, ID: 9999})
		}
	}
	if a.tv {
		items = append(items, plat.MenuItem{ID: 5, Text: "Leave TV mode"})
	}
	items = append(items, plat.MenuItem{ID: 1, Text: "Open Lootnest"}, plat.MenuItem{ID: 3, Text: "Big Picture"}, plat.MenuItem{Sep: true})
	games := a.cfg.Games
	for i, g := range games {
		if i >= 15 {
			break
		}
		items = append(items, plat.MenuItem{ID: 100 + i, Text: "Play " + strings.ReplaceAll(g.Name, "&", "&&") + "…"})
	}
	if len(games) > 0 {
		items = append(items, plat.MenuItem{Sep: true})
	}
	restart := "Restart in safe mode"
	if a.safe {
		restart = "Restart normally"
	}
	items = append(items, plat.MenuItem{ID: 4, Text: restart}, plat.MenuItem{ID: 2, Text: "Quit Lootnest"})
	ids := make([]string, len(games))
	for i, g := range games {
		ids[i] = g.ID
	}
	return items, ids
}

// trayChoose does what the tray menu's line id says.
func (a *App) trayChoose(id int, ids []string) {
	switch {
	case id == 1:
		a.show()
	case id == 2:
		a.quit(false)
	case id == 3:
		a.show()
		a.emit("bigPicture", map[string]any{"on": true})
	case id == 4:
		a.restart(!a.safe)
	case id == 5:
		a.logf("TV mode off: left from the tray")
		a.leaveTV()
	case id >= 100 && id-100 < len(ids):
		a.requestLaunch(ids[id-100], "")
	}
}

func (a *App) handleCommand(cmd string) {
	switch {
	case cmd == "show":
		a.show()
	case strings.HasPrefix(cmd, "launch:"):
		a.requestLaunch(strings.TrimPrefix(cmd, "launch:"), "")
	case strings.HasPrefix(cmd, "steam:"):
		parts := strings.SplitN(strings.TrimPrefix(cmd, "steam:"), ":", 2)
		if len(parts) == 2 {
			if id, err := strconv.Atoi(parts[0]); err == nil {
				a.handleSteamRequest(id, parts[1])
			}
		}
	case strings.HasPrefix(cmd, "blocked:"):
		if id, err := strconv.Atoi(strings.TrimPrefix(cmd, "blocked:")); err == nil {
			a.handleSteamBlocked(id)
		}
	case cmd == "safe":
		if a.safe {
			a.show()
		} else {
			a.restart(true)
		}
	case cmd == "quit-now":
		a.quit(true)
	}
}

// requestLaunch brings the window up with the "who's playing?" picker.
// reqID is set when Steam is waiting for the answer.
func (a *App) requestLaunch(gameID, reqID string) {
	a.show()
	a.mu.Lock()
	ready := a.ready
	if !ready {
		a.pending, a.pendReq = gameID, reqID
	}
	a.mu.Unlock()
	if ready {
		a.emit("launch", map[string]any{"gameId": gameID, "reqId": reqID})
	}
}

func (a *App) quit(force bool) {
	if !force {
		a.mu.Lock()
		var playing []string
		for _, s := range a.sessions {
			if s.Phase == "playing" || s.Phase == "launching" {
				playing = append(playing, fmt.Sprintf("%s (%s)", a.gameName(s.GameID), a.cfg.PlayerName(s.PlayerID)))
			}
		}
		a.mu.Unlock()
		if name := movingName(); name != "" {
			plat.MessageBox(a.hwnd, "Lootnest is moving "+name+" to another drive. Quit once it's done; Lootnest tells you when.", Name, plat.MB_OK|plat.MB_ICONINFORMATION)
			return
		}
		if len(playing) > 0 {
			msg := "Still playing: " + strings.Join(playing, ", ") + ".\n\nIf Lootnest quits now, that progress is saved the next time you pick a profile for the game in Lootnest. Quit anyway?"
			if plat.MessageBox(a.hwnd, msg, Name, plat.MB_YESNO|plat.MB_ICONQUESTION|plat.MB_DEFBUTTON2) != plat.IDYES {
				return
			}
		}
	}
	a.quitting = true
	a.cancelRequests()
	if a.tray != nil {
		a.tray.Remove()
	}
	a.closeWindow()
}

// show brings the window up and makes sure the web view inside it is
// visible and sized (it can stay blank if the window was created hidden).
// Once shown, the window is no longer hidden for a game Big Picture started.
func (a *App) show() {
	a.mu.Lock()
	a.hidFor = ""
	a.mu.Unlock()
	a.checkIfStale()
	a.present()
	if a.w != nil {
		a.w.RefreshView()
	}
}

// ui runs f on the UI thread.
func (a *App) ui(f func()) {
	if a.w != nil {
		a.w.Dispatch(f)
	}
}

func (a *App) emit(typ string, payload map[string]any) {
	if payload == nil {
		payload = map[string]any{}
	}
	payload["type"] = typ
	b, err := json.Marshal(payload)
	if err != nil {
		return
	}
	a.ui(func() { a.w.Eval("window.__ps&&window.__ps(" + string(b) + ")") })
}

func (a *App) notify(title, text string) {
	a.mu.Lock()
	on := a.cfg.Settings.Notifications
	a.mu.Unlock()
	if on && a.tray != nil {
		a.ui(func() { a.tray.Notify(title, text) })
	}
}

// ------------------------------------------------------------------- log --

func (a *App) logf(format string, args ...any) {
	a.logMu.Lock()
	defer a.logMu.Unlock()
	p := a.store.LogPath()
	if st, err := os.Stat(p); err == nil && st.Size() > 1<<20 {
		_ = os.Rename(p, p+".1")
	}
	f, err := os.OpenFile(p, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o644)
	if err != nil {
		return
	}
	defer f.Close()
	fmt.Fprintf(f, "[%s] %s\r\n", time.Now().Format("2006-01-02 15:04:05"), fmt.Sprintf(format, args...))
}

func dirOf(p string) string { return filepath.Dir(p) }

// windowsUserName is the signed-in user's name, as a profile's name: up to
// 24 characters, first letter capitalised ("cris" becomes "Cris").
func windowsUserName() string {
	n := strings.TrimSpace(os.Getenv("USERNAME"))
	if n == "" {
		n = strings.TrimSpace(os.Getenv("USER")) // Linux
	}
	if n == "" || strings.EqualFold(n, "root") || strings.EqualFold(n, "user") || strings.EqualFold(n, "admin") || strings.EqualFold(n, "administrator") {
		return ""
	}
	r := []rune(n)
	if len(r) > 24 {
		r = r[:24]
	}
	r[0] = []rune(strings.ToUpper(string(r[0])))[0]
	return string(r)
}
