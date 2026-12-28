// Package core holds Lootnest's platform-neutral logic: configuration,
// path resolution, profile storage and file swapping.
package core

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"sync"
	"time"
)

const ConfigVersion = 1

type Player struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Color string `json:"color"`
	// Of makes this profile a run of another (a person): "Cristian
	// hardcore" of Cristian. It shows under them, in their colour and with
	// their picture. Runs have no runs of their own.
	Of string `json:"of,omitempty"`
	// Game is the game a run is for (a Config.Games id): a run is a save
	// of its own in one game, so it shows only there. Empty for people,
	// and for runs made before 2.23 that have files in more than one game
	// or none (AssignRunGames); those show in the games they have files in.
	Game string `json:"game,omitempty"`
	// Profile page (see ValidatePlayers for the limits):
	// - Tagline: a line under the name; Bio: a few lines about them.
	// - Avatar: a picture is saved as avatars/<id>.png; without one,
	//   AvatarGame (a Library key) shows that game's cover, else the
	//   initial.
	// - Banner: "" (their most played game's art, else none), "style:..."
	//   (their colour), "image" (banners/<id>.jpg) or a Library key (that
	//   game's art). BannerY: which part of the picture shows, 0-100 from
	//   the top.
	// - Now / NowNote: the game they're into right now, and a word on it.
	// - Favorites: up to six Library keys, in order.
	// - Sections: which parts of the page show, in order (ProfileSections).
	Tagline    string   `json:"tagline,omitempty"`
	Bio        string   `json:"bio,omitempty"`
	Avatar     bool     `json:"avatar,omitempty"`
	AvatarGame string   `json:"avatarGame,omitempty"`
	Banner     string   `json:"banner,omitempty"`
	BannerY    int      `json:"bannerY,omitempty"`
	Now        string   `json:"now,omitempty"`
	NowNote    string   `json:"nowNote,omitempty"`
	Favorites  []string `json:"favorites,omitempty"`
	Sections   []string `json:"sections,omitempty"`
	// Theme is the id of the theme plugin whose colours show while this
	// profile is seated; "" is Lootnest's own.
	Theme string `json:"theme,omitempty"`
}

// ProfileSections are the parts a profile page can show, in their default
// order.
var ProfileSections = []string{"now", "stats", "favorites", "activity", "shelf", "collection", "recent"}

type PathEntry struct {
	ID   string `json:"id"`
	Path string `json:"path"`
}

type Launch struct {
	// Type is "steam", "exe" or "uri" (started through its launcher's link,
	// see SafeLaunchURI; Exe is then the game's own exe, for its icon).
	Type  string `json:"type"`
	AppID int    `json:"appId,omitempty"`
	Exe   string `json:"exe,omitempty"`
	URI   string `json:"uri,omitempty"`
	Args  string `json:"args,omitempty"`
}

type Game struct {
	ID          string            `json:"id"`
	Name        string            `json:"name"`
	Launch      Launch            `json:"launch"`
	ProcessName string            `json:"processName"`
	PlayerArgs  map[string]string `json:"playerArgs,omitempty"`
	Paths       []PathEntry       `json:"paths"`
	// SteamPrevOptions are the Steam launch options the game had before
	// Lootnest added itself; they're put back when Lootnest lets go.
	SteamPrevOptions string `json:"steamPrevOptions,omitempty"`
	// SteamDirect keeps Lootnest out of the game's Steam launch options, so
	// Steam starts the game itself. Needed when an anti-cheat (FACEIT AC)
	// refuses to let any other program start the game.
	SteamDirect bool `json:"steamDirect,omitempty"`
	// SharedAchievements keeps one set of achievements for everyone, as
	// before 1.20. Off (the default), the folder a Steam-compatible tool
	// keeps them in is swapped with each player's profile.
	SharedAchievements bool `json:"sharedAchievements,omitempty"`
	// Prefix is the Wine prefix a Windows game runs in on Linux, with the
	// Env's tokens (prefix.go); its paths are read inside it. Empty on
	// Windows and for native games.
	Prefix string `json:"prefix,omitempty"`
	// WinPaths: the game came from Lootnest on Windows (FromWindowsPlan)
	// and its paths are Windows ones, read only inside a Wine prefix. Until
	// it has a Prefix its paths aren't read (ErrNoPrefixYet), so nothing is
	// swapped into the Linux home.
	WinPaths bool `json:"winPaths,omitempty"`
}

// UsesSteamWrapper reports whether Steam's Play button should go through
// Lootnest for this game.
func (g *Game) UsesSteamWrapper() bool {
	return g.Launch.Type == "steam" && !g.SteamDirect
}

type Settings struct {
	StartMinimized       bool   `json:"startMinimized"`
	CloseToTray          bool   `json:"closeToTray"`
	HideWhilePlaying     bool   `json:"hideWhilePlaying"`
	WatchOutsideLaunches bool   `json:"watchOutsideLaunches"`
	Notifications        bool   `json:"notifications"`
	BackupsToKeep        int    `json:"backupsToKeep"`
	StartTimeoutSeconds  int    `json:"startTimeoutSeconds"`
	SteamAccountID       string `json:"steamAccountId"`
	AutoSteamHooks       bool   `json:"autoSteamHooks"`
	// LinuxRunner is what starts a Windows game on Linux: "" (umu-launcher
	// when it's there, else Wine), "wine" or "umu" (core/linuxrun.go).
	LinuxRunner string `json:"linuxRunner,omitempty"`
	// DownloadCovers lets Lootnest look games outside Steam up on the Steam
	// store by name and save their cover. Off by default: the only network
	// access Lootnest has, and only when the user turns it on.
	DownloadCovers bool `json:"downloadCovers"`
	// CheckUpdates asks GitHub once a day whether a newer Lootnest exists.
	// Off by default; "Check now" in Settings works either way.
	CheckUpdates bool `json:"checkUpdates"`
	// GameNews shows each game's latest updates and announcements from
	// Steam's news feed on its page. Off by default.
	GameNews bool `json:"gameNews"`
	// FindGames turns on the Find games page: any game, with its prices in
	// the official stores (Steam, CheapShark) and its requirements. Off by
	// default; only the search words or a game's Steam id are sent.
	FindGames bool `json:"findGames,omitempty"`
	// GameDetails shows a game's summary, genres, release date, screenshots
	// and review score from the Steam store on its page (gamedetails.go).
	// Off by default; only the game's Steam id is sent, when its page opens.
	GameDetails bool `json:"gameDetails,omitempty"`
	// HardwareReviews: Will it run also reads Steam's reviews from players
	// with this PC's graphics card or a close one (their names are sent).
	HardwareReviews bool `json:"hardwareReviews,omitempty"`
	// NexusMods lets a game's Mods tab browse Nexus Mods (nexus.go): the
	// game's name and what's searched for go to Nexus's public API. Off by
	// default.
	NexusMods bool `json:"nexusMods,omitempty"`
	// AutoInstallUpdates installs a newer Lootnest found by the automatic
	// check by itself, while the window is closed to the tray and no game
	// is running. UpdatesAsked: the user answered "Keep Lootnest up to date?".
	AutoInstallUpdates bool `json:"autoInstallUpdates"`
	UpdatesAsked       bool `json:"updatesAsked"`
	// GridDBKey is the user's own SteamGridDB API key (optional): with
	// DownloadCovers on, art for games the Steam store doesn't know comes
	// from SteamGridDB.
	GridDBKey string `json:"gridDbKey,omitempty"`
	// SteamAPIKey is the user's own Steam Web API key (optional): with it,
	// achievements of games the PC has no names for (games in a folder)
	// get their names, descriptions and pictures from Steam.
	SteamAPIKey string `json:"steamApiKey,omitempty"`
	// itch.io (app/itchio.go): ItchKey is the user's own itch.io API key,
	// encrypted like SteamAPIKey, and ItchUser the account it's for. With
	// it, the games they bought there install and update from itch.io.
	// ItchDir is where those games go (empty: Games in the user's folder).
	ItchKey  string `json:"itchKey,omitempty"`
	ItchUser string `json:"itchUser,omitempty"`
	ItchDir  string `json:"itchDir,omitempty"`
	// GOG (app/gog.go): GogToken is the refresh token of the user's GOG
	// sign-in, encrypted like ItchKey, and GogUser the account it's for.
	// GogDir is where games installed from GOG go (empty: Games in the
	// user's folder).
	GogToken string `json:"gogToken,omitempty"`
	GogUser  string `json:"gogUser,omitempty"`
	GogDir   string `json:"gogDir,omitempty"`
	// Backups to a folder the user picks (usually one a cloud app syncs):
	// BackupDir is that folder (backups go in <dir>\Lootnest), BackupAuto
	// makes one after each session, BackupKeep is how many this PC keeps.
	// With a password, BackupSalt (base64) and BackupKey (the key made from
	// the password, DPAPI-encrypted) encrypt them; the password isn't kept.
	BackupDir  string `json:"backupDir,omitempty"`
	BackupAuto bool   `json:"backupAuto,omitempty"`
	BackupKeep int    `json:"backupKeep,omitempty"`
	BackupSalt string `json:"backupSalt,omitempty"`
	BackupKey  string `json:"backupKey,omitempty"`
	// CloudSync keeps each player's saves in BackupDir up to date and brings
	// newer ones from another PC before a game starts (cloudsync.go).
	CloudSync bool `json:"cloudSync,omitempty"`
	// GameSaves keeps versions of the saves of Library games outside Steam
	// in BackupDir (gamesaves.go); SaveDB downloads the list of where games
	// keep their saves (Ludusavi's, from PCGamingWiki) to find them.
	GameSaves bool `json:"gameSaves,omitempty"`
	SaveDB    bool `json:"saveDb,omitempty"`
	// AchToastsOff stops the toast over a game when an achievement unlocks
	// (on unless turned off). AchRarity looks up how rare each achievement
	// is in Steam's public global percentages: off by default, the game's
	// Steam id is all that's sent.
	AchToastsOff bool `json:"achToastsOff,omitempty"`
	AchRarity    bool `json:"achRarity,omitempty"`
	// SteamAccountAch shows a game's achievements from the user's own Steam
	// account when nothing on this PC has them (a game they also own on
	// Steam). Off by default; it needs the Steam Web API key, and sends it
	// with the account's SteamID64 and the game's app id to Steam.
	SteamAccountAch bool `json:"steamAccountAch,omitempty"`
	// StoryAch reads the words of a game's achievements from Steam's
	// public list (hidden ones' included), so the chapters they mark show
	// how far its story is (core.StoryOf). Off by default; the game's
	// Steam id is all that's sent.
	StoryAch bool `json:"storyAch,omitempty"`
	// GameDirs are folders the user says hold games (Library, Sources):
	// the scan looks inside each as it does inside D:\Games.
	GameDirs []string `json:"gameDirs,omitempty"`
	// PointHotkeyOff stops Ctrl+Shift+F5 making a save point while a game
	// runs (on unless turned off).
	PointHotkeyOff bool `json:"pointHotkeyOff,omitempty"`
	// ScreenshotsOff stops Ctrl+Shift+F12 saving a picture of the game
	// running to Pictures\Lootnest\Screenshots (on unless turned off).
	ScreenshotsOff bool `json:"screenshotsOff,omitempty"`
	// FPSCounter shows how many frames a second the game in front draws,
	// in a corner of its screen, while a game runs (app/fps.go). Off by
	// default; Ctrl+Shift+F10 and the Home menu over a game turn it on and
	// off, so the app owns it: a page's saved settings don't change it.
	FPSCounter bool `json:"fpsCounter,omitempty"`
	// FPSInGameOff keeps the counter outside every game, never drawn
	// inside one without an anti-cheat (app/overlay.go).
	FPSInGameOff bool `json:"fpsInGameOff,omitempty"`
	// FPSCorner is where it sits: "tl" (default), "tr", "bl" or "br".
	FPSCorner string `json:"fpsCorner,omitempty"`
	// CapturesOff stops Lootnest reading the screenshots and clips other
	// apps (Game Bar, Steam, NVIDIA, AMD, OBS) keep on this PC for the
	// Timeline. On by default: it only reads folders on this PC.
	CapturesOff bool `json:"capturesOff,omitempty"`
	// SoundsOff silences the sounds for unlocks, save points and swaps, in
	// the window and over a running game (on unless turned off).
	SoundsOff bool `json:"soundsOff,omitempty"`
	// Appearance. GlassOff makes every see-through panel solid; RoomOff
	// keeps the game's art out from behind the pages (obsidian everywhere);
	// Motion is "" (like Windows: full unless Windows has animation
	// effects off), "full" (always, whatever Windows says), "less" (fades
	// only) or "off".
	GlassOff bool   `json:"glassOff,omitempty"`
	RoomOff  bool   `json:"roomOff,omitempty"`
	Motion   string `json:"motion,omitempty"`
	// DownloadsOff stops Lootnest looking in the Downloads folder for
	// updates to games no launcher updates (on unless turned off; it reads
	// only names, on this PC).
	DownloadsOff bool `json:"downloadsOff,omitempty"`
	// PadAsXbox turns a PlayStation controller into an Xbox one while a
	// game runs, for games that only know Xbox pads: Lootnest reads the
	// pad and feeds a virtual Xbox 360 pad through ViGEmBus, when that
	// driver is already on the PC (app/padbridge.go). Off unless turned on.
	PadAsXbox bool `json:"padAsXbox,omitempty"`
	// PadBatteryOff stops Lootnest reading controllers' batteries (and
	// asking a Bluetooth PlayStation pad for the full reports that carry
	// it). PadSaver is the battery saver: "" off, "low" for a pad while it
	// runs low, "on" always (core/padbattery.go).
	PadBatteryOff bool   `json:"padBatteryOff,omitempty"`
	PadSaver      string `json:"padSaver,omitempty"`
	// TVQuick has the streaming engine make the TV's display at twice the
	// stream's frame rate (Apollo's double_refreshrate), so a game waits
	// half as long for the display before a frame is sent. Off unless
	// turned on: a game that can't hold the higher rate may look uneven.
	TVQuick bool `json:"tvQuick,omitempty"`
	// ModsLinkOff puts mods in by copy only, never as hard links to
	// Lootnest's copy of them.
	ModsLinkOff bool `json:"modsLinkOff,omitempty"`
	// UpdatePointOff stops the save point made before the first start of a
	// game that updated since it last started (on unless turned off).
	UpdatePointOff bool `json:"updatePointOff,omitempty"`
	// GamePointsOff stops keeping each save a running game makes as a
	// save point (on unless turned off; app/gamepoints.go).
	GamePointsOff bool `json:"gamePointsOff,omitempty"`
	// OpenBigPicture opens Big Picture when Lootnest starts with its window
	// (not in the tray). Off by default.
	OpenBigPicture bool `json:"openBigPicture,omitempty"`
}

type Config struct {
	Version   int      `json:"version"`
	Players   []Player `json:"players"`
	Games     []Game   `json:"games"`
	Settings  Settings `json:"settings"`
	Shortcuts []string `json:"shortcuts,omitempty"` // desktop shortcuts Lootnest created, removed on uninstall
	// SteamRestores: launch options to put back for Steam games removed from
	// Lootnest (app id -> original options), applied when Steam is closed.
	SteamRestores map[string]string `json:"steamRestores,omitempty"`
	// IgnoredFound: scan results the user chose to hide.
	IgnoredFound []string `json:"ignoredFound,omitempty"`
	// LibraryPrefs: settings for Library games without profiles, by scan key.
	LibraryPrefs map[string]LibraryPref `json:"libraryPrefs,omitempty"`
	// Tags are the user's collections: Library key -> the collections a
	// game is in ("Co-op", "For the kids"), in the order they were added.
	Tags map[string][]string `json:"tags,omitempty"`
	// TagOrder: the collections in the user's order, those with no games
	// yet included. Favourites is always first and isn't listed (tags.go).
	TagOrder []string `json:"tagOrder,omitempty"`
	// PadNames are the names the user gave controllers, by Pad.ID
	// (core/padbuzz.go).
	PadNames map[string]string `json:"padNames,omitempty"`
	// AddedGames: games the user added to the Library by hand ("Add game"),
	// kept even when a scan doesn't find them.
	AddedGames []FoundGame `json:"addedGames,omitempty"`
	// Offline: games kept from going online by Windows Firewall rules
	// Lootnest made (Library key -> the programs blocked), core/offline.go.
	Offline map[string][]string `json:"offline,omitempty"`
	// Primary: for a game from more than one store (core/dupes.go), the
	// copy Start with uses (group key -> Library key).
	Primary map[string]string `json:"primary,omitempty"`
	// Separate: the group keys of games the user shows as separate copies.
	Separate []string `json:"separate,omitempty"`
	// LaunchOpts: how each game starts and what runs before and after play,
	// by Library key (core/launchopts.go).
	LaunchOpts map[string]LaunchOptions `json:"launchOpts,omitempty"`
	// Views: the Library's filters saved by name (core/views.go).
	Views []LibraryView `json:"views,omitempty"`
}

// LibraryView is the Library's filter state saved under a name. It never
// changes games; applying it only sets the filters.
type LibraryView struct {
	Name       string `json:"name"`
	Show       string `json:"show,omitempty"`       // all, profiles or owned (not installed)
	Store      string `json:"store,omitempty"`      // a store or launcher, other, or all
	Collection string `json:"collection,omitempty"` // a collection's name
	Status     string `json:"status,omitempty"`
	Profile    string `json:"profile,omitempty"` // only this profile's games
	Sort       string `json:"sort,omitempty"`
	Density    string `json:"density,omitempty"` // cover size, or list
}

// LibraryPref is what the user changed about a Library game that has no
// profiles: the name it's shown with and options added when it starts.
type LibraryPref struct {
	Name string `json:"name,omitempty"`
	Args string `json:"args,omitempty"`
	// Saves are the save folders and files the user chose for the game's
	// cloud saves (tokenized), when Lootnest couldn't find them.
	Saves []string `json:"saves,omitempty"`
}

// Empty says whether the pref changes nothing.
func (p LibraryPref) Empty() bool { return p.Name == "" && p.Args == "" && len(p.Saves) == 0 }

// CleanLibraryPref trims a game's settings and checks they're sensible.
func CleanLibraryPref(p LibraryPref) (LibraryPref, error) {
	p.Name = strings.TrimSpace(p.Name)
	p.Args = strings.TrimSpace(p.Args)
	if len(p.Name) > 120 {
		return p, errors.New("That name is too long.")
	}
	if len(p.Args) > 1000 {
		return p, errors.New("Those launch options are too long.")
	}
	if strings.ContainsAny(p.Name+p.Args, "\r\n\t\x00") {
		return p, errors.New("Names and launch options must fit on one line.")
	}
	if len(p.Saves) > 10 {
		return p, errors.New("Choose up to 10 save folders or files.")
	}
	for _, s := range p.Saves {
		if s == "" || len(s) > 400 || strings.ContainsAny(s, "\r\n\x00") {
			return p, errors.New("invalid save location")
		}
	}
	return p, nil
}

// PlayerColors is the palette offered in the UI. The first two are the defaults.
var PlayerColors = []string{"#6C9BD2", "#D9738E", "#5FB49C", "#C9A35F", "#9C88D0", "#D98A5F"}

// oldPlayerColors are the brighter colours versions up to 1.3 offered; each
// maps to the calmer colour at the same place in PlayerColors.
var oldPlayerColors = []string{"#4F8CFF", "#FF5D8F", "#2EC4A0", "#FFB020", "#A77BFF", "#FF7A45"}

func DefaultConfig() *Config {
	return &Config{
		Version: ConfigVersion,
		Players: []Player{
			{ID: "p1", Name: "Player 1", Color: PlayerColors[0]},
			{ID: "p2", Name: "Player 2", Color: PlayerColors[1]},
		},
		Games: []Game{},
		Settings: Settings{
			StartMinimized:       true,
			CloseToTray:          true,
			HideWhilePlaying:     true,
			WatchOutsideLaunches: true,
			Notifications:        true,
			BackupsToKeep:        10,
			StartTimeoutSeconds:  240,
			AutoSteamHooks:       true,
		},
	}
}

func (c *Config) normalize() {
	for i := range c.Players {
		for j, old := range oldPlayerColors {
			if strings.EqualFold(c.Players[i].Color, old) {
				c.Players[i].Color = PlayerColors[j]
			}
		}
	}
	if c.Version == 0 {
		c.Version = ConfigVersion
	}
	if c.Players == nil {
		c.Players = []Player{}
	}
	if c.Games == nil {
		c.Games = []Game{}
	}
	if c.Settings.BackupsToKeep <= 0 {
		c.Settings.BackupsToKeep = 10
	}
	if c.Settings.StartTimeoutSeconds <= 0 {
		c.Settings.StartTimeoutSeconds = 240
	}
	for i := range c.Games {
		if c.Games[i].Paths == nil {
			c.Games[i].Paths = []PathEntry{}
		}
	}
	for _, ts := range c.Tags {
		for i, t := range ts {
			if strings.EqualFold(t, FavouritesTag) {
				ts[i] = FavouritesTag
			}
		}
	}
}

func (c *Config) Game(id string) *Game {
	for i := range c.Games {
		if c.Games[i].ID == id {
			return &c.Games[i]
		}
	}
	return nil
}

func (c *Config) Player(id string) *Player {
	for i := range c.Players {
		if c.Players[i].ID == id {
			return &c.Players[i]
		}
	}
	return nil
}

func (c *Config) PlayerName(id string) string {
	if p := c.Player(id); p != nil {
		return p.Name
	}
	return id
}

func (c *Config) Clone() *Config {
	b, _ := json.Marshal(c)
	var out Config
	_ = json.Unmarshal(b, &out)
	return &out
}

func NewID(prefix string) string {
	b := make([]byte, 5)
	_, _ = rand.Read(b)
	return prefix + hex.EncodeToString(b)
}

var idRe = regexp.MustCompile(`^[a-z0-9][a-z0-9_-]{0,40}$`)
var colorRe = regexp.MustCompile(`^#[0-9A-Fa-f]{6}$`)

// ValidateGame checks a game definition. It does not touch the filesystem.
func ValidateGame(g *Game) error {
	g.Name = strings.TrimSpace(g.Name)
	g.ProcessName = strings.TrimSpace(g.ProcessName)
	g.ProcessName = strings.TrimSuffix(strings.TrimSuffix(g.ProcessName, ".exe"), ".EXE")
	if g.Name == "" {
		return errors.New("Give the game a name.")
	}
	if !idRe.MatchString(g.ID) {
		return fmt.Errorf("invalid game id %q", g.ID)
	}
	switch g.Launch.Type {
	case "steam":
		if g.Launch.AppID <= 0 {
			return errors.New("Pick the Steam game to launch.")
		}
	case "exe":
		if strings.TrimSpace(g.Launch.Exe) == "" {
			return errors.New("Choose the game's .exe file.")
		}
	case "uri":
		if !SafeLaunchURI(g.Launch.URI) {
			return errors.New("Lootnest can't start this game through its launcher; choose its .exe instead.")
		}
	default:
		return errors.New("Choose how the game is launched.")
	}
	if g.ProcessName == "" || strings.ContainsAny(g.ProcessName, `\/:*?"<>|`) {
		return errors.New("Set the game's process name (the .exe that runs while you play).")
	}
	if len(g.Paths) == 0 {
		return errors.New("Add at least one folder or file that holds the game's settings or saves.")
	}
	seen := map[string]bool{}
	for i := range g.Paths {
		p := &g.Paths[i]
		p.Path = strings.TrimSpace(p.Path)
		if p.ID == "" {
			p.ID = NewID("d")
		}
		if !idRe.MatchString(p.ID) {
			return fmt.Errorf("invalid path id %q", p.ID)
		}
		if p.Path == "" {
			return errors.New("One of the save locations is empty.")
		}
		key := strings.ToLower(p.Path)
		if seen[key] {
			return fmt.Errorf("%s is listed twice.", p.Path)
		}
		seen[key] = true
	}
	if g.PlayerArgs == nil {
		g.PlayerArgs = map[string]string{}
	}
	return nil
}

// MaxPeople is how many people Lootnest keeps, MaxRunsPerGame how many
// runs one game has (everyone's together), and MaxPlayers the whole list.
const (
	MaxPeople      = 16
	MaxRunsPerGame = 16
	MaxPlayers     = 400
)

// runNameKey is what has to differ between profiles: a person's name, or a
// run's name among the runs of the same person in the same game.
func runNameKey(p *Player) string {
	n := strings.ToLower(p.Name)
	if p.Of == "" {
		return n
	}
	return p.Of + "\x00" + p.Game + "\x00" + n
}

func ValidatePlayers(ps []Player) error {
	if len(ps) < 1 {
		return errors.New("Keep at least one profile.")
	}
	if len(ps) > MaxPlayers {
		return fmt.Errorf("Lootnest supports up to %d profiles.", MaxPlayers)
	}
	people, runs := 0, map[string]int{}
	for i := range ps {
		if ps[i].Of == "" {
			people++
		} else if ps[i].Game != "" {
			runs[ps[i].Game]++
		}
	}
	if people > MaxPeople {
		return fmt.Errorf("Lootnest supports up to %d people.", MaxPeople)
	}
	for _, n := range runs {
		if n > MaxRunsPerGame {
			return fmt.Errorf("A game can have up to %d runs.", MaxRunsPerGame)
		}
	}
	names := map[string]bool{}
	ids := map[string]bool{}
	for i := range ps {
		p := &ps[i]
		p.Name = strings.TrimSpace(p.Name)
		if p.Name == "" {
			return errors.New("Every profile needs a name.")
		}
		if len([]rune(p.Name)) > 24 {
			return fmt.Errorf("%q is too long; keep names under 24 characters.", p.Name)
		}
		p.Game = strings.TrimSpace(p.Game)
		if p.Of == "" {
			p.Game = ""
		}
		if p.Game != "" && !idRe.MatchString(p.Game) {
			return fmt.Errorf("invalid game id %q", p.Game)
		}
		k := runNameKey(p)
		if names[k] && p.Of != "" {
			return fmt.Errorf("There's already a run called %s.", p.Name)
		}
		if names[k] {
			return fmt.Errorf("Two profiles are called %s.", p.Name)
		}
		names[k] = true
		if p.ID == "" {
			p.ID = NewID("p")
		}
		if !idRe.MatchString(p.ID) || ids[p.ID] {
			return fmt.Errorf("invalid player id %q", p.ID)
		}
		ids[p.ID] = true
		p.Tagline = strings.TrimSpace(p.Tagline)
		if len([]rune(p.Tagline)) > 80 || strings.ContainsAny(p.Tagline, "\r\n") {
			return fmt.Errorf("%s's line is too long; keep it to one line under 80 characters.", p.Name)
		}
		p.Bio = strings.TrimSpace(strings.ReplaceAll(p.Bio, "\r\n", "\n"))
		if len([]rune(p.Bio)) > 300 || strings.Count(p.Bio, "\n") > 5 {
			return fmt.Errorf("%s's about is too long; keep it under 300 characters and 6 lines.", p.Name)
		}
		p.NowNote = strings.TrimSpace(p.NowNote)
		if len([]rune(p.NowNote)) > 80 || strings.ContainsAny(p.NowNote, "\r\n") {
			return fmt.Errorf("%s's note on the game they're into is too long; keep it to one line under 80 characters.", p.Name)
		}
		if len(p.Favorites) > 6 {
			return fmt.Errorf("%s can show up to 6 favourite games.", p.Name)
		}
		for _, k := range append([]string{p.Banner, p.AvatarGame, p.Now}, p.Favorites...) {
			if len(k) > 400 || strings.ContainsAny(k, "\r\n\x00") {
				return errors.New("invalid game in a profile")
			}
		}
		p.BannerY = min(max(p.BannerY, 0), 100)
		if !pluginIDRe.MatchString(p.Theme) {
			p.Theme = ""
		}
		seen := map[string]bool{}
		secs := p.Sections[:0:0]
		for _, sec := range p.Sections {
			if slices.Contains(ProfileSections, sec) && !seen[sec] {
				seen[sec] = true
				secs = append(secs, sec)
			}
		}
		p.Sections = secs
		if !colorRe.MatchString(p.Color) {
			p.Color = PlayerColors[i%len(PlayerColors)]
		}
	}
	// Runs: of a person here (not of themselves or of another run), with
	// that person's colour. A run of someone who's gone becomes a person.
	byID := map[string]*Player{}
	for i := range ps {
		byID[ps[i].ID] = &ps[i]
	}
	for i := range ps {
		p := &ps[i]
		if p.Of == "" {
			continue
		}
		parent := byID[p.Of]
		if parent == nil || parent.ID == p.ID || parent.Of != "" {
			p.Of, p.Game = "", ""
			continue
		}
		p.Color = parent.Color
	}
	for i := range ps { // someone with runs is a person, not a run
		if ps[i].Of != "" {
			for j := range ps {
				if ps[j].Of == ps[i].ID {
					ps[i].Of, ps[i].Game = "", ""
					break
				}
			}
		}
	}
	return nil
}

// AssignRunGames ties each run made before runs had a game (Player.Game)
// to the one game it has files in; has says whether a profile has files in
// a game. Runs with files in several games, or none, are left as they are.
// It reports whether anything changed.
func AssignRunGames(c *Config, has func(player, game string) bool) bool {
	changed := false
	for i := range c.Players {
		p := &c.Players[i]
		if p.Of == "" || p.Game != "" {
			continue
		}
		in := ""
		for _, g := range c.Games {
			if has(p.ID, g.ID) {
				if in != "" {
					in = ""
					break
				}
				in = g.ID
			}
		}
		if in != "" {
			p.Game, changed = in, true
		}
	}
	return changed
}

// RunFor says whether a profile is offered in a game: every person, and the
// runs for that game (an older run without one, where it has files).
func RunFor(p *Player, gameID string, has func(player, game string) bool) bool {
	if p.Of == "" {
		return true
	}
	if p.Game != "" {
		return p.Game == gameID
	}
	return has(p.ID, gameID)
}

// ---------------------------------------------------------------- storage ---

// Store owns the on-disk layout:
//
//	<dir>/config.json
//	<dir>/state.json            gameID -> playerID whose files are live
//	<dir>/profiles/<player>/<game>/<pathID>
//	<dir>/backups/<game>/<timestamp>/<pathID>
//	<dir>/lootnest.log
type Store struct {
	Dir string
	mu  sync.Mutex
}

func (s *Store) ConfigPath() string  { return filepath.Join(s.Dir, "config.json") }
func (s *Store) StatePath() string   { return filepath.Join(s.Dir, "state.json") }
func (s *Store) ProfilesDir() string { return filepath.Join(s.Dir, "profiles") }
func (s *Store) BackupsDir() string  { return filepath.Join(s.Dir, "backups") }
func (s *Store) LogPath() string     { return filepath.Join(s.Dir, "lootnest.log") }
func (s *Store) ProfileDir(playerID, gameID string) string {
	return filepath.Join(s.ProfilesDir(), playerID, gameID)
}

// LoadConfig returns the saved config, or defaults (and firstRun=true) if none exists.
func (s *Store) LoadConfig() (cfg *Config, firstRun bool, err error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	b, err := os.ReadFile(s.ConfigPath())
	if errors.Is(err, os.ErrNotExist) {
		return DefaultConfig(), true, nil
	}
	if err != nil {
		return nil, false, err
	}
	cfg = DefaultConfig()
	cfg.Games = nil
	cfg.Players = nil
	if err := json.Unmarshal(b, cfg); err != nil {
		// Keep the broken file for the user, start from defaults.
		_ = os.Rename(s.ConfigPath(), s.ConfigPath()+".broken")
		return DefaultConfig(), true, fmt.Errorf("config.json was unreadable and was renamed to config.json.broken: %w", err)
	}
	cfg.normalize()
	return cfg, false, nil
}

func (s *Store) SaveConfig(cfg *Config) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	cfg.normalize()
	return writeJSONAtomic(s.ConfigPath(), cfg)
}

func (s *Store) LoadState() map[string]string {
	s.mu.Lock()
	defer s.mu.Unlock()
	st := map[string]string{}
	b, err := os.ReadFile(s.StatePath())
	if err == nil {
		_ = json.Unmarshal(b, &st)
	}
	return st
}

func (s *Store) SetActive(gameID, playerID string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	st := map[string]string{}
	if b, err := os.ReadFile(s.StatePath()); err == nil {
		_ = json.Unmarshal(b, &st)
	}
	if playerID == "" {
		delete(st, gameID)
	} else {
		st[gameID] = playerID
	}
	return writeJSONAtomic(s.StatePath(), st)
}

func writeJSONAtomic(path string, v any) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return err
	}
	b, err := json.MarshalIndent(v, "", "  ")
	if err != nil {
		return err
	}
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, b, 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}

// Played is when a game was last started from Lootnest, and by whom, plus
// the last time each player started it (Players), so "Mihai, yesterday"
// still shows once Cristian has played since.
type Played struct {
	At      time.Time            `json:"at"`
	Player  string               `json:"player,omitempty"`
	Players map[string]time.Time `json:"players,omitempty"`
}

func (s *Store) RecentPath() string { return filepath.Join(s.Dir, "recent.json") }

// LoadRecent returns when each game was last played, by Library key
// ("game:<id>" for games with profiles, the scan key for the others).
func (s *Store) LoadRecent() map[string]Played {
	s.mu.Lock()
	defer s.mu.Unlock()
	out := map[string]Played{}
	if b, err := os.ReadFile(s.RecentPath()); err == nil {
		_ = json.Unmarshal(b, &out)
	}
	for k, p := range out {
		out[k] = p.withLast()
	}
	return out
}

// withLast fills in Players from Player for entries written before
// Players existed (1.17.2 and earlier).
func (p Played) withLast() Played {
	if p.Player == "" {
		return p
	}
	if _, ok := p.Players[p.Player]; ok {
		return p
	}
	m := make(map[string]time.Time, len(p.Players)+1)
	for id, t := range p.Players {
		m[id] = t
	}
	m[p.Player] = p.At
	p.Players = m
	return p
}

// RecordPlay notes that a game was just started. Only the 200 most recent
// games are kept.
func (s *Store) RecordPlay(key, playerID string, at time.Time) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	rec := map[string]Played{}
	if b, err := os.ReadFile(s.RecentPath()); err == nil {
		_ = json.Unmarshal(b, &rec)
	}
	next := Played{At: at, Player: playerID, Players: rec[key].withLast().Players}
	if playerID != "" {
		m := make(map[string]time.Time, len(next.Players)+1)
		for id, t := range next.Players {
			m[id] = t
		}
		m[playerID] = at
		next.Players = m
	}
	rec[key] = next
	trimRecent(rec)
	return writeJSONAtomic(s.RecentPath(), rec)
}

// trimRecent keeps the 200 most recently played games.
func trimRecent(rec map[string]Played) {
	for len(rec) > 200 {
		oldest := ""
		for k, p := range rec {
			if oldest == "" || p.At.Before(rec[oldest].At) {
				oldest = k
			}
		}
		delete(rec, oldest)
	}
}

func (s *Store) PlaytimePath() string { return filepath.Join(s.Dir, "playtime.json") }

// LoadPlaytime returns how long each player has played each game through
// Lootnest, in seconds, by Library key and player id.
func (s *Store) LoadPlaytime() map[string]map[string]int64 {
	s.mu.Lock()
	defer s.mu.Unlock()
	out := map[string]map[string]int64{}
	if b, err := os.ReadFile(s.PlaytimePath()); err == nil {
		_ = json.Unmarshal(b, &out)
	}
	return out
}

// AddPlaytime adds a finished session's length to a player's time in a game.
// Sessions under a minute (a crash at start) and over a day (a clock jump)
// aren't counted.
func (s *Store) AddPlaytime(key, playerID string, d time.Duration) error {
	if playerID == "" || d < time.Minute || d > 24*time.Hour {
		return nil
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	pt := map[string]map[string]int64{}
	if b, err := os.ReadFile(s.PlaytimePath()); err == nil {
		_ = json.Unmarshal(b, &pt)
	}
	if pt[key] == nil {
		pt[key] = map[string]int64{}
	}
	pt[key][playerID] += int64(d / time.Second)
	return writeJSONAtomic(s.PlaytimePath(), pt)
}

// MaxTagsPerGame and MaxTags keep collections a handful, not a database.
const (
	MaxTagsPerGame = 8
	MaxTags        = 64
)

// CleanTags checks a game's collections: names trimmed, at most
// MaxTagName characters, no duplicates (whatever their case), at most
// MaxTagsPerGame.
func CleanTags(tags []string) ([]string, error) {
	out := []string{}
	seen := map[string]bool{}
	for _, t := range tags {
		t, err := cleanTagName(t)
		if err != nil {
			return nil, err
		}
		if t == "" {
			continue
		}
		if seen[strings.ToLower(t)] {
			continue
		}
		seen[strings.ToLower(t)] = true
		out = append(out, t)
	}
	if len(out) > MaxTagsPerGame {
		return nil, fmt.Errorf("A game can be in up to %d collections.", MaxTagsPerGame)
	}
	return out, nil
}

// SetTags puts a game (by Library key) in these collections; none takes it
// out of all of them. The same name in another case reuses the existing one.
func (c *Config) SetTags(key string, tags []string) error {
	if key == "" || len(key) > 400 || strings.ContainsAny(key, "\r\n\x00") {
		return errors.New("invalid game")
	}
	tags, err := CleanTags(tags)
	if err != nil {
		return err
	}
	known := map[string]string{strings.ToLower(FavouritesTag): FavouritesTag}
	for _, t := range c.TagOrder {
		known[strings.ToLower(t)] = t
	}
	for k, ts := range c.Tags {
		if k == key {
			continue
		}
		for _, t := range ts {
			known[strings.ToLower(t)] = t
		}
	}
	added := false
	for i, t := range tags {
		if have, ok := known[strings.ToLower(t)]; ok {
			tags[i] = have
		} else {
			known[strings.ToLower(t)] = t
			added = true
		}
	}
	if added && len(known) > MaxTags {
		return fmt.Errorf("Lootnest keeps up to %d collections.", MaxTags)
	}
	if c.Tags == nil {
		c.Tags = map[string][]string{}
	}
	if len(tags) == 0 {
		delete(c.Tags, key)
	} else {
		c.Tags[key] = tags
	}
	return nil
}
