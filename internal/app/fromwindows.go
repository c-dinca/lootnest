package app

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
	"time"

	"lootnest/internal/core"
)

// Bring Lootnest from Windows (core/fromwindows.go), on Linux: the user
// points at the data folder Lootnest made on Windows, read on a mounted
// drive or from a copy, sees what comes and what doesn't, and the folder
// is copied beside Lootnest's own; the next start puts it in place.

// fromWindowsNote is what the start found to put in place, for the log.
var fromWindowsNote string

// finishFromWindows puts the folder brought from Windows in place before
// anything reads Lootnest's data folder (Run).
func finishFromWindows() {
	ok, aside, err := core.FinishFromWindows(DataDir(), time.Now())
	switch {
	case err != nil:
		fromWindowsNote = "ERROR putting Lootnest's folder from Windows in place: " + err.Error()
	case ok && aside != "":
		fromWindowsNote = "Lootnest's folder from Windows is in place; the one from before is kept in " + aside
	case ok:
		fromWindowsNote = "Lootnest's folder from Windows is in place"
	}
}

// winRoots are where a Windows data folder may be: every mounted drive
// that may be Windows', and the home folder (a copy kept there).
func winRoots() []string {
	roots := core.LinuxMounts()
	if h, err := os.UserHomeDir(); err == nil {
		roots = append(roots, h)
	}
	return roots
}

// apiWinFind lists the Windows data folders found on this PC.
func (a *App) apiWinFind() (map[string]any, error) {
	if a.env.OS != "linux" {
		return nil, errors.New("This brings Lootnest from Windows to Linux; it's for Lootnest on Linux.")
	}
	found := core.FindWindowsData(winRoots())
	if found == nil {
		found = []core.WindowsData{}
	}
	return map[string]any{"found": found}, nil
}

// winHere says whether Lootnest here already has something of its own.
func (a *App) winHere() bool {
	recent := len(a.store.LoadRecent()) > 0
	a.mu.Lock()
	defer a.mu.Unlock()
	return recent || len(a.cfg.Games) > 0 || len(a.cfg.Players) > 1 || len(a.cfg.Tags) > 0
}

func (a *App) winPlan(dir string) (*core.FromWindowsPlan, error) {
	dir = filepath.Clean(strings.TrimSpace(dir))
	if dir == "" || dir == "." {
		return nil, errors.New("Choose the folder first.")
	}
	if strings.EqualFold(dir, filepath.Clean(DataDir())) {
		return nil, errors.New("That's Lootnest's own folder on this PC.")
	}
	return core.PlanFromWindows(dir, a.env, a.libraryGames(), core.LinuxMounts(), a.winHere())
}

// apiWinPlan answers with a "winPlan" event: what bringing dir here does.
func (a *App) apiWinPlan(dir string) error {
	if a.env.OS != "linux" {
		return errors.New("This is for Lootnest on Linux.")
	}
	go func() {
		out := map[string]any{"req": dir}
		if p, err := a.winPlan(dir); err != nil {
			out["error"] = err.Error()
		} else {
			out["plan"] = p
		}
		a.emit("winPlan", out)
	}()
	return nil
}

// apiWinApply copies dir beside Lootnest's folder, rewritten for this PC,
// and starts Lootnest again to put it in place; "winDone" says how it went.
func (a *App) apiWinApply(dir string) error {
	if a.env.OS != "linux" {
		return errors.New("This is for Lootnest on Linux.")
	}
	if g := a.gameRunning(); g != "" {
		return errors.New("Close " + g + " first.")
	}
	go func() {
		p, err := a.winPlan(dir)
		if err == nil {
			_, err = core.ApplyFromWindows(p, a.env, DataDir(), time.Now())
		}
		if err != nil {
			a.logf("ERROR bringing Lootnest from Windows (%s): %v", dir, err)
			a.emit("winDone", map[string]any{"error": "Nothing changed here: " + err.Error()})
			return
		}
		a.logf("Brought Lootnest from Windows (%s): %d profiles, %d games with profiles; it's put in place at the next start",
			p.Src, p.Profiles, len(p.Games))
		a.emit("winDone", map[string]any{"ok": true})
		time.Sleep(1500 * time.Millisecond)
		a.ui(func() { a.restart(false) })
	}()
	return nil
}

// fillPrefixes finishes games with profiles brought from Windows once
// they're here: a game that wasn't installed then is pointed at the one
// found by its name (core.AdoptWinGames), and a game without its Wine
// prefix gets it once Proton or Wine has made it. After each scan and
// before a swap of such a game, on Linux only.
func (a *App) fillPrefixes() {
	if a.env.OS != "linux" {
		return
	}
	a.mu.Lock()
	before := a.cfg.Clone()
	found := append([]core.FoundGame{}, a.found...)
	a.mu.Unlock()

	// Worked out on a copy, without the lock (the prefix lookups read the
	// disk), then put into the config as it is by then: only into games
	// that haven't changed meanwhile, so an edit saved since stays.
	cfg := before.Clone()
	for _, name := range core.AdoptWinGames(cfg, found, a.env) {
		a.logf("%s brought from Windows is the copy found here", name)
	}
	for i := range cfg.Games {
		g := &cfg.Games[i]
		if g.Prefix != "" {
			continue
		}
		switch g.Launch.Type {
		case "steam":
			g.Prefix = a.newPrefix(g.Launch.AppID, "")
		case "exe", "uri":
			// A launcher's game (Heroic, Lutris, Bottles) runs in the
			// launcher's prefix, as the scan read it; only a plain folder
			// game falls back to Wine's own (exe games).
			pf, launcher := launcherPrefix(g, found, a.env)
			g.Prefix = pf
			if g.Prefix == "" && !launcher && g.Launch.Type == "exe" {
				if exe, err := a.env.ResolveExe(g.Launch.Exe); err == nil && g.Launch.Exe != "" {
					g.Prefix = a.newPrefix(0, exe)
				}
			}
		}
		if g.Prefix != "" {
			a.logf("%s runs in the Wine prefix %s", g.Name, g.Prefix)
		}
	}
	type change struct{ was, now core.Game }
	var changes []change
	for i, g := range cfg.Games {
		was := before.Games[i]
		if g.Launch != was.Launch || g.Prefix != was.Prefix || g.WinPaths != was.WinPaths {
			changes = append(changes, change{was, g})
		}
	}
	if len(changes) == 0 {
		return
	}
	a.mu.Lock()
	now := a.cfg.Clone()
	a.mu.Unlock()
	put := 0
	for _, c := range changes {
		g := now.Game(c.was.ID)
		if g == nil || g.Launch != c.was.Launch || g.Prefix != c.was.Prefix || g.WinPaths != c.was.WinPaths {
			continue // changed since: that change stays
		}
		g.Launch, g.Paths, g.Prefix, g.WinPaths = c.now.Launch, c.now.Paths, c.now.Prefix, c.now.WinPaths
		put++
	}
	if put == 0 {
		return
	}
	if err := a.saveConfig(now); err != nil {
		a.logf("ERROR saving the games brought from Windows: %v", err)
	}
}

// launcherPrefix is the prefix the scan found for the game's copy here
// (same start link, else same program), and whether that copy is a
// launcher's (Heroic, Lutris, Bottles: started by its link), whose prefix
// is the launcher's to make, never Wine's own.
func launcherPrefix(g *core.Game, found []core.FoundGame, env *core.Env) (string, bool) {
	where := func(raw string) string {
		if p, err := env.ResolveExe(raw); err == nil {
			return filepath.Clean(p)
		}
		if raw == "" {
			return ""
		}
		return filepath.Clean(raw)
	}
	exe := where(g.Launch.Exe)
	launcher := false
	for _, f := range found {
		same := g.Launch.URI != "" && f.URI == g.Launch.URI
		if !same && exe != "" {
			same = where(f.Exe) == exe
		}
		if !same {
			continue
		}
		if f.Prefix != "" {
			return f.Prefix, true
		}
		launcher = launcher || f.URI != ""
	}
	return "", launcher
}

// gameNow is a copy of a game as the config has it now, nil if it's gone.
func (a *App) gameNow(id string) *core.Game {
	a.mu.Lock()
	defer a.mu.Unlock()
	if g := a.cfg.Game(id); g != nil {
		c := *g
		return &c
	}
	return nil
}
