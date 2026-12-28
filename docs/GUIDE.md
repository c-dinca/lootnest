# Using Lootnest

The README is the short version. This page has the details: how a swap works, what profiles can't separate, adding a game by hand, where Lootnest keeps its data, Playnite, and installing without a window.

## How profiles work

![The picker that opens before a game starts](screenshots/picker.jpg)

1. You start a game from the Library, from Steam, or from a Lootnest desktop shortcut.
2. Lootnest asks who's playing.
3. It saves the files currently on the PC back to whoever they belong to, backs them up, and copies in the chosen player's files.
4. The game starts. Lootnest watches its process.
5. When the game closes, Lootnest saves the files to that player's profile.

For Steam's Play button, Lootnest sets the game's launch options to `"…\Lootnest.exe" --steam <app id> -- %command%`. It edits Steam's `localconfig.vdf` only while Steam is closed, changes only `LaunchOptions`, and keeps a backup. Options you already had are kept, and they're put back when you turn profiles off or uninstall Lootnest.

### Anti-cheats (FACEIT AC)

Some anti-cheats only let Steam start the game, so with FACEIT AC running, CS2 can't start through Lootnest's launch option. When that happens, Lootnest offers **Fix it and start the game**. It switches the game to **Let Steam start this game** (also in **Edit game**), takes itself out of the launch options, and starts the game for the chosen player through Steam.

From then on, start the game from Lootnest or from the **<game> (Lootnest)** desktop shortcut, and both ask who's playing. Steam's own Play button can't ask for these games, so if you use it anyway, a notification says whose settings are loaded.

### What profiles can't separate

Lootnest swaps files on your PC. Anything that belongs to the Steam account stays shared: achievements, playtime, friends, inventory and online ranks. So do settings a game keeps in the Windows registry or on its own servers. If everyone can have their own Steam account, that separates everything; profiles are for when you share one.

## Adding a game by hand

If the scan misses a game, use **Add game** and choose the Steam game or the .exe. Lootnest fills in the save locations it finds: with **Find save locations online** on, first the ones PCGamingWiki lists for the game, then folders named like it. Add any others yourself. [PCGamingWiki](https://www.pcgamingwiki.com) lists them for most PC games, in the "Game data" section. Paths can use `%APPDATA%`, `%LOCALAPPDATA%`, `{LOCALLOW}`, `{DOCUMENTS}`, `{SAVEDGAMES}`, `{STEAM}` and `{STEAMUSER}`.

Data lives in `%LOCALAPPDATA%\Lootnest`:
- `profiles\<player>\<game>`
- `backups\<game>\<date-time>`
- `covers`
- `avatars` and `banners` (pictures for player profiles)
- `shelf.json` and `activity.json` (each player's shelf and time played per day)
- `playnite.json` (the time played each import from Playnite brought in, so it's added once)
- `backup.json` (when the last backup to your folder was made)
- `sync.json` (what each player's cloud saves were at the last sync)
- `gamesaves.json` and `savedb.json.gz` (cloud saves of games outside Steam, and the save locations list)
- `safety-net\` and `safetynet.json` (copies of saves games keep inside their own folder, the last 5 per game)
- `config.json`
- `lootnest.log`

## Achievements

Lootnest reads a game's achievements from the PC: Steam's own files, or the ones a Steam-compatible tool writes beside the game. It reads them again by itself when a game closes and when you open its page again, so new unlocks show without a button. For a game you also own on Steam whose copy on this PC records none, **Achievements from my Steam account** (Settings, Online, off by default) shows your Steam account's: it needs your Steam Web API key, and your Steam profile's Game details must be public.

Big Picture leaves out games played only with a keyboard and a mouse (Counter-Strike 2, Riot's games): they're in its Library, under Keyboard and mouse. Lootnest reads controller support from Steam's files on this PC (and a game's store details, if Game details is on); nothing goes online for it. Right-click a game on the PC to leave it out or show it; Big Picture's Settings, Controller, turns this off.

A game missing from the Library? Lootnest finds stores' games from their launchers, and games in folders at the top of each drive, in folders named like Games or Jocuri, and one level inside a folder of games with any name. Anywhere else, add the folder in Library, Sources, **Folders with games** (the folder that holds games, or the game's own); it's looked in at every scan.

When a game's achievements mark its chapters or its end, a ring beside Play says how far the story is for the profile shown ("Chapter 3 done", Finished). It's read only from those achievements: a game that doesn't mark its chapters shows nothing, and one that marks only its endings shows Finished once one is reached. Steam keeps many chapter achievements' words hidden; **Story progress** (Settings, Online, off by default) reads them from Steam's public list, sending only the game's Steam id.

## FPS counter

**Ctrl+Shift+F10** while a game runs shows how many frames a second the game in front draws, in a corner of its screen (choose which in Settings, Games and swaps), and hides it. The Home menu over a game and Big Picture's Settings turn it on and off too. Lootnest counts the frames Windows itself reports (Event Tracing for Windows, as PresentMon and Xbox Game Bar do), so nothing is put into the game. Windows gives those reports only to programs with an administrator's rights, so the first time, **Allow** puts a small frame reader of Lootnest's in Program Files (`Lootnest\Frame counter`) and a task in Task Scheduler (`\Lootnest\Frame counter`) that starts it with your account's highest rights while a game runs. Windows asks once, then it works with no prompt. Only administrators can change the reader, so the task can't be used to run anything else. **Remove**, in the same place, takes both away; do that before uninstalling Lootnest, since uninstalling doesn't ask for administrator. A game in exclusive fullscreen draws over every other window, the counter included; borderless or windowed shows it.

In games without an anti-cheat, the counter is drawn inside the game instead, with a frame's time beside the number, as Steam's overlay is: Lootnest loads a small part of its own (lootnest-overlay64.dll, built from `native/overlay` in this repository) into the game while the counter is on, and it touches only the call that shows each frame. That way it shows over exclusive fullscreen too, and needs nothing allowed. It never goes into a game with an anti-cheat anywhere in its folder, a Steam game with Valve Anti-Cheat, a game known to be played online (GTA V, Red Dead Redemption 2, Call of Duty and others), or any game while an anti-cheat runs; those keep the counter outside. **Draw it inside games without an anti-cheat**, in the same Settings, turns this off. Direct3D 11, Direct3D 9 and OpenGL games get it inside; Direct3D 12 and Vulkan games show it outside the game.

## Lootnest and Playnite

Lootnest works alongside [Playnite](https://playnite.link); it doesn't replace it. **Import from Playnite**, in Settings, Data and activity, brings in what Playnite knows about the games on this PC: time played and when last played, statuses (Playing, Beaten, Completed, Abandoned, Plan to Play, On Hold), favourites, ratings (Playnite's score as 1 to 5 stars), notes, and, if you choose, categories and tags as collections. The import is one way: Lootnest reads Playnite's library (`%APPDATA%\Playnite\library`, or the `library` folder of a portable Playnite) and never writes to it. Close Playnite first, because it keeps its library to itself while it's open.

Games are matched by their store and id (Steam, Epic, GOG), then by install folder, then by name. Playnite's games that aren't on this PC aren't added. Statuses, ratings, notes and time played go to the profile you choose. A status, rating or note only comes in for a game that has none; time played is added to what Lootnest counts, and importing again adds only what's new. Lootnest copies its own records to `backups\import` first, and **Undo** puts them back.

## Playing on a TV

Lootnest has a TV mode for streaming the PC to a TV: Big Picture on the whole screen, made to read from the sofa and to work with a controller alone. Who's playing comes first when more than one person uses the PC, then your games; Play loads that profile's files and starts the game, and Lootnest comes back when the game closes. Start (Menu on an Xbox pad) opens a menu with Who's playing and **Exit TV mode**.

To set it up, open **Settings, TV** and choose **Set up**. Lootnest downloads Apollo, a free, open-source streaming engine, from its own releases on GitHub, checks it, and installs it; Windows asks once. Lootnest then signs it in with a password of its own, keeps its settings pages to this PC and its firewall rules to your home network, and adds TV mode as the one thing it streams. You never need to open Apollo.

For an LG TV, choose **Add an LG TV** in Settings, TV. The TV needs developer mode, once: in LG Content Store install Developer Mode, sign in with a free LG developer account, turn on Dev Mode Status (the TV restarts), then turn on Key Server. Lootnest finds the TV, takes the passphrase Key Server shows, installs Lootnest for TV on it and pairs it, with nothing to type on the TV. LG ends developer mode after about 50 hours unless it's extended, so Lootnest extends it every 12 hours while the PC and the TV are on; Settings, TV says if it couldn't. Lootnest for TV is open source too: it's a fork of Moonlight TV, at github.com/c-dinca/lootnest-tv-webos.

For an Android TV, Google TV or Fire TV, choose **Add an Android TV** in Settings, TV. On the TV, once: open Settings, then About (on a Fire TV: My Fire TV, About), select Build seven times (on a Fire TV, the device's name) until it says you're a developer, then turn on Network debugging in Developer options (USB debugging where there's no such line; on a Fire TV, ADB debugging). Lootnest finds the TV, and the TV asks to allow this computer: tick Always allow, then OK. Lootnest installs Lootnest for TV, opens it and pairs it. Afterwards you can turn network debugging off again; turn it on to update the app with Install again. Some newer TVs only offer Wireless debugging with a pairing code, which Lootnest doesn't do yet. This Lootnest for TV is a fork of Moonlight for Android, at github.com/c-dinca/lootnest-tv-android.

A controller can be plugged into the TV or paired with the PC. Over USB, older LG TVs only take the controllers LG lists (Xbox 360 wired, PlayStation 3, Logitech F310, F510 and F710); a DualSense or DualShock 4 needs a USB adapter such as the Mayflash Magic NS 2 or 8BitDo Wireless Adapter 1, or webOS 5 and later for Bluetooth. A controller paired with the PC itself always works, since the game reads it there.

On another TV, install Moonlight, open it and choose this PC (it shows as "Lootnest on" and the PC's name). The TV shows a PIN: type it in **Add a TV** in Settings, TV, with a name for the TV, and choose **Pair**. Then choose Lootnest on the TV: Lootnest opens there in TV mode, starting first if it wasn't running. Exit TV mode ends the stream; ending the stream from Moonlight leaves TV mode, and a game that's running keeps running, with its saves kept as always.

Settings, TV also forgets a TV, ends a stream that's stuck, turns the engine off and on again (Windows asks), and saves a report of the engine's log and Lootnest's to attach to a GitHub issue. To remove Apollo, use Windows Settings, Apps.

With a streaming host you set up yourself (Apollo or Sunshine), add an app whose command is Lootnest with `--tv`, for example `"%LOCALAPPDATA%\Programs\Lootnest\Lootnest.exe" --tv`, and turn off its "wait for all processes" option.

The app the host starts is a second, small Lootnest that only keeps the stream open. The one that loads profiles and starts games runs on its own, so the host ending the stream never stops it in the middle of loading a profile's files.

## Plugins

A plugin adds something Lootnest doesn't come with. Install one in Settings, Plugins, **Install from file**. Most are data only. One with a script is off until you've read what it asks to do and allowed it, and in safe mode (hold Shift while opening Lootnest) none runs. [PLUGINS.md](PLUGINS.md) has the details and how to write one.

### Updates from a plugin

A script plugin you install and allow can offer updates for games no store keeps up to date. Lootnest comes with no such plugin.

- **Updates**, under From plugins, and on the game's page: **Update** downloads beside the game, never over it.
- When the update is one archive (.zip, .7z or .rar) at an https address, Lootnest reads it where it lies and takes only the files that differ from the game's, so you need room for what changed, not for the whole game twice. It shows how many files change and are new, copies your saves, then moves the new files in; the ones they replace go to `<folder>.lootnest-old` and **Roll back** puts them back.
- Otherwise, when the download is the whole game, Lootnest shows what it keeps, copies your saves, and replaces the folder. The old folder stays until you've played or for 14 days, and **Roll back** puts it back.

## Installing without a window

For scripts and package managers, run `start /wait Lootnest-Setup.exe --silent` in Command Prompt, or `Start-Process Lootnest-Setup.exe --silent -Wait` in PowerShell (`/S` and `/silent` work too). It installs for your Windows account with a Start menu shortcut; on an upgrade the desktop shortcut and Start with Windows stay as they are, and a first install adds neither. It doesn't open Lootnest afterwards. It exits with 0 when Lootnest is installed and 1 when it couldn't be, and then writes the reason to `Lootnest-Setup.log` in your `%TEMP%` folder.

## Updating and uninstalling

To update, use **Settings > Check for updates**. Your profiles, games and saves are kept. To uninstall, use Windows **Settings > Apps > Installed apps**.

## Lootnest on Linux

The Linux version is new. It finds the games of Steam (native, Flatpak or Snap), Heroic (Epic, GOG, Amazon and games added to it), Lutris, Bottles and the itch app, and games in folders, `~/Games` included. Profiles, runs, save points, the safety net, cloud saves and achievements work as on Windows.

- **Windows games** run through Proton or Wine, and keep their saves inside a Wine prefix, a folder that stands in for `C:\`. Lootnest reads each game's saves in its own prefix: Steam's for a Proton game, the one Heroic, Lutris or Bottles made, or Wine's own (`~/.wine`) for a game in a folder.
- **Starting a Windows game** from Lootnest uses umu-launcher when it's installed, else Wine. Choose in **Settings > Games and swaps > Windows games on Linux**. Steam, Heroic and Lutris games start through their launcher.
- **Steam's launch options** are left alone on Linux, so start a game with profiles from Lootnest, not from Steam, for its profile's files to be swapped in.
- **Install and remove:** `./install.sh` puts Lootnest in `~/.local/bin` and in your applications menu; `./install.sh --remove` takes it away. Your profiles and saves stay in `~/.local/share/lootnest`. To update, install the newer download over it.
- **Big Picture** fills the screen (F11, or from the sidebar) and works with a controller. Lootnest reads controllers itself only for their Home button (the Xbox or PS button) over a game, and for Big Picture when the window doesn't have the keyboard. Settings > Controllers lists them. Your desktop gives you the right to read them; a controller Lootnest can't open is left out.
- **Keys while you play:** Ctrl+Shift+F5 makes a save point and Ctrl+Shift+F12 takes a screenshot while a game runs. On X11 Lootnest holds them itself, as on Windows. On Wayland it asks the desktop for them (GNOME 48, KDE Plasma 5.27 or newer): the desktop may ask you once, and may give other keys, which Lootnest's log names. A desktop without it gives no keys; save points still work from the game's page.
- **Screenshots** on X11 are of the game's window. On Wayland they're of the whole screen, through the desktop, which may ask you the first time; a save point's picture is left out there.
- **The tray** needs AppIndicator support on the desktop (on GNOME, the AppIndicator extension). Keys you give Lootnest are kept encrypted with a key in your desktop's keyring.

- **Coming from Windows:** Settings > Data and activity > **Lootnest from Windows** brings your profiles, runs, saves, save points, time played and collections from Lootnest on Windows. Close Lootnest on Windows first. Then mount the Windows drive in your file manager, or copy its `AppData\Local\Lootnest` folder to a drive Linux keeps. The Windows folder is only read. Keys Windows kept encrypted (Steam Web API, SteamGridDB, itch.io, GOG, the backups' password) are asked for again. A game installed on Linux later picks up its profiles once a scan finds it.

Not on Linux yet: the FPS counter, controller batteries, Vibrate and the PlayStation controller as an Xbox one, TV mode, the FPS counter, unlock notes over a game (they come as notifications), Keep a game offline, mods from Nexus, and updating Lootnest from inside it.

## PlaySwap

Lootnest was called PlaySwap until version 1.3. Installing Lootnest over PlaySwap carries over players, games, profiles, backups and the Steam set-up.
