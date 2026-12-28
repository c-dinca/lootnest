//go:build !windows

package core

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"
)

// winFixture is a Linux home (linuxFixture) with Windows' drives mounted:
// C: at /mnt/win, holding Lootnest's Windows data folder, and F: at
// /mnt/data, holding a folder game and backups.
type winFixture struct {
	*linuxFixture
	c, f, src string
	found     []FoundGame
}

func newWinFixture(t *testing.T) *winFixture {
	t.Helper()
	w := &winFixture{linuxFixture: newLinuxFixture(t)}
	w.c, w.f = filepath.Join(w.root, "mnt", "win"), filepath.Join(w.root, "mnt", "data")
	w.src = filepath.Join(w.c, "Users", "Cristian", "AppData", "Local", "Lootnest")
	write(t, filepath.Join(w.c, "Program Files (x86)", "Steam", "steam.exe"), "MZ")
	write(t, filepath.Join(w.f, "Games", "Hollow Path", "hollow.exe"), "MZ")
	write(t, filepath.Join(w.f, "Games", "Hollow Path", "Saves", "slot1.sav"), "windows save")
	_ = os.MkdirAll(filepath.Join(w.f, "Backups"), 0o755)
	// Wine's own prefix, for folder games.
	wine := filepath.Join(w.home, ".wine")
	write(t, filepath.Join(wine, "system.reg"), "WINE REGISTRY Version 2")
	_ = os.MkdirAll(filepath.Join(wine, "drive_c", "windows"), 0o755)
	_ = os.MkdirAll(filepath.Join(wine, "drive_c", "users", "alex"), 0o755)

	cfg := &Config{
		Version: ConfigVersion,
		Players: []Player{{ID: "p1", Name: "Alex", Color: "#3b82f6"}, {ID: "p2", Name: "Sam", Color: "#22c55e"}},
		Games: []Game{
			{ID: "ashen", Name: "Ashen Ring", Launch: Launch{Type: "steam", AppID: protonID},
				Paths: []PathEntry{{ID: "loc-1", Path: `%APPDATA%\AshenRing`}}},
			{ID: "hollow", Name: "Hollow Path", Launch: Launch{Type: "exe", Exe: `F:\Games\Hollow Path\hollow.exe`}, ProcessName: "hollow.exe",
				Paths: []PathEntry{{ID: "loc-1", Path: `f:\games\hollow path\saves`}, {ID: "loc-2", Path: `C:\Users\Cristian\Documents\Hollow`}}},
		},
		Settings: Settings{SteamAPIKey: "dpapi:AAAA", BackupDir: `F:\Backups`, GameDirs: []string{`F:\Games`, `D:\Gone`}, SteamAccountID: "4242"},
		Tags:     map[string][]string{`dir:f:\games\other game`: {"Co-op"}, "steam:1245620": {"Favourites"}},
		Offline:  map[string][]string{"game:hollow": {"hollow.exe"}},
	}
	b, _ := json.MarshalIndent(cfg, "", "  ")
	write(t, filepath.Join(w.src, "config.json"), string(b))
	write(t, filepath.Join(w.src, "state.json"), `{"ashen":"p1","hollow":"p2"}`)
	write(t, filepath.Join(w.src, "recent.json"), `{"dir:f:\\games\\other game":{"at":"2026-12-20T20:00:00Z","player":"p1"}}`)
	write(t, filepath.Join(w.src, "profiles", "p1", "ashen", "loc-1", "slot0.sav"), "alex's save")
	write(t, filepath.Join(w.src, "profiles", "p2", "hollow", "loc-1", "slot1.sav"), "sam's save")
	write(t, filepath.Join(w.src, "profiles", "p1", "ashen", initMarker), "2026-12-20T20:00:00Z")
	write(t, filepath.Join(w.src, "profiles", "p2", "hollow", initMarker), "2026-12-20T20:00:00Z")
	write(t, filepath.Join(w.src, "WebView2", "Default", "Cookies"), "x")
	write(t, filepath.Join(w.src, "link.json"), `{"password":"dpapi:BBBB"}`)
	write(t, filepath.Join(w.src, "lootnest.log"), "log")
	write(t, filepath.Join(w.src, "savepoints", gameFileKey(`dir:f:\games\other game`), "p1", "point.json"), "{}")
	w.found = []FoundGame{
		{Key: "steam:1245620", Name: "Ashen Ring", Source: "steam", AppID: protonID, Dir: filepath.Join(w.steam, "steamapps", "common", "Ashen Ring")},
		{Key: "heroic:legendary:abc", Name: "Other Game", Source: "heroic", Dir: filepath.Join(w.home, "Games", "Heroic", "OtherGame")},
	}
	return w
}

func TestWinAbsAndUserPaths(t *testing.T) {
	if l, parts, ok := winAbs(`f:\Games\X\x.exe`); !ok || l != "F" || !slices.Equal(parts, []string{"Games", "X", "x.exe"}) {
		t.Fatalf("winAbs: %q %v %v", l, parts, ok)
	}
	if _, _, ok := winAbs(`F:\Games\..\Windows`); ok {
		t.Fatal("a path going up is refused")
	}
	if _, _, ok := winAbs(`%APPDATA%\X`); ok {
		t.Fatal("a token is not a Windows path")
	}
	for in, want := range map[string]string{
		`C:\Users\Cristian\AppData\Roaming\Game\Saves`:   `%APPDATA%\Game\Saves`,
		`C:\Users\Cristian\AppData\LocalLow\Studio\Game`: `{LOCALLOW}\Studio\Game`,
		`C:\Users\Cristian\AppData\Local\Game`:           `%LOCALAPPDATA%\Game`,
		`C:\Users\Cristian\Documents\My Games\X`:         `{DOCUMENTS}\My Games\X`,
		`C:\Users\Cristian\OneDrive\Documents\X`:         `{DOCUMENTS}\X`,
		`C:\Users\Cristian\Saved Games\X`:                `{SAVEDGAMES}\X`,
		`C:\Users\Cristian\.game`:                        `%USERPROFILE%\.game`,
	} {
		if got, ok := winUserPath(in); !ok || got != want {
			t.Errorf("%s: %q, want %q", in, got, want)
		}
	}
	if _, ok := winUserPath(`D:\Games\X`); ok {
		t.Fatal("a path outside a user's folder")
	}
}

func TestParseMounts(t *testing.T) {
	got := parseMounts(`/dev/nvme0n1p2 / btrfs rw 0 0
/dev/nvme0n1p1 /boot/efi vfat rw 0 0
/dev/sda1 /run/media/alex/Data\040Disk ntfs3 rw 0 0
/dev/nvme1n1p3 /mnt/windows fuseblk ro 0 0
tmpfs /tmp tmpfs rw 0 0
`)
	if !slices.Equal(got, []string{"/run/media/alex/Data Disk", "/mnt/windows"}) {
		t.Fatalf("mounts: %q", got)
	}
}

func TestGuessDrives(t *testing.T) {
	w := newWinFixture(t)
	d := GuessDrives([]string{`F:\Games\Hollow Path\hollow.exe`, `C:\Program Files (x86)\Steam\steam.exe`, `c:\users\cristian\appdata`, `D:\Gone\x`},
		[]string{w.c, w.f})
	if d["C"] != w.c || d["F"] != w.f || d["D"] != "" {
		t.Fatalf("drives: %v", d)
	}
	if p, ok := d.Path(`f:\games\hollow path\saves\new`); !ok || p != filepath.Join(w.f, "Games", "Hollow Path", "Saves", "new") {
		t.Fatalf("a path keeps the spelling on disk: %q %v", p, ok)
	}
}

func TestFindWindowsData(t *testing.T) {
	w := newWinFixture(t)
	got := FindWindowsData([]string{w.c, w.f})
	if len(got) != 1 || got[0].Dir != w.src || got[0].Profiles != 2 || got[0].Games != 2 {
		t.Fatalf("found: %+v", got)
	}
	// A copy somewhere else is found too.
	cp := filepath.Join(w.f, "Kept", "Lootnest")
	if err := Mirror(w.src, cp); err != nil {
		t.Fatal(err)
	}
	if got := FindWindowsData([]string{w.f}); len(got) != 1 || got[0].Dir != cp {
		t.Fatalf("the copy: %+v", got)
	}
	// Lootnest's own folder from Linux is not Windows'.
	linux := filepath.Join(w.home, ".local", "share", "lootnest")
	write(t, filepath.Join(linux, "config.json"), `{"version":1,"games":[{"id":"a","name":"A","launch":{"type":"steam","appId":1},"prefix":"%HOME%/x"}]}`)
	if _, _, err := ReadWindowsData(linux); err == nil {
		t.Fatal("Linux's own data read as Windows'")
	}
}

func TestFromWindows(t *testing.T) {
	w := newWinFixture(t)
	before, _ := os.ReadFile(filepath.Join(w.src, "config.json"))
	p, err := PlanFromWindows(w.src, w.env, w.found, []string{w.c, w.f}, true)
	if err != nil {
		t.Fatal(err)
	}
	if p.Drives["C"] != w.c || p.Drives["F"] != w.f || !slices.Equal(p.NoDrive, []string{"D:"}) {
		t.Fatalf("drives: %v, not here %v", p.Drives, p.NoDrive)
	}
	if len(p.Games) != 2 || !p.Games[0].Found || !p.Games[1].Found || p.Games[0].Saves != 1 {
		t.Fatalf("games: %+v", p.Games)
	}
	if !slices.Equal(p.Secrets, []string{"Steam Web API key"}) || len(p.Left) != 2 || len(p.Missing) != 0 {
		t.Fatalf("secrets %v, left %v, missing %v", p.Secrets, p.Left, p.Missing)
	}
	if p.Blocked != "" {
		t.Fatal(p.Blocked)
	}

	data := w.env.DataDir
	write(t, filepath.Join(data, "config.json"), `{"version":1}`)
	stage, err := ApplyFromWindows(p, w.env, data, time.Date(2026, 12, 28, 12, 0, 0, 0, time.UTC))
	if err != nil {
		t.Fatal(err)
	}
	if after, _ := os.ReadFile(filepath.Join(w.src, "config.json")); string(after) != string(before) {
		t.Fatal("the Windows folder changed")
	}
	for _, gone := range []string{"WebView2", "link.json", "lootnest.log", "library.json"} {
		if exists(filepath.Join(stage, gone)) {
			t.Errorf("%s came along", gone)
		}
	}
	if b, _ := os.ReadFile(filepath.Join(stage, "profiles", "p2", "hollow", "loc-1", "slot1.sav")); string(b) != "sam's save" {
		t.Fatalf("Sam's save: %q", b)
	}

	st := &Store{Dir: stage}
	cfg, _, err := st.LoadConfig()
	if err != nil {
		t.Fatal(err)
	}
	ashen, hollow := cfg.Game("ashen"), cfg.Game("hollow")
	if ashen.Prefix != w.env.Tokenize(w.pfx) {
		t.Fatalf("Ashen Ring's prefix: %q", ashen.Prefix)
	}
	if hollow.Launch.Exe != filepath.Join(w.f, "Games", "Hollow Path", "hollow.exe") || hollow.Prefix != "%HOME%/.wine" {
		t.Fatalf("Hollow Path: %q in %q", hollow.Launch.Exe, hollow.Prefix)
	}
	if hollow.Paths[0].Path != filepath.Join(w.f, "Games", "Hollow Path", "Saves") || hollow.Paths[1].Path != `{DOCUMENTS}\Hollow` {
		t.Fatalf("Hollow Path's saves: %+v", hollow.Paths)
	}
	// Read in its prefix, the Documents token is the prefix's.
	e, err := w.env.For(hollow.Prefix)
	if err != nil {
		t.Fatal(err)
	}
	if got, err := e.Resolve(hollow.Paths[1].Path); err != nil || !strings.HasPrefix(got, filepath.Join(w.home, ".wine", "drive_c")) {
		t.Fatalf("resolved: %q %v", got, err)
	}
	s := cfg.Settings
	if s.SteamAPIKey != "" || s.BackupDir != filepath.Join(w.f, "Backups") || !slices.Equal(s.GameDirs, []string{filepath.Join(w.f, "Games")}) || s.SteamAccountID != "" {
		t.Fatalf("settings: %+v", s)
	}
	if cfg.Offline != nil || !slices.Equal(cfg.Tags["heroic:legendary:abc"], []string{"Co-op"}) || cfg.Tags[`dir:f:\games\other game`] != nil {
		t.Fatalf("offline %v, tags %v", cfg.Offline, cfg.Tags)
	}
	if rec := st.LoadRecent(); rec["heroic:legendary:abc"].Player != "p1" {
		t.Fatalf("recent: %v", rec)
	}
	if !exists(filepath.Join(st.SavePointsDir("heroic:legendary:abc"), "p1", "point.json")) {
		t.Fatal("the save points moved with the key")
	}
	if got := st.LoadState(); got["ashen"] != OwnerNobody || got["hollow"] != OwnerNobody {
		t.Fatalf("state: %v", got)
	}

	ok, aside, err := FinishFromWindows(data, time.Date(2026, 12, 28, 12, 1, 0, 0, time.UTC))
	if err != nil || !ok {
		t.Fatal(ok, err)
	}
	if b, _ := os.ReadFile(filepath.Join(aside, "config.json")); string(b) != `{"version":1}` {
		t.Fatalf("Lootnest's own folder is kept aside: %q", b)
	}
	if !exists(filepath.Join(data, FromWindowsMarker)) || exists(stage) {
		t.Fatal("the folder from Windows is in place")
	}
	if ok, _, _ := FinishFromWindows(data, time.Now()); ok {
		t.Fatal("only once")
	}
}

func TestFromWindowsBlockedByAnUnfinishedSwap(t *testing.T) {
	w := newWinFixture(t)
	write(t, filepath.Join(w.src, "swaps.json"), `{"ashen":{"player":"p1","to":"p2","at":"2026-12-20T20:00:00Z"}}`)
	p, err := PlanFromWindows(w.src, w.env, w.found, []string{w.c, w.f}, false)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(p.Blocked, "Ashen Ring") {
		t.Fatalf("blocked: %q", p.Blocked)
	}
	if _, err := ApplyFromWindows(p, w.env, w.env.DataDir, time.Now()); err == nil {
		t.Fatal("applied anyway")
	}
}

func TestActivateAfterWindows(t *testing.T) {
	// After the move nobody's files are in place: the first play keeps a
	// copy of what's there and puts the chosen profile's in.
	w := newWinFixture(t)
	p, _ := PlanFromWindows(w.src, w.env, w.found, []string{w.c, w.f}, false)
	data := w.env.DataDir
	if _, err := ApplyFromWindows(p, w.env, data, time.Now()); err != nil {
		t.Fatal(err)
	}
	if _, _, err := FinishFromWindows(data, time.Now()); err != nil {
		t.Fatal(err)
	}
	st := &Store{Dir: data}
	cfg, _, _ := st.LoadConfig()
	eng := &Engine{Store: st, Env: w.env}
	if err := eng.Activate(cfg, "ashen", "p1", ActivateOptions{Keep: 5}); err != nil {
		t.Fatal(err)
	}
	if b, _ := os.ReadFile(filepath.Join(w.roaming(), "AshenRing", "slot0.sav")); string(b) != "alex's save" {
		t.Fatalf("Alex's save in place: %q", b)
	}
	if st.LoadState()["ashen"] != "p1" {
		t.Fatal("Alex's files are in")
	}
	if got := eng.Backups("ashen"); len(got) != 1 {
		t.Fatalf("what was there is kept: %+v", got)
	}
	if b, _ := os.ReadFile(filepath.Join(data, "profiles", "p1", "ashen", "loc-1", "slot0.sav")); string(b) != "alex's save" {
		t.Fatal("Alex's profile was saved over")
	}
}

func TestFromWindowsBeforeTheGamesAreHere(t *testing.T) {
	// Fresh on Linux: Ashen Ring is installed but Proton never ran it, and
	// Hollow Path's drive was wiped (to be installed again later).
	w := newWinFixture(t)
	if err := os.RemoveAll(filepath.Join(w.pfx, "..")); err != nil {
		t.Fatal(err)
	}
	if err := os.RemoveAll(filepath.Join(w.f, "Games")); err != nil {
		t.Fatal(err)
	}
	write(t, filepath.Join(w.src, "state.json"), `{"ashen":"p1"}`) // nobody's in Hollow Path
	p, err := PlanFromWindows(w.src, w.env, w.found, []string{w.c, w.f}, false)
	if err != nil {
		t.Fatal(err)
	}
	data := w.env.DataDir
	if _, err := ApplyFromWindows(p, w.env, data, time.Now()); err != nil {
		t.Fatal(err)
	}
	if _, _, err := FinishFromWindows(data, time.Now()); err != nil {
		t.Fatal(err)
	}
	st := &Store{Dir: data}
	cfg, _, _ := st.LoadConfig()
	ashen, hollow := cfg.Game("ashen"), cfg.Game("hollow")
	if !ashen.WinPaths || ashen.Prefix != "" {
		t.Fatalf("Ashen Ring: %+v", ashen)
	}
	// Every game is nobody's, not only those someone was in on Windows, so
	// the first play can't save what's here over a profile.
	if got := st.LoadState(); got["ashen"] != OwnerNobody || got["hollow"] != OwnerNobody {
		t.Fatalf("state: %v", got)
	}

	// Without its prefix, Ashen Ring's saves aren't read in the Linux home.
	eng := &Engine{Store: st, Env: w.env}
	var noPrefix ErrNoPrefixYet
	if err := eng.CheckPaths(ashen); !errors.As(err, &noPrefix) || !noPrefix.Steam {
		t.Fatalf("checked: %v", err)
	}

	// Hollow Path keeps its Windows program and in-folder saves until a
	// scan finds it, here in another folder.
	if hollow.Launch.Exe != `F:\Games\Hollow Path\hollow.exe` || hollow.Paths[0].Path != `f:\games\hollow path\saves` || hollow.Paths[1].Path != `{DOCUMENTS}\Hollow` {
		t.Fatalf("Hollow Path before: %+v", hollow)
	}
	dir := filepath.Join(w.home, "Games", "Hollow Path")
	write(t, filepath.Join(dir, "hollow.exe"), "MZ")
	write(t, filepath.Join(dir, "Saves", "slot1.sav"), "new")
	found := append(w.found, FoundGame{Key: "dir:" + dir, Name: "Hollow Path", Source: "folder", Exe: filepath.Join(dir, "hollow.exe"), Dir: dir})
	if got := AdoptWinGames(cfg, found, w.env); !slices.Equal(got, []string{"Hollow Path"}) {
		t.Fatalf("adopted: %v", got)
	}
	hollow = cfg.Game("hollow")
	if hollow.Launch.Exe != w.env.Tokenize(filepath.Join(dir, "hollow.exe")) || hollow.Prefix != "%HOME%/.wine" || !hollow.WinPaths {
		t.Fatalf("Hollow Path after: %+v", hollow)
	}
	if hollow.Paths[0].Path != w.env.Tokenize(filepath.Join(dir, "Saves")) || hollow.Paths[1].Path != `{DOCUMENTS}\Hollow` {
		t.Fatalf("Hollow Path's saves after: %+v", hollow.Paths)
	}
	if err := eng.CheckPaths(hollow); err != nil {
		t.Fatal(err)
	}
	if got := AdoptWinGames(cfg, found, w.env); len(got) != 0 {
		t.Fatalf("adopted twice: %v", got)
	}
}

func TestFromWindowsTwoCopiesOfOneGame(t *testing.T) {
	// Two folder copies on Windows found as one game here: the second
	// keeps its key, so its save points aren't left behind under a key
	// that no longer has anything.
	w := newWinFixture(t)
	b, _ := os.ReadFile(filepath.Join(w.src, "config.json"))
	var cfg Config
	_ = json.Unmarshal(b, &cfg)
	cfg.AddedGames = []FoundGame{
		{Key: `dir:f:\games\ashen a`, Name: "Ashen Ring", SteamID: protonID},
		{Key: `dir:f:\games\ashen b`, Name: "Ashen Ring", SteamID: protonID},
	}
	nb, _ := json.Marshal(cfg)
	write(t, filepath.Join(w.src, "config.json"), string(nb))
	write(t, filepath.Join(w.src, "savepoints", gameFileKey(`dir:f:\games\ashen a`), "p1", "point.json"), "a")
	write(t, filepath.Join(w.src, "savepoints", gameFileKey(`dir:f:\games\ashen b`), "p1", "point.json"), "b")
	write(t, filepath.Join(w.src, "recent.json"), `{"dir:f:\\games\\ashen b":{"at":"2026-12-20T20:00:00Z","player":"p2"}}`)
	p, err := PlanFromWindows(w.src, w.env, w.found, []string{w.c, w.f}, false)
	if err != nil {
		t.Fatal(err)
	}
	data := w.env.DataDir
	stage, err := ApplyFromWindows(p, w.env, data, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	st := &Store{Dir: stage}
	var points []string
	for _, k := range []string{"steam:1245620", `dir:f:\games\ashen a`, `dir:f:\games\ashen b`} {
		if b, err := os.ReadFile(filepath.Join(st.SavePointsDir(k), "p1", "point.json")); err == nil {
			points = append(points, string(b))
		}
	}
	slices.Sort(points)
	if !slices.Equal(points, []string{"a", "b"}) {
		t.Fatalf("save points kept: %v", points)
	}
	// The second copy's history and save points stay under one key.
	b2 := `dir:f:\games\ashen b`
	if st.LoadRecent()[b2].Player != "p2" || !exists(filepath.Join(st.SavePointsDir(b2), "p1", "point.json")) {
		t.Fatalf("the second copy was split: recent %v", st.LoadRecent())
	}
}

func TestFromWindowsSteamNameIsNotTheFolderGame(t *testing.T) {
	// Hollow Path's folder is gone, and a Steam game of that name is here:
	// it has no program to start, so the folder game waits to be found.
	w := newWinFixture(t)
	if err := os.RemoveAll(filepath.Join(w.f, "Games")); err != nil {
		t.Fatal(err)
	}
	found := append(w.found, FoundGame{Key: "steam:777", Name: "Hollow Path", Source: "steam", AppID: 777, Dir: filepath.Join(w.steam, "steamapps", "common", "Hollow Path")})
	p, err := PlanFromWindows(w.src, w.env, found, []string{w.c, w.f}, false)
	if err != nil {
		t.Fatal(err)
	}
	for _, g := range p.Games {
		if g.ID == "hollow" && g.Found {
			t.Fatalf("matched the Steam entry: %+v", g)
		}
	}
	data := w.env.DataDir
	stage, err := ApplyFromWindows(p, w.env, data, time.Now())
	if err != nil {
		t.Fatal(err)
	}
	cfg, _, _ := (&Store{Dir: stage}).LoadConfig()
	if h := cfg.Game("hollow"); h.Launch.Exe != `F:\Games\Hollow Path\hollow.exe` || !h.WinPaths || h.Prefix != "" {
		t.Fatalf("Hollow Path: %+v", h)
	}
}
