package core

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strconv"
	"strings"
	"time"
)

// Bringing Lootnest from Windows to Linux (the owner, 28 Dec 2026: the PC
// moves to CachyOS, Windows stays on its own drive, and Lootnest comes
// along). A data folder Lootnest made on Windows (%LOCALAPPDATA%\Lootnest,
// read where Windows keeps it on a mounted drive, or from a copy) is only
// ever read. What it holds is copied into a new data folder for this
// system, beside Lootnest's own (FromWindowsStaging), with what only made
// sense on Windows rewritten: drive letters become the folders those
// drives are mounted at, Library keys made of Windows folders become the
// keys of the same games here, keys Windows encrypted for its own account
// are left out to be given again. At the next start that folder takes the
// place of Lootnest's own (FinishFromWindows), which is kept aside whole.

// WindowsData is a Lootnest data folder made on Windows.
type WindowsData struct {
	Dir      string    `json:"dir"`
	Profiles int       `json:"profiles"`
	Games    int       `json:"games"` // games with profiles
	Changed  time.Time `json:"changed"`
}

// winSecrets are the Settings Windows keeps encrypted for its own account
// (DPAPI), by their JSON names: Linux can't read them, so they're given
// again here.
var winSecrets = []struct{ key, says string }{
	{"steamApiKey", "Steam Web API key"},
	{"gridDbKey", "SteamGridDB key"},
	{"itchKey", "itch.io connection"},
	{"gogToken", "GOG connection"},
	{"backupKey", "password of your encrypted backups"},
}

// fromWindowsSkip are what's left in the Windows folder: Windows' own
// (WebView2's storage, the site windows', the in-game counter's DLL, the
// TV link with its encrypted pairing), what Lootnest makes again here (the
// scan, sizes, the copies ledger of Windows folders, logs), and the keys
// plugins were given, which Windows encrypted.
var fromWindowsSkip = map[string]bool{
	"webview2": true, "apps": true, "overlay": true, "hangs": true, "nexus-downloads": true,
	"webkit": true, "link.json": true, "plugin-secrets.json": true, "library.json": true,
	"sizes.json": true, "copies.json": true, "swaps.json": true, "builds.json": true,
	"config.json": true, "state.json": true,
}

// FromWindowsMarker is written last into FromWindowsStaging: only a folder
// that has it is ready to take Lootnest's place.
const FromWindowsMarker = "from-windows.json"

// FromWindowsStaging is where the folder brought from Windows is made,
// beside dataDir.
func FromWindowsStaging(dataDir string) string { return filepath.Clean(dataDir) + ".from-windows" }

var winAbsRe = regexp.MustCompile(`^([A-Za-z]):[\\/]*(.*)$`)

// winAbs splits a Windows absolute path, such as F:\Games\X\x.exe, into
// its drive letter (upper case) and its parts.
func winAbs(p string) (string, []string, bool) {
	m := winAbsRe.FindStringSubmatch(strings.TrimSpace(p))
	if m == nil {
		return "", nil, false
	}
	var parts []string
	for _, s := range strings.FieldsFunc(m[2], func(r rune) bool { return r == '\\' || r == '/' }) {
		if s != "." && s != "" {
			parts = append(parts, s)
		}
	}
	for _, s := range parts {
		if s == ".." {
			return "", nil, false
		}
	}
	return strings.ToUpper(m[1]), parts, true
}

// childFold is the entry of dir named name, in any case (Windows drives
// mounted here keep Windows' spellings, and Lootnest stored some paths in
// lower case), or "".
func childFold(dir, name string) string {
	p := filepath.Join(dir, name)
	if _, err := os.Lstat(p); err == nil {
		return p
	}
	ents, err := os.ReadDir(dir)
	if err != nil {
		return ""
	}
	for _, e := range ents {
		if strings.EqualFold(e.Name(), name) {
			return filepath.Join(dir, e.Name())
		}
	}
	return ""
}

// deepest is how many of parts lead to something under root, and where.
func deepest(root string, parts []string) (int, string) {
	cur, n := root, 0
	for _, part := range parts {
		next := childFold(cur, part)
		if next == "" {
			break
		}
		cur, n = next, n+1
	}
	return n, cur
}

// DriveMap says where each Windows drive letter is mounted on this system.
type DriveMap map[string]string

// Path is p, a Windows absolute path, on this system: under its drive's
// mount, in the spelling found on disk where it exists.
func (d DriveMap) Path(p string) (string, bool) {
	letter, parts, ok := winAbs(p)
	if !ok {
		return "", false
	}
	root, ok := d[letter]
	if !ok {
		return "", false
	}
	n, cur := deepest(root, parts)
	return filepath.Join(append([]string{cur}, parts[n:]...)...), true
}

// GuessDrives finds which mount holds each drive letter the paths use: the
// mount where most of their folders are found (as deep as they go). A
// letter two mounts explain as well stays unknown, and a mount is only
// ever one letter's.
func GuessDrives(paths []string, mounts []string) DriveMap {
	score := map[string]map[string]int{}
	for _, p := range paths {
		letter, parts, ok := winAbs(p)
		if !ok || len(parts) == 0 {
			continue
		}
		for _, m := range mounts {
			if n, _ := deepest(m, parts); n > 0 {
				if score[letter] == nil {
					score[letter] = map[string]int{}
				}
				score[letter][m] += n
			}
		}
	}
	type pick struct {
		letter, mount string
		n             int
	}
	var picks []pick
	for letter, ms := range score {
		best, second, mount := 0, 0, ""
		for m, n := range ms {
			switch {
			case n > best:
				best, second, mount = n, best, m
			case n > second:
				second = n
			}
		}
		if best > second {
			picks = append(picks, pick{letter, mount, best})
		}
	}
	sort.Slice(picks, func(i, j int) bool {
		if picks[i].n != picks[j].n {
			return picks[i].n > picks[j].n
		}
		return picks[i].letter < picks[j].letter
	})
	out, used := DriveMap{}, map[string]bool{}
	for _, p := range picks {
		if !used[p.mount] {
			out[p.letter], used[p.mount] = p.mount, true
		}
	}
	return out
}

// winUserPath is p, a path in a Windows user's folder (X:\Users\<name>\...),
// with the tokens a Windows game's paths are read with in its Wine prefix,
// or false for a path outside one.
func winUserPath(p string) (string, bool) {
	_, parts, ok := winAbs(p)
	if !ok || len(parts) < 2 || !strings.EqualFold(parts[0], "Users") {
		return "", false
	}
	rest := parts[2:]
	low := make([]string, len(rest))
	for i, s := range rest {
		low[i] = strings.ToLower(s)
	}
	join := func(tok string, n int) (string, bool) {
		return strings.Join(append([]string{tok}, rest[n:]...), `\`), true
	}
	has := func(words ...string) bool {
		if len(low) < len(words) {
			return false
		}
		for i, w := range words {
			if low[i] != w {
				return false
			}
		}
		return true
	}
	switch {
	case has("appdata", "roaming"):
		return join("%APPDATA%", 2)
	case has("appdata", "locallow"):
		return join(TokLocalLow, 2)
	case has("appdata", "local"):
		return join("%LOCALAPPDATA%", 2)
	case has("documents"), has("my documents"):
		return join(TokDocuments, 1)
	case has("onedrive", "documents"):
		return join(TokDocuments, 2)
	case has("saved games"):
		return join(TokSavedGames, 1)
	}
	return join("%USERPROFILE%", 0)
}

// LinuxMounts are the folders drives are mounted at that may hold a
// Windows drive: Windows' file systems wherever they are, and anything
// under /run/media, /media and /mnt.
func LinuxMounts() []string {
	b, err := os.ReadFile("/proc/self/mounts")
	if err != nil {
		return nil
	}
	return parseMounts(string(b))
}

func parseMounts(text string) []string {
	unescape := func(s string) string {
		var out strings.Builder
		for i := 0; i < len(s); i++ {
			if s[i] == '\\' && i+3 < len(s) {
				if n, err := strconv.ParseUint(s[i+1:i+4], 8, 8); err == nil {
					out.WriteByte(byte(n))
					i += 3
					continue
				}
			}
			out.WriteByte(s[i])
		}
		return out.String()
	}
	var out []string
	seen := map[string]bool{}
	for _, line := range strings.Split(text, "\n") {
		f := strings.Fields(line)
		if len(f) < 3 {
			continue
		}
		dir, kind := unescape(f[1]), f[2]
		windowsFS := kind == "ntfs" || kind == "ntfs3" || kind == "fuseblk" || kind == "exfat" || kind == "vfat"
		removable := false
		for _, top := range []string{"/run/media/", "/media/", "/mnt/"} {
			removable = removable || strings.HasPrefix(dir, top)
		}
		if (windowsFS || removable) && dir != "/" && !strings.HasPrefix(dir, "/boot") && !seen[dir] {
			seen[dir] = true
			out = append(out, dir)
		}
	}
	return out
}

// ReadWindowsData reads dir as a Lootnest data folder made on Windows.
func ReadWindowsData(dir string) (WindowsData, *Config, error) {
	dir = filepath.Clean(dir)
	st, err := os.Stat(filepath.Join(dir, "config.json"))
	if err != nil {
		return WindowsData{}, nil, errors.New("there's no Lootnest data in that folder (no config.json)")
	}
	b, err := os.ReadFile(filepath.Join(dir, "config.json"))
	if err != nil {
		return WindowsData{}, nil, err
	}
	cfg := &Config{}
	if err := json.Unmarshal(b, cfg); err != nil {
		return WindowsData{}, nil, fmt.Errorf("Lootnest's settings in that folder can't be read (%v)", err)
	}
	if !madeOnWindows(dir, cfg, string(b)) {
		return WindowsData{}, nil, errors.New("that folder is Lootnest's from this system, not from Windows")
	}
	return WindowsData{Dir: dir, Profiles: len(cfg.Players), Games: len(cfg.Games), Changed: st.ModTime()}, cfg, nil
}

// madeOnWindows: WebView2's storage is there, a key Windows encrypted, or
// a Windows path, and no game has a Wine prefix (only Linux sets one).
func madeOnWindows(dir string, cfg *Config, raw string) bool {
	for _, g := range cfg.Games {
		if g.Prefix != "" {
			return false
		}
	}
	if childFold(dir, "WebView2") != "" || strings.Contains(raw, `"dpapi:`) {
		return true
	}
	for _, p := range windowsPaths(cfg, nil) {
		if _, _, ok := winAbs(p); ok {
			return true
		}
	}
	return regexp.MustCompile(`"[A-Za-z]:\\\\`).MatchString(raw)
}

// FindWindowsData looks for Lootnest data folders made on Windows under
// each root: the root itself, its Lootnest folder, one level down
// (F:\Kept\Lootnest), and where Windows keeps it for each user
// (Users\<name>\AppData\Local\Lootnest, or PlaySwap before 1.4).
func FindWindowsData(roots []string) []WindowsData {
	var out []WindowsData
	seen := map[string]bool{}
	try := func(d string) {
		if d == "" || seen[d] {
			return
		}
		seen[d] = true
		if w, _, err := ReadWindowsData(d); err == nil {
			out = append(out, w)
		}
	}
	names := []string{"Lootnest", "PlaySwap"}
	for _, root := range roots {
		try(root)
		for _, n := range names {
			try(childFold(root, n))
		}
		if ents, err := os.ReadDir(root); err == nil {
			for _, e := range ents {
				if e.IsDir() && !strings.EqualFold(e.Name(), "Users") && !strings.EqualFold(e.Name(), "Windows") {
					for _, n := range names {
						try(childFold(filepath.Join(root, e.Name()), n))
					}
				}
			}
		}
		if users := childFold(root, "Users"); users != "" {
			ents, _ := os.ReadDir(users)
			for _, e := range ents {
				if !e.IsDir() {
					continue
				}
				local := childFold(childFold(filepath.Join(users, e.Name()), "AppData"), "Local")
				if local == "" {
					continue
				}
				for _, n := range names {
					try(childFold(local, n))
				}
			}
		}
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Changed.After(out[j].Changed) })
	return out
}

// windowsPaths are the Windows paths cfg stores, with the Library keys
// made of folders (dir:f:\games\x) as more.
func windowsPaths(cfg *Config, keys []string) []string {
	var out []string
	add := func(ps ...string) {
		for _, p := range ps {
			if _, _, ok := winAbs(p); ok {
				out = append(out, p)
			}
		}
	}
	for _, g := range cfg.Games {
		add(g.Launch.Exe)
		for _, p := range g.Paths {
			add(p.Path)
		}
	}
	for _, f := range cfg.AddedGames {
		add(f.Dir, f.Exe)
	}
	for _, o := range cfg.LaunchOpts {
		add(o.WorkDir, o.StartWith)
		for _, p := range append(append([]Program{}, o.StartBefore...), o.StartAfter...) {
			add(p.Path)
		}
	}
	for _, p := range cfg.LibraryPrefs {
		add(p.Saves...)
	}
	s := cfg.Settings
	add(s.BackupDir, s.ItchDir, s.GogDir)
	add(s.GameDirs...)
	for _, k := range keys {
		if d, ok := strings.CutPrefix(k, "dir:"); ok {
			add(d)
		}
	}
	return out
}

// FromWindowsPlan is what bringing a Windows data folder here does.
type FromWindowsPlan struct {
	Src      string            `json:"src"`
	Drives   map[string]string `json:"drives"`  // Windows drives found here, and where
	NoDrive  []string          `json:"noDrive"` // drives its paths name that aren't here
	Profiles int               `json:"profiles"`
	Games    []WinGame         `json:"games"`   // games with profiles
	Library  int               `json:"library"` // Library games found here whose history comes along
	Missing  []string          `json:"missing"` // Library games not found here
	Secrets  []string          `json:"secrets"` // to give again here
	Left     []string          `json:"left"`    // what stays with Windows
	Blocked  string            `json:"blocked,omitempty"`
	Here     bool              `json:"here"` // Lootnest here has data of its own, kept aside

	cfg   *Config
	state map[string]string
	keys  map[string]string // Library key on Windows -> here
}

// WinGame is a game with profiles as it comes here.
type WinGame struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Found bool   `json:"found"` // installed here
	Where string `json:"where,omitempty"`
	Saves int    `json:"saves"` // profiles with files for it
}

// winKeys are the Library keys the Windows folder's records use.
func winKeys(src string, cfg *Config) []string {
	set := map[string]bool{}
	for k := range cfg.LibraryPrefs {
		set[k] = true
	}
	for k := range cfg.LaunchOpts {
		set[k] = true
	}
	for k := range cfg.Tags {
		set[k] = true
	}
	for _, k := range cfg.Primary {
		set[k] = true
	}
	for _, f := range cfg.AddedGames {
		set[f.Key] = true
	}
	s := &Store{Dir: src}
	for k := range s.LoadRecent() {
		set[k] = true
	}
	for k := range s.LoadPlaytime() {
		set[k] = true
	}
	for _, f := range s.LoadLibrary() {
		set[f.Key] = true
	}
	var out []string
	for k := range set {
		out = append(out, k)
	}
	sort.Strings(out)
	return out
}

// PlanFromWindows says what bringing src here would do. env is this
// system's, found the games Lootnest found here, mounts where drives are
// mounted (LinuxMounts), here whether Lootnest here already has data.
func PlanFromWindows(src string, env *Env, found []FoundGame, mounts []string, here bool) (*FromWindowsPlan, error) {
	_, cfg, err := ReadWindowsData(src)
	if err != nil {
		return nil, err
	}
	src = filepath.Clean(src)
	p := &FromWindowsPlan{Src: src, Profiles: len(cfg.Players), Here: here, cfg: cfg, keys: map[string]string{}}
	ws := &Store{Dir: src}
	if pend := ws.PendingSwaps(); len(pend) > 0 {
		for id := range pend {
			name := id
			if g := cfg.Game(id); g != nil {
				name = g.Name
			}
			p.Blocked = fmt.Sprintf("A swap of %s didn't finish on Windows. Start Lootnest on Windows once, so it finishes it, then bring it here.", name)
			break
		}
	}
	keys := winKeys(src, cfg)
	drives := GuessDrives(windowsPaths(cfg, keys), mounts)
	p.Drives = map[string]string(drives)
	missing := map[string]bool{}
	for _, wp := range windowsPaths(cfg, keys) {
		if l, _, _ := winAbs(wp); drives[l] == "" {
			missing[l] = true
		}
	}
	for l := range missing {
		p.NoDrive = append(p.NoDrive, l+":")
	}
	sort.Strings(p.NoDrive)

	// Names the Windows scan knew each Library key by.
	names := map[string]string{}
	for _, f := range ws.LoadLibrary() {
		names[f.Key] = f.Name
	}
	for _, f := range cfg.AddedGames {
		names[f.Key] = f.Name
	}
	for k, pr := range cfg.LibraryPrefs {
		if pr.Name != "" && names[k] == "" {
			names[k] = pr.Name
		}
	}
	byName := map[string][]FoundGame{}
	for _, f := range found {
		byName[norm(f.Name)] = append(byName[norm(f.Name)], f)
	}
	match := func(name string, steamID int, dir string) (FoundGame, bool) {
		if dir != "" {
			for _, f := range found {
				if f.Dir != "" && samePath(f.Dir, dir) {
					return f, true
				}
			}
		}
		if steamID > 0 {
			for _, f := range found {
				if f.AppID == steamID || f.SteamID == steamID {
					return f, true
				}
			}
		}
		if fs := byName[norm(name)]; norm(name) != "" && len(fs) == 1 {
			return fs[0], true
		}
		return FoundGame{}, false
	}

	steam := map[int]SteamGame{}
	for _, sg := range InstalledSteamGames(env.SteamPath) {
		steam[sg.AppID] = sg
	}

	// Library keys: only those made of Windows folders change.
	taken := map[string]bool{}
	for _, k := range keys {
		if !strings.HasPrefix(k, "dir:") {
			taken[k] = true
		}
	}
	for _, k := range keys {
		d, ok := strings.CutPrefix(k, "dir:")
		if !ok {
			if id, isSteam := strings.CutPrefix(k, "steam:"); isSteam {
				n, _ := strconv.Atoi(id)
				if _, here := steam[n]; here {
					p.Library++
				}
			}
			continue
		}
		dirHere, _ := drives.Path(d)
		name := names[k]
		if name == "" {
			if _, parts, ok := winAbs(d); ok && len(parts) > 0 {
				name = prettyName(parts[len(parts)-1])
			}
		}
		steamID := 0
		for _, f := range cfg.AddedGames {
			if f.Key == k {
				steamID = f.SteamID
			}
		}
		if f, ok := match(name, steamID, dirHere); ok && !taken[f.Key] {
			// One Windows key per game here: a second (two copies of a
			// game on Windows) keeps its own key and history.
			taken[f.Key] = true
			p.keys[k] = f.Key
			p.Library++
		} else if !ok && name != "" {
			p.Missing = append(p.Missing, name)
		}
	}
	sort.Strings(p.Missing)

	p.state = ws.LoadState()
	for i := range cfg.Games {
		g := &cfg.Games[i]
		wg := WinGame{ID: g.ID, Name: g.Name}
		for _, pl := range cfg.Players {
			if HasFiles(ws.ProfileDir(pl.ID, g.ID)) {
				wg.Saves++
			}
		}
		oldDir, newDir := "", ""
		g.WinPaths = true
		switch g.Launch.Type {
		case "steam":
			if sg, ok := steam[g.Launch.AppID]; ok {
				wg.Found, wg.Where = true, sg.InstallDir
				if pf := ProtonPrefix(sg.InstallDir, g.Launch.AppID); pf != "" {
					g.Prefix = env.Tokenize(pf)
				}
				if f, ok := match(g.Name, g.Launch.AppID, ""); ok {
					newDir = f.Dir
				}
			}
		default:
			exe := g.Launch.Exe
			oldDir = winGameDir(exe)
			var f FoundGame
			ok := false
			if here, mapped := drives.Path(exe); mapped && isFile(here) {
				f, ok = FoundGame{Exe: here, Dir: filepath.Dir(here)}, true
				if m, found := match("", 0, filepath.Dir(here)); found {
					f.Prefix, f.URI = m.Prefix, m.URI
				}
			} else if m, found := match(g.Name, 0, ""); found && m.Exe != "" {
				// Only a game with a program of its own: a Steam entry of
				// the same name has none to start.
				f, ok = m, true
			}
			if ok {
				wg.Found, wg.Where = true, f.Dir
				newDir = f.Dir
				placeWinGame(g, f, env)
			}
		}
		for j, pe := range g.Paths {
			if newDir == "" && oldDir != "" {
				if _, in := insideWin(pe.Path, oldDir); in {
					continue // kept until the game is found here (AdoptWinGames)
				}
			}
			g.Paths[j].Path = hereWinPath(pe.Path, oldDir, newDir, drives, env)
		}
		p.Games = append(p.Games, wg)
		if !wg.Found && wg.Saves > 0 {
			p.Missing = append(p.Missing, g.Name+" (with profiles)")
		}
	}

	// What can't come, and what must be given again.
	raw := map[string]any{}
	if b, err := json.Marshal(cfg.Settings); err == nil {
		_ = json.Unmarshal(b, &raw)
	}
	for _, s := range winSecrets {
		if v, _ := raw[s.key].(string); strings.HasPrefix(v, "dpapi:") {
			p.Secrets = append(p.Secrets, s.says)
		}
	}
	if isFile(filepath.Join(src, "plugin-secrets.json")) {
		p.Secrets = append(p.Secrets, "keys you gave plugins")
	}
	if isFile(filepath.Join(src, "link.json")) {
		p.Left = append(p.Left, "TV streaming set-up (Lootnest Link)")
	}
	if len(cfg.Offline) > 0 {
		p.Left = append(p.Left, "games kept offline (Windows Firewall's rules)")
	}
	if deployedMods(src) {
		p.Left = append(p.Left, "mods put into games' folders on Windows stay there; turn them on again here")
	}
	return p, nil
}

// hereWinPath is a game's stored path as it's read here: tokens as they
// are, a path in the game's Windows folder in its folder here, one in a
// Windows user's folder with the tokens its Wine prefix reads, and any
// other under its drive's mount.
func hereWinPath(p, oldDir, newDir string, drives DriveMap, env *Env) string {
	if _, _, ok := winAbs(p); !ok {
		return p
	}
	if oldDir != "" && newDir != "" {
		if rest, in := insideWin(p, oldDir); in {
			n, cur := deepest(newDir, rest)
			return env.Tokenize(filepath.Join(append([]string{cur}, rest[n:]...)...))
		}
	}
	if t, ok := winUserPath(p); ok {
		return t
	}
	if here, ok := drives.Path(p); ok {
		return env.Tokenize(here)
	}
	return p
}

// insideWin answers the parts of the Windows path p below the Windows
// folder dir, when p is inside it (case aside, as on Windows).
func insideWin(p, dir string) ([]string, bool) {
	dl, op, ok1 := winAbs(dir)
	pl, pp, ok2 := winAbs(p)
	if !ok1 || !ok2 || !strings.EqualFold(dl, pl) || len(op) == 0 || len(pp) < len(op) {
		return nil, false
	}
	for i := range op {
		if !strings.EqualFold(op[i], pp[i]) {
			return nil, false
		}
	}
	return pp[len(op):], true
}

// winGameDir is the folder of a game's Windows exe, "" when exe isn't a
// Windows path (or is a drive's top).
func winGameDir(exe string) string {
	if _, parts, ok := winAbs(exe); ok && len(parts) > 1 {
		return exe[:strings.LastIndexAny(exe, `\/`)]
	}
	return ""
}

// placeWinGame points a game brought from Windows at its copy found here:
// its program, how it starts and the Wine prefix it runs in.
func placeWinGame(g *Game, f FoundGame, env *Env) {
	exeHere, _ := env.ResolveExe(f.Exe)
	if exeHere == "" {
		exeHere = f.Exe
	}
	if g.Launch.Type == "uri" && f.URI != "" {
		g.Launch.URI = f.URI
	}
	if g.Launch.Type == "uri" && f.URI == "" {
		g.Launch.Type, g.Launch.URI = "exe", ""
	}
	if exeHere != "" {
		g.Launch.Exe = env.Tokenize(exeHere)
	}
	g.Prefix = f.Prefix
	// Wine's own prefix only for a plain program: a launcher's game
	// (started by its link) lives in the launcher's prefix or none.
	if g.Prefix == "" && f.URI == "" && WindowsProgram(exeHere) {
		if pf := env.DefaultWinePrefix(); pf != "" {
			g.Prefix = env.Tokenize(pf)
		}
	}
	// A program made for Linux has no prefix to wait for.
	g.WinPaths = WindowsProgram(exeHere)
}

// AdoptWinGames points games with profiles brought from Windows that
// weren't installed then (their program is still a Windows path) at the
// one game found here by that name, after a scan: the program, the prefix
// and the save paths that were in the game's folder. It answers the names
// of the games it changed.
func AdoptWinGames(cfg *Config, found []FoundGame, env *Env) []string {
	byName := map[string][]FoundGame{}
	for _, f := range found {
		if f.Exe != "" {
			byName[norm(f.Name)] = append(byName[norm(f.Name)], f)
		}
	}
	var changed []string
	for i := range cfg.Games {
		g := &cfg.Games[i]
		if g.Launch.Type == "steam" {
			continue
		}
		oldDir := winGameDir(g.Launch.Exe)
		fs := byName[norm(g.Name)]
		if oldDir == "" || norm(g.Name) == "" || len(fs) != 1 {
			continue
		}
		f := fs[0]
		dir := f.Dir
		if dir == "" {
			dir = filepath.Dir(f.Exe)
		}
		for j, pe := range g.Paths {
			g.Paths[j].Path = hereWinPath(pe.Path, oldDir, dir, nil, env)
		}
		placeWinGame(g, f, env)
		changed = append(changed, g.Name)
	}
	return changed
}

// deployedMods says whether any game's mods were in its folder on Windows.
func deployedMods(src string) bool {
	ents, err := os.ReadDir(filepath.Join(src, "mods"))
	if err != nil {
		return false
	}
	for _, e := range ents {
		if isFile(filepath.Join(src, "mods", e.Name(), "deployed.json")) {
			return true
		}
	}
	return false
}

// hereConfig is the Windows config as it's kept here.
func (p *FromWindowsPlan) hereConfig(drives DriveMap, env *Env) *Config {
	cfg := p.cfg.Clone()
	// Settings: keys Windows encrypted go; folders move to their mounts.
	raw := map[string]any{}
	if b, err := json.Marshal(cfg.Settings); err == nil {
		_ = json.Unmarshal(b, &raw)
	}
	for _, s := range winSecrets {
		if v, _ := raw[s.key].(string); strings.HasPrefix(v, "dpapi:") {
			delete(raw, s.key)
		}
	}
	if b, err := json.Marshal(raw); err == nil {
		var s Settings
		if json.Unmarshal(b, &s) == nil {
			cfg.Settings = s
		}
	}
	dir := func(d string) string {
		if _, _, ok := winAbs(d); !ok {
			return d
		}
		if here, ok := drives.Path(d); ok && isDir(here) {
			return here
		}
		return ""
	}
	s := &cfg.Settings
	s.BackupDir, s.ItchDir, s.GogDir = dir(s.BackupDir), dir(s.ItchDir), dir(s.GogDir)
	if s.BackupDir == "" {
		s.BackupAuto, s.CloudSync, s.GameSaves = false, false, false
	}
	if s.BackupKey == "" {
		s.BackupSalt = "" // the password is asked again
	}
	var dirs []string
	for _, d := range s.GameDirs {
		if h := dir(d); h != "" {
			dirs = append(dirs, h)
		}
	}
	s.GameDirs = dirs
	s.SteamAccountID = "" // Steam here has its own account folders

	cfg.Offline, cfg.Shortcuts, cfg.SteamRestores = nil, nil, nil

	// Games added by hand come along when they're here.
	var added []FoundGame
	for _, f := range cfg.AddedGames {
		to, ok := p.keys[f.Key]
		if !strings.HasPrefix(f.Key, "dir:") {
			added = append(added, f)
			continue
		}
		if !ok {
			continue
		}
		d, _ := drives.Path(f.Dir)
		if d == "" || !isDir(d) {
			continue // matched by name to a game found here: the scan has it
		}
		exe, _ := drives.Path(f.Exe)
		if f.Exe != "" && (exe == "" || !isFile(exe)) {
			continue
		}
		f.Key, f.Dir, f.Exe = to, d, env.Tokenize(exe)
		if WindowsProgram(exe) {
			if pf := env.DefaultWinePrefix(); pf != "" {
				f.Prefix = env.Tokenize(pf)
			}
		}
		for i, sp := range f.Paths {
			f.Paths[i] = hereWinPath(sp, "", "", drives, env)
		}
		added = append(added, f)
	}
	cfg.AddedGames = added

	// Launch options' programs, where they're here.
	for k, o := range cfg.LaunchOpts {
		file := func(x string) string {
			if _, _, ok := winAbs(x); !ok {
				return x
			}
			if h, ok := drives.Path(x); ok && isFile(h) {
				return h
			}
			return ""
		}
		o.WorkDir, o.StartWith = dir(o.WorkDir), file(o.StartWith)
		keep := func(ps []Program) []Program {
			var out []Program
			for _, pr := range ps {
				if pr.Path = file(pr.Path); pr.Path != "" {
					out = append(out, pr)
				}
			}
			return out
		}
		o.StartBefore, o.StartAfter = keep(o.StartBefore), keep(o.StartAfter)
		o.RunAsAdmin = false
		cfg.LaunchOpts[k] = o
	}
	for k, pr := range cfg.LibraryPrefs {
		for i, sp := range pr.Saves {
			pr.Saves[i] = hereWinPath(sp, "", "", drives, env)
		}
		cfg.LibraryPrefs[k] = pr
	}
	for from, to := range p.keys {
		RekeyConfig(cfg, from, to)
		for g, k := range cfg.Primary {
			if k == from {
				cfg.Primary[g] = to
			}
		}
	}
	return cfg
}

// ApplyFromWindows makes the folder brought from Windows in
// FromWindowsStaging(dataDir): a copy of the plan's folder, which is only
// read, with Lootnest's settings and records rewritten for this system.
// No profile's files are in place in a game here yet, so each game with
// profiles is marked as having nobody's (OwnerNobody): the first play puts
// the chosen profile's files in, after a copy of whatever is there.
func ApplyFromWindows(p *FromWindowsPlan, env *Env, dataDir string, now time.Time) (string, error) {
	if p.Blocked != "" {
		return "", errors.New(p.Blocked)
	}
	stage := FromWindowsStaging(dataDir)
	if exists(stage) {
		// An earlier try: a copy of the Windows folder and nothing else,
		// since that folder is only read.
		if !isFile(filepath.Join(stage, ".from-windows-copy")) {
			return "", fmt.Errorf("%s is in the way; move it somewhere else first", stage)
		}
		if err := removeAll(stage); err != nil {
			return "", err
		}
	}
	if err := os.MkdirAll(stage, 0o755); err != nil {
		return "", err
	}
	if err := os.WriteFile(filepath.Join(stage, ".from-windows-copy"), []byte(p.Src), 0o644); err != nil {
		return "", err
	}
	err := filepath.WalkDir(p.Src, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, err := filepath.Rel(p.Src, path)
		if err != nil || rel == "." {
			return err
		}
		top := strings.ToLower(strings.Split(filepath.ToSlash(rel), "/")[0])
		base := strings.ToLower(d.Name())
		if fromWindowsSkip[top] || strings.HasSuffix(base, ".log") ||
			(strings.HasPrefix(top, "mods") && (base == "deployed.json" || base == "journal.json")) {
			if d.IsDir() {
				return filepath.SkipDir
			}
			return nil
		}
		if d.Type()&fs.ModeSymlink != 0 {
			return nil
		}
		target := filepath.Join(stage, rel)
		if d.IsDir() {
			return os.MkdirAll(target, 0o755)
		}
		info, err := d.Info()
		if err != nil || !info.Mode().IsRegular() {
			return err
		}
		if err := copyFile(path, target, info); err != nil {
			return err
		}
		return os.Chtimes(target, info.ModTime(), info.ModTime())
	})
	if err != nil {
		return "", fmt.Errorf("copying %s: %w", p.Src, err)
	}

	drives := DriveMap(p.Drives)
	st := &Store{Dir: stage}
	if err := st.SaveConfig(p.hereConfig(drives, env)); err != nil {
		return "", err
	}
	// Whatever is in a game's folders here is no profile's, whether or not
	// a profile's files were in place on Windows: the first swap keeps it
	// in backups and saves it to nobody.
	state := map[string]string{}
	for _, g := range p.cfg.Games {
		state[g.ID] = OwnerNobody
	}
	if err := writeJSONAtomic(st.StatePath(), state); err != nil {
		return "", err
	}
	for from, to := range p.keys {
		if from == to {
			continue
		}
		if err := st.RekeyGame(from, to); err != nil && err.Error() != "nothing to move" {
			return "", fmt.Errorf("moving %s's history: %w", to, err)
		}
		for _, d := range [][2]string{
			{st.SavePointsDir(from), st.SavePointsDir(to)},
			{ModsDir(stage, from), ModsDir(stage, to)},
		} {
			if exists(d[0]) && !exists(d[1]) {
				if err := os.Rename(d[0], d[1]); err != nil {
					return "", err
				}
			}
		}
	}
	if err := writeJSONAtomic(filepath.Join(stage, FromWindowsMarker), map[string]any{
		"from": p.Src, "at": now, "drives": p.Drives,
	}); err != nil {
		return "", err
	}
	return stage, nil
}

// FinishFromWindows puts a folder ApplyFromWindows made in dataDir's
// place, at a start before anything reads dataDir. What was there is kept
// whole beside it; it answers where ("" when there was nothing), and
// false when there was no folder to put in.
func FinishFromWindows(dataDir string, now time.Time) (bool, string, error) {
	stage := FromWindowsStaging(dataDir)
	if !isFile(filepath.Join(stage, FromWindowsMarker)) {
		return false, "", nil
	}
	aside := ""
	if exists(dataDir) {
		aside = filepath.Clean(dataDir) + ".before-windows-" + now.Format("20060102-150405")
		if err := os.Rename(dataDir, aside); err != nil {
			return false, "", err
		}
	}
	if err := os.Rename(stage, dataDir); err != nil {
		if aside != "" {
			_ = os.Rename(aside, dataDir)
		}
		return false, "", err
	}
	_ = os.Remove(filepath.Join(dataDir, ".from-windows-copy"))
	return true, aside, nil
}
