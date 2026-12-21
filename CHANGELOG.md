# Changelog

## Unreleased

- **A DualSense game keeps its PlayStation buttons.** With "PlayStation controller as Xbox" on, a game that knows the DualSense could see it as an Xbox controller too, so its button signs kept switching between the two. Three things caused it, and all three are fixed. Steam's update of November 2026 moved its game data into a new folder Lootnest couldn't read, so no Steam game counted as knowing PlayStation controllers; Lootnest reads the new folder now. Discord, a launcher or another program open beside the game also asked for an Xbox controller; now a game that knows the DualSense wins. And a Steam game started from Big Picture or TV mode always got an Xbox controller; Lootnest now checks what that game knows, and also checks the game Steam says is running, however it was started.
- **Steam's data is read again.** The same new folder also holds what Lootnest reads for Steam games you own but haven't installed, a game's controller support, and the overlay, so those work again with the latest Steam.

## 2.24.2

- **Trying a save puts it where the game reads saves.** A save brought for Red Dead Redemption 2 went into the first folder Lootnest swaps for the game, which can be its Settings folder, where the game never looks for saves, so the run started at the prologue. The save now goes beside the saves like it, in whichever of the game's folders they are, and the run leaves out your other saves of that kind along with their .bak copies. When no folder has a save like it yet, Lootnest asks which folder it goes in. You can still choose the folder yourself.
- **Trying a save says what to do next.** The dialog says in plain words that a new run starts from the save and your own saves don't change. Once the run is made, Lootnest shows which folder the save went into, which of your saves it left out of the run, and the steps: press Play as the run, then Continue or Load Game in the game. A Play key is right there.

## 2.24.1

- **Starting a game with profiles no longer freezes Lootnest.** Since 2.19.0, Lootnest locked itself up as it started a game with profiles: the game started, but Lootnest stayed on "Launching", its window stopped answering, and the session never ended, so the time played, save points and saving the profile's files back didn't happen. It now follows the game as before, and a check in the code keeps this kind of lock-up from coming back.

## 2.24.0

- **Trying a save starts from that save.** A save brought from a mod or a friend (a Skip Prologue for Red Dead Redemption 2) went into the new run beside your own saves, so the game continued from your latest one instead. The run now holds the brought save without your other slots of that kind, so Continue loads it; your own profile keeps all of them. Several save files in one archive go to the right folder too, beside the game's own saves. A run made before this keeps your slots: load the brought save from the game's own Load menu, or try the save again.
- **When the window stops answering, Lootnest notes why.** If Lootnest's window freezes (as it did for some as a game closed), it writes down what it was doing, and Report a problem includes it, so the cause can be found and fixed.
- **Moving a game finishes faster, and says the right time left.** Small files are now copied several at a time, each still checked against the original. Near the end of a move, where a game's thousands of small files go, the time left no longer jumps to 25 minutes at 99%: it counts the files left as well as the gigabytes, the speed shows as files a second, and the size line says how many files are still to go.
- **Lootnest for Linux, a first version.** A download for Linux (`lootnest-linux-x64.tar.gz`) with an install script for your home folder. It finds games from Steam, Heroic, Lutris, Bottles, the itch app and game folders, starts Windows games with umu-launcher or Wine in their own prefix, and keeps profiles, save points and saves as on Windows. Big Picture fills the screen and works with a controller, its Home button included over a game. Ctrl+Shift+F5 (save point) and Ctrl+Shift+F12 (screenshot) work while you play, through the desktop on Wayland. TV mode and a few Windows-only features aren't there yet (the guide lists them).
- **A tidier play bar on a game's page.** Play and the profile it plays as are one key in that profile's colour: the left part starts the game, the right part changes the profile. Beside it, one line says whose files are in and whether the game is ready to play. Someone else, New run, Profiles and the other keys beside Play are all the same height. The long folder path under the title is now two small chips: the folder's name (hover for the whole path, click to open it) and the game's size, with a small meter of how full that drive is and the space left.

## 2.23.1

- **Lootnest's window shows again.** In 2.23.0 the window stayed empty: the interface had grown past what Windows' web view takes in one piece, so it showed nothing. The interface now loads in two parts and is far under that limit, with a check that keeps it so.

## 2.23.0

- **Runs belong to their game.** A run (Skip Prologue) is a save of its own in one game, so it now shows only in that game: Counter-Strike 2's Who's playing no longer offers Cristian's Skip Prologue made for Red Dead Redemption 2. Runs made before this version are tied to the one game they have saves in. Competitive games (Counter-Strike 2, Valorant, League of Legends, Dota 2 and the like, and any game with a kernel anti-cheat) get no runs at all; each person keeps their own profile there as before.
- **Who's playing, with runs.** Each person is a column: their own profile on top, then their runs of this game as rows in their colour, and **New run** at the end of the list. A long list scrolls inside the column, so many runs never push the others away, and 1 to 9 pick the people first, then the runs. The seat menu lists people only: a run is picked on its game's page.
- **Where a game is installed.** A game's page shows, beside its size, the folder it's in (a click opens it) and how much space is left on that drive, in amber when the drive is nearly full.
- **A cleaner icon at small sizes.** In the taskbar, the tray and the window's corner, the red ring no longer sits in the arcs and the two arcs no longer run together; the sign is drawn the same on both sides, so it no longer leans left, and the icon has every size Windows uses at 125% and 150% scaling, so Windows no longer shrinks a bigger one.
- **Two PlayStation controllers are two players.** With **Show a PlayStation controller to games as an Xbox one** on, each DualSense or DualShock 4 now gets an Xbox controller of its own, so two people in a fighting game each have their own; before, only the first one was turned into an Xbox controller.
- **Games that know PlayStation controllers get them as they are.** A game Steam lists with DualSense or DualShock support (TEKKEN 8, for one), whose store details say so, or with Sony's controller library in its folder no longer gets an Xbox copy of the pad, which made it see one controller twice and give it to two players. In a game's Launch options, **PlayStation controllers** is Automatic, Leave them as they are, or Show them as Xbox controllers.
- **Name your controllers.** In Settings, Controllers, the pencil beside a controller gives it a name ("Mihai's", "White DualSense"), and **Vibrate** makes that one buzz briefly, so it's clear which is which. A DualSense, a DualShock 4 and a lone Xbox controller can vibrate. Names show there and in what the Xbox controllers note says while a game runs. Over Bluetooth a name follows the controller; over USB it's the controller in that port. A Bluetooth DualSense or DualShock 4 that has vibrated sends its full reports until it's turned off, as it does with Steam.
- **Controller batteries.** Settings, Controllers shows how charged each controller is, and whether it's charging or charged; Big Picture shows it in its top bar, beside who's seated. Lootnest warns when one drops to 20%, again at 10%, and says when one is charged, in the window or over the game. A DualSense and a DualShock 4 say their charge in steps of 10%; an Xbox controller says only a rough level. **Show how charged controllers are** turns it off.
- **Battery saver.** In Settings, Controllers (and Big Picture's Settings): Off, When a controller runs low, or Always. It turns off a PlayStation controller's light bar and player lights, puts a DualSense's vibration to sleep until the controller is switched off, and Lootnest's own Vibrate key waits. When it runs low turns it on below 20%, and off again once the controller charges.
- **"Controller connected" says it once.** A Bluetooth controller that drops and comes back, a window that was hidden, or the Xbox controller Lootnest makes for a game no longer bring the note up again.
- **The TV apps carry the new sign too.** Lootnest for TV on LG TVs (1.6.4) and on Android TV (1.0.2) show the red ring over two arcs as their icon, and on LG TVs on the screen they open with and their home screen, instead of the gem in a nest. Lootnest brings an LG TV's app up to date by itself when the TV is on and the app isn't open; on Android TV, **Update to 1.0.2** in Settings, TV puts the new version on (with network debugging on, as when it was added).

## 2.22.0

- **A run reads as its person's.** A run (Skip Prologue of Cristian) is a save of Cristian's own, not another profile, and the game page now says so: Play says **Play as Cristian**, the profile beside it shows Cristian with a **Skip Prologue run** label, the files are "Cristian's Skip Prologue files", the card on the art says "In the Skip Prologue run", and the Profiles list shows each run under its person. The swap screen, the profile list and the right-click menu say it the same way.
- **One Lootnest sign everywhere.** The taskbar, the tray, the window and the installer now show the same mark as the sidebar: a red ring over two light arcs, on the dark tile. The red gem in a nest is gone. The mark is back beside "Lootnest" in the sidebar too.

## 2.21.0

- **Hours played for games without profiles.** A game you play with profiles off (a game in a folder, from Hydra) now shows how long you played it: Lootnest adds up every session it already kept for the Timeline, so time played before this version counts too. The Profiles list, which showed everyone at 0 h on such a game, is gone from its page.
- **The time, achievements and save points on the game's art.** A game's page has Home's glass card at the lower right of its art: the hours (Steam's, for a game Steam counts, else Lootnest's), the achievements and the save points. Home's card shows Steam's hours too when Steam counts the game.
- **Change profile without starting the game.** On a game with profiles, the profile beside Play opens the list of everyone: pick one and their files are loaded (a copy of the others' first, as always), without the game starting. The whole page follows: Play, the hours, the achievements, the story and the save points are theirs. **Someone else** is now **Play as someone else**.
- **Save points by profile.** A game with profiles shows the save points of the profile its page is on, with **Everyone's** beside the count to see all of them.
- **Will it run for games in a folder.** It showed only for games whose Steam id came from the scan; it now shows for every game whose Steam page Lootnest finds, by name or by a file beside the game, as Game details do.
- **Achievements from tools that keep their saves beside the game.** A Goldberg or GSE tool can be set to keep its saves in the game's folder (local_save.txt beside steam_api64.dll, or local_save_path in steam_settings\configs.user.ini) or under another folder name (saves_folder_name). Lootnest now reads achievements there too, and Check why lists those places.
- **Profiles side by side.** The Profiles page has a second tab, **Side by side**: pick who to compare, see each one's time, games, finished games, achievements and longest sitting with the leader of each marked, then every game any of them played, with each one's hours, status and achievements, and who leads in it.
- **Community, redone.** The reviews from Steam are now rows like the rest of the page: the writer's hours when they wrote it, large, then their words, and the share that recommends the game as a bar under the head.
- **A game started through a launcher is followed again.** When a game with profiles started from Lootnest ran under another program's name than its own (Red Dead Redemption 2 started with its launcher before it), Lootnest never saw it running: the time played wasn't counted, no save the game made was kept, nothing went into the Timeline, and the profile's files weren't saved back when it closed. Now, for a game whose launch options start a launcher (Start with, or a program under Before you play), a program with a window in the game's folder counts as the game while Lootnest waits for it, the launcher itself only when nothing else is there; other games are looked for only by their own names, as before, and the log says which program it follows. When a game really doesn't start, the log says what Lootnest looked for.
- **The window's bar is inside Lootnest.** Windows' own title bar, with its logo and caption, is gone: the game's art now runs to the top of the window, and Minimize, Maximize and Close sit at the top right, drawn in Lootnest's look, as in Steam. Drag the window by its top strip or the sidebar's top, double-click there to maximize, and resize from any edge as before; snapping to a screen's side still works. The logo beside "Lootnest" in the sidebar is gone too.

## 2.20.1

- **Fewer saves kept from a game that saves all the time.** Games such as Red Dead Redemption 2 save every minute or so, and each of those became a point on the Saves tab, with a picture taken every time. Lootnest now keeps one of the game's own saves every 5 minutes, plus always its latest, so an hour of play leaves about a dozen; the pictures are taken as often. Save points you make or rename, and those Lootnest makes before an update or going back, are never let go.
- **The time played on a save point counts this sitting.** A point made while a game ran showed the time played up to the start of the sitting, so all of them read the same; it now adds the time since the game started.

## 2.20.0

- **A save brought as a mod goes to Try a save.** Some downloads on mod sites are someone's saved game (a 100% save, a prologue skip). Added on the Mods tab, such a save landed in the game's own folder, where the game never looks, so nothing changed. Lootnest now tells a save from a mod by its file names (Red Dead Redemption 2's SRDR3 files, GTA V's, .sav, .sl2, .ess and the like, or names shaped like the game's own saves) and by Nexus Mods' Saved Games category, and offers **Try it as a save**: a new run with that save in place, while everyone else's saves stay as they are. A save already on a game's Mods tab says so, with the same key.
- **Try a save puts one save beside the saves like it.** A single save file used to go at the top of the game's save folder; games such as Red Dead Redemption 2 keep saves one folder down (Profiles, then your profile's folder), so it now goes next to the files named like it.

## 2.19.1

- **Start with: Lootnest sees the game running as that program too.** When the program chosen under Start with was the game itself under another name, Lootnest kept waiting for the game's usual .exe, so a game with profiles stayed on "Loading your files and starting" while you played, until Lootnest was restarted. Now the game counts as running whichever of the two programs is open: the screen closes once the game is up, and your saves go back to your profile when it closes. Lootnest also waits a little longer for a launcher to hand over to the game before it calls the session over.

## 2.19.0

- **Mods added before profiles were on come along.** A game's mods are kept by the game's place in the Library, and turning its profiles on (or off) gives it another one, so mods added before seemed gone. The Mods tab now shows them under **Added before profiles were on** (or while they were on), and **Bring here** copies a mod into the list you're looking at and turns it on; **Bring all here** brings them all. Mods that are in the game's folder come together: Lootnest takes them out by the old list and puts them back in by the new one, so the game stays modded and Put the game back still works. The old copy stays. More, **Open Lootnest's copies of the mods** opens the folder where a game's mods are kept.
- **Start a game with its launcher.** Some games in a folder have to start from a launcher of their own rather than the .exe Lootnest found. Manage, Launch options, **Start with** lets you choose that program: Play starts it instead, while the game stays the same in Lootnest, with its name, cover, icon, saves and achievements, and Lootnest still sees when the game itself runs and closes (it waits up to 20 minutes for you to press Play in the launcher). Desktop shortcuts start the launcher too. **Use** the game's own .exe goes back.
- **The FPS counter inside the game, as Steam's.** In games without an anti-cheat, the counter is now drawn into the game's own picture, with a frame's time beside the number ("144 FPS 6.9 ms"), so it shows over exclusive fullscreen too and needs nothing allowed. Lootnest goes into such a game only while the counter is on, and only touches the part that shows each frame, as Steam's and Discord's overlays do. It never goes into a game with an anti-cheat anywhere in its folder, a Steam game with Valve Anti-Cheat, a game played online (GTA V, Red Dead Redemption 2, Call of Duty and the like), or any game while an anti-cheat runs: those keep the counter outside the game. Settings, Games and swaps, **Draw it inside games without an anti-cheat** turns it off. Direct3D 11, Direct3D 9 and OpenGL games get it inside; Direct3D 12 and Vulkan games show it outside, which works there since they have no exclusive fullscreen.
- **The FPS counter works without signing out.** Allowing it used to add your account to a Windows group that only counted from your next sign-in, so the counter stayed blank until then. Now **Allow** (Settings, Games and swaps) puts a small frame reader of Lootnest's in Program Files and a task in Task Scheduler that starts it while a game runs: Windows asks once, as administrator, and the counter works right away, with no prompt after that. **Remove**, in the same place, takes both away. It also counts frames from one more of Windows' reports, so more games show a number.

## 2.18.1

- **Big Picture in the same glass as the PC window.** Keys, rows, cards, the bar at the top and the menu are now the see-through, blurred glass of Lootnest's window on the PC, over the game's art, instead of solid grey plates; the sections at the top sit in one glass pill, as the PC's sidebar does. Glass off in Settings, Appearance makes them solid, as on the PC.
- **Home's cards are gone.** The row of cards under the games (Play, Save points, the next achievement, Mods) came out: A on a cover opens the game, as before.

## 2.18.0

- **Lootnest for TV 1.6.3 (LG).** The TV app's Settings, which it shows before it's connected to your PC, no longer has words running into its keys: the whole app now uses Lootnest's own letters, as its home screen does, instead of the TV's, and the part in focus is lit as Lootnest's keys are. Lootnest updates the app on an LG TV by itself.
- **Big Picture's Home shows more about the game in focus.** Under the games to pick up, a row of cards follows the one you're on: Play for whoever sits at the PC (Down, then A, plays), its save points, the next achievement to unlock, how far the story is, and the mods that go in when you play; A on a card goes straight there. The cover in focus rises with a glow in your profile's colour while the others step back, your collections come right after, and the music changes key a little with each game.
- **Big Picture has music, and Triangle takes you to Settings.** Big Picture plays a calm piece of its own while you look for a game, as a console's home screen does; it fades away while a game or an app runs, under a trailer and behind the Home menu over a game. The bar at the top has a Settings key: press **Triangle** (Y on an Xbox controller) anywhere in Big Picture to go to it, then the cross (A) to open Settings; Triangle again goes back to where you were. Settings has icons for each part, a new **Sound and music** part with the music's volume, a **TV** part in TV mode, and the setting in focus opens to say what it does.
- **Mods in Big Picture.** A game with mods has a **Mods** key on its page in Big Picture and TV mode: turn each mod on or off for whoever is playing, and they go into the game when you press Play, as on the PC.
- **The PC's monitors stay yours in TV mode.** While a stream runs, the TV is Windows' main display, so windows opened on the PC (a browser, a folder, Settings) appeared on the TV, where the mouse can't go. Now a window that opens on the TV is moved to the PC's monitor the mouse is on, unless it's the TV's: Lootnest, a game or app started from Big Picture (with its launcher), or a game's own dialog. Each of the PC's monitors has a taskbar with every app on it, Lootnest included, and its own Leave TV mode bar; your taskbar settings come back when TV mode ends.
- **The controller works on the TV while someone uses the PC.** In TV mode and Big Picture, as soon as a window on the PC's own monitors was clicked, the TV's controller did nothing in Lootnest but the PS (or Home) button: the browser inside Lootnest reads controllers only while its window has the keyboard. Now Lootnest reads the controller itself whenever its window is the one in front on the TV, so the D-pad, the stick and every button work, and what's chosen stays lit, while someone else types and clicks on the PC. A game in front on the TV still gets the controller to itself.
- **Every save the game makes is kept.** While a game runs, each time it saves (by itself, a checkpoint, or your own save in its menu), Lootnest keeps that save as a point on the game's Saves tab, "Saved by the game", with a picture of the game. The newest 30 per game are kept; save points you make, and the ones before an update or going back, are never let go, and one you rename becomes yours. The Saves tab shows the newest five of them, with the rest a click away. Turn it off in Settings, Games and swaps.
- **Save now: a save point saves the game first.** A save point made while a game runs used to copy only what the game had last saved, so it could be minutes old. Choose the game's quick save key in its Saves tab (Lootnest suggests it for games it knows, such as F5 for Skyrim, Fallout, Cyberpunk 2077 and Baldur's Gate 3, or F6 for Half-Life 2), and **Save now**, Ctrl+Shift+F5 in the game and Make a save point in the Home menu over a game press it, wait until the game has written its save, then keep it. If the game doesn't save (some can't during a fight or a scene), nothing is made and Lootnest says so. Lootnest never presses keys in a game with an anti-cheat.
- **Go back to a save point takes the game there.** Going back used to refuse while the game ran, and afterwards the game could still load a newer save, so it looked as if nothing happened. Now **Go back to it** closes a running game the way closing its window does (it never forces it), keeps the saves as they are now as a save point, puts the save point in place as the game's newest save, and starts the game on it, as the Play key would. It's the newest save afterwards, so a game's Continue loads it, and for Steam Cloud it's the newer copy. If a game asks something as it closes, answer it; Lootnest waits half a minute, then says so and changes nothing.

## 2.17.0

- **An FPS counter.** While a game runs, **Ctrl+Shift+F10** shows how many frames a second it draws, in a corner of its screen, and hides it again. It also turns on and off from the Home menu over a game (the controller's Home or PS button in Big Picture and TV mode), Big Picture's Settings and Settings, Games and swaps, where you choose its corner. Lootnest reads the frame timings Windows itself reports, as Xbox Game Bar does: nothing goes into the game, so anti-cheats have nothing to see. Windows lets an app read them only for administrators and the Performance Log Users group, so the first time, **Allow** in Settings adds your account to that group (Windows asks once), and it works from your next sign-in to Windows. It shows over windowed and borderless games and most fullscreen ones; a game in exclusive fullscreen draws over every window, so switch that one to borderless.
- **Mods from Nexus Mods, inside Lootnest.** A game's Mods tab has **Your mods** and **Nexus Mods**. Search the game's mods on Nexus Mods, sort them, and open one to see its pictures, what it needs (such as a script loader) and its files. **Download** opens the file's page on nexusmods.com in a small window of Lootnest's own, signed in with your Nexus account, without opening your browser: press Manual download there (Mod Manager Download leads you to it), as on the site. Lootnest takes the download into its own folder, not your Downloads, shows how far it has come, then closes that window and shows what adding the mod would do; it's then on the game's list like any mod you bring: per profile, with the game put back as it was in one click. Turn it on in the Mods tab or in Settings, Online (off by default): the game's name and what you search for go to Nexus Mods; adult mods aren't shown.

## 2.16.2

- **An emergency key for TV mode.** When the TV or Lootnest stops answering while TV mode or Big Picture is on, press **Ctrl+Shift+Q** on the PC's keyboard: the mouse is let go, the taskbar comes back, the TV's stream ends (so the PC's screens come back as they were), and Lootnest quits, even when its window doesn't answer. The bar on the PC's screen in TV mode says so, and Ctrl+Shift+F11 still leaves TV mode without quitting.
- **A keyboard for the controller in Stremio, Spotify and Discord.** Press A on a search box or a message box and a keyboard comes up at the bottom of the screen: move over it with the D-pad, A types, X deletes, Y adds a space, B closes it, and Start (or Done) searches.
- **Stremio plays videos again.** Its page couldn't reach Stremio's streaming server on your PC (the browser inside Lootnest now asks before a site reaches the PC itself, and nothing could answer that with a controller), so it said streaming wasn't working. Lootnest's Stremio window now lets it through, for that site only. Videos still need the Stremio program installed, which brings the server; Lootnest's log says whether it found and started it.
- **Lootnest for TV 1.6.2 (LG) and 1.0.1 (Android TV).** On the TV app's own screen, pressing left or right too many times no longer leaves nothing selected (only restarting the TV helped): the choice stops at the first and last key. Nothing is drawn over the keys any more. On LG TVs the sound no longer drifts behind the picture after a hiccup on the network. Lootnest updates the app on an LG TV by itself; on an Android TV, use Install again in Settings, TV, where the row says there's a newer one.

## 2.16.1

- **Every game on Big Picture's Home.** On a PC where nothing was played with Lootnest yet, Big Picture's Home showed only the first 12 games by name, so a game such as TEKKEN 8 was only in its Library tab. Home's **Your games** now holds every game (with a long Library, the first 120 and a tile for the whole Library), and after you play, it still follows Continue playing.

## 2.16.0

- **Big Picture shows the games you can play with a controller.** Games played only with a keyboard and a mouse, such as Counter-Strike 2, Dota 2 and Riot's games, no longer fill Big Picture's rows: they wait in Library, under **Keyboard and mouse**. Lootnest reads which games have controller support from Steam's own files on this PC, and from a game's store details when you already have them; a game nobody says anything about stays in. Right-click a game on the PC for **Leave out of Big Picture** or **Show in Big Picture**, and turn it all off in Big Picture's Settings, Controller.
- **Your installed games in the sidebar.** Under the collections, the sidebar now has **Installed**, every game installed on this PC, so you don't need the Library to find one; with All games shown, the ones not installed follow under **Not installed**.
- **Games in a folder of your own are found.** A game in a folder of games with a name of your own, such as `D:\Jocuri PC\TEKKEN 8`, showed in the Library under the folder's name, or not at all. Lootnest now looks one level deeper into such folders. And in Library, Sources, **Folders with games** lets you add any folder Lootnest should look in, or a game's own folder.
- **How far the story is, beside Play.** When a game's achievements mark its chapters ("Complete Chapter 3", "Leave Act II") or its end ("Finish the game"), a ring beside Play says how far the story is for the profile shown, such as "Story 50%, Chapter 3 done", or Finished; click it for the Achievements tab. Many games keep the words of their chapter achievements hidden: turn on **Story progress** in Settings, Online to read them from Steam's public list (only the game's Steam id is sent; off by default). A game whose achievements don't mark its story shows nothing, and one that marks only its endings shows Finished once one is reached.

## 2.15.1

- **A game with no achievements says what's missing.** When a game's copy keeps no achievements on the PC but Lootnest knows its Steam id, its Achievements tab lists what showing your Steam account's achievements needs (Steam signed in, your Steam Web API key, the setting turned on, your Steam profile's Game details public), each lit once it's done, and says what Steam answered. Settings, Online explains the same.
- **A game from Hydra moved to another drive keeps its Steam id.** After a move into a folder Lootnest scans, the game showed as a plain game folder and lost the Steam id Hydra knew, so its achievements, save locations and Steam account achievements had nothing to go on. It keeps them now, and shows as from Hydra again.

## 2.15.0

- **No more marking achievements by hand.** 2.14.0 let each profile mark a game's achievements as done when nothing on the PC records them. That's gone: achievements show only when the game or a tool on the PC records them. Marks made in 2.14.0 stay in `hand-achievements.json` and are no longer shown.
- **Animations on PCs with Windows' animation effects off.** When Windows' animation effects are off, Lootnest used to drop almost all of its motion, so the achievement card didn't tilt or turn under the pointer. Settings, Appearance, Motion now has **Like Windows** (the default, as before) and **Full**, which keeps every animation whatever Windows says; the setting says when Windows has them off. The achievement card follows the pointer unless Motion is Off.
- **Moving a game shows the time left, and can be made small.** While a game moves to another drive, the dialog shows how far it is in big numbers, the time left and the speed, and where it goes from and to, with a light running along the bar. **Minimise** (or Escape) turns it into a small card in the corner that keeps counting while you use Lootnest; click it to see the whole move again. The same goes for Steam games moved with Game Mover.
- **Achievements show up by themselves.** When a game closes, Lootnest reads its achievements again, and a game's page asks again when you come back to it, so a game whose tool writes its file at the first unlock shows its achievements without pressing anything.
- **Achievements from your Steam account.** For a game you also own on Steam whose copy on this PC records no achievements, turn on **Achievements from my Steam account** in Settings, Online: Lootnest shows your Steam account's unlocks, with names and pictures. It needs your Steam Web API key, and your Steam profile's Game details must be public. Off by default.

## 2.14.0

- **Achievements for games that keep none on the PC.** Some games, such as Red Dead Redemption 2 outside Steam, keep their achievements only on their own servers, so Lootnest had nothing to read. A game's Achievements tab now offers **Mark them by hand**: Lootnest gets the game's list from Steam once (names, descriptions, pictures and how rare each is; only the game's Steam id is sent, no key needed), and each profile marks the ones it has done. They show on the Achievements page and in Share like the others, follow the game if it moves, and **Stop marking by hand** keeps every mark. Nothing is written into the game.
- **Move a game from Hydra to another drive.** A game Hydra installed now has **Move to another drive** in Manage and in Settings, Storage, like other games in a folder. Hydra can't move games itself, so Lootnest copies the folder, checks the copy, then sends the old one to the Recycle Bin. Afterwards, choose the game's program again in Hydra, in its new folder.
- **A game kept offline can move.** Moving a game that Windows Firewall keeps offline no longer asks you to let it go online first: after the move, Windows asks once, and the rules follow the game to its new folder.

## 2.13.0

- **Add an Android TV.** Settings, TV has **Add an Android TV**, for Android TV, Google TV and Fire TV (Sony, TCL, Philips, Chromecast with Google TV, Fire TV sticks and others). Turn on network debugging in the TV's Developer options (on a Fire TV, ADB debugging), and Lootnest finds the TV, installs Lootnest for TV on it, opens it and pairs it, with nothing to type on the TV: the TV only asks once to allow this computer. Lootnest for TV opens Lootnest's TV mode on your PC, wakes the PC if it sleeps, and comes back to its own screen after a stream with Play, Settings and Quit. Lootnest talks to the TV only on your network, with its own key, kept encrypted. It installs Lootnest for TV 1.0.0.

## 2.12.0

- **Plugins can no longer open magnet links.** A script plugin can ask Lootnest to download an update only over the web, with every file checked; Lootnest hands nothing to a torrent app. Achievements are no longer read from one folder named after a group that repackages games.
- **Releases come with no plugins.** The Sources and updates plugin is no longer part of Lootnest: not in its releases and not in its code. Lootnest still runs a script plugin you install and allow yourself, and still shows the updates it offers, now under **From plugins** on the Updates page. A plugin no longer sees where a launcher downloaded a game from.
- **An update from a plugin takes only what changed.** When an update is one archive (.zip, .7z or .rar, in one part or several) at an https address, Lootnest no longer downloads the whole thing and unpacks a second copy of the game. It reads the archive where it lies and compares each file with the game's: files that are the same aren't downloaded at all from a .zip or a .7z, and from a .rar or a solid .7z they pass by without being saved. Only the changed and new files are kept, beside the game, so a 100 GB game with a 3 GB update needs about 3 GB free (plus a margin), not 200. Before anything changes, the panel says how many files are replaced, how many are new, how many are already the same, and what's only in your folder; your saves are copied first. Applying moves files on the game's drive, so it's quick and needs no more room: every file replaced or no longer in the new version goes to `<folder>.lootnest-old`, kept until you've played or for 14 days, and **Roll back** puts each one back. If Lootnest closes in the middle, the game goes back as it was at the next start. Pause keeps what's been taken. A site that won't send parts of a file gets the whole download first, as before, and the archive is deleted once it's read. An installer still needs its whole download.

## 2.11.2

- **Plugin and mod switches work with the mouse.** The switch beside a plugin, and beside a mod in a game's Mods tab, didn't react to a click (only to the keyboard). A plugin with a script also shows **Allow and turn on** until it's allowed, and asks right after it's installed.

## 2.11.1

- **A script plugin came with the release**, beside the installer, off until you allowed what it asks. Releases after 2.11.2 come with none.

## 2.11.0

Plugins can run a script, once you allow what it asks, and a script plugin can offer updates for your games.

- **Plugins can hold a script.** A plugin may now bring one script that Lootnest runs inside itself, with a time limit. It's off until you read what it asks to do (go online, read the list of your games, offer updates, show notices) and allow it, and a new version that asks for more waits for you again. A script can keep a key for a service; Lootnest stores it encrypted and sends it only to that service. Its pages show in Settings, drawn by Lootnest. In safe mode no script runs. Data plugins work as before.
- **Updates from a plugin.** A script plugin can offer updates for games no store keeps up to date. They show on the Updates page and on the game's page, with **Update**, which downloads into a folder beside the game, never over it, after checking there's room; you can pause, resume or cancel.
- **A whole new build replaces a game's folder safely.** When what was downloaded is the whole game, Lootnest shows what it keeps before anything changes: your saves are copied first (they show among the game's copies on its Saves tab), the saves inside the folder are carried into the new one, and you can tick other things only your folder has, such as a mods folder. The old folder is renamed aside, not changed, and stays until you've played the new build or for 14 days; **Roll back** puts it back, after copying your saves again. If anything fails on the way, or Lootnest closes in the middle, the old folder goes back by itself and the Updates page says what happened; every step is in the update's log. A patch or an installer goes to the update panel you know, and an installer runs only when you click.

- **Stremio with a TV interface.** Stremio in Apps is now Stremio's own web version in a window of Lootnest's, which the controller drives: the stick or D-pad moves, A opens, B goes back. Behind it runs the streaming server of the Stremio program on your PC, started when the window opens and ended when it closes, so what the program plays, this plays. Without Stremio installed the page says its server is missing; Lootnest installs nothing.

## 2.10.4

Apps in TV mode and Big Picture, tidied.

- **One Spotify in Apps.** Spotify on this PC is gone from TV mode and Big Picture; Spotify is the one the controller drives.
- **Stremio 5 is found.** Stremio shows in Apps when the program is installed, in Stremio 5's folder too.

## 2.10.3

Last stream reads a real stream better.

- **A hiccup isn't a slow network.** Frames lost in a few seconds only are said as a hiccup, beside what the rest of the stream shows, and no longer blame the network.
- **A game under the stream's rate is named.** When the network and the PC are quick but fewer frames a second were sent than the stream asks for, Last stream says so: a lower graphics setting in the game will feel quicker.
- **Save a report names the TV**: its model and webOS version, on TVs that didn't say before.

## 2.10.2

For a stream that feels slow: Lootnest says where the delay was, and can have games drawn sooner.

- **How the last stream went.** When TV mode ends, Lootnest reads from the TV how the stream went and keeps it: Settings, TV has Last stream, with frames lost, the network's time there and back, the PC's time and the TV's for each frame, and one line that says which of them held it back. The numbers also go in Lootnest's log, so Save a report has them when the TV is off.
- **Draw at twice the stream's rate.** A switch in Settings, TV: the TV's display on the PC runs at 120 for a 60 stream, so a game's frame waits half as long before it's sent. Off unless you turn it on; turn it off again if a game looks uneven.
- **Save a report has the TV's Wi-Fi link**, when the TV says it.

## 2.10.1

Lootnest keeps the app on your TV up to date, and says where its picture settings are.

- **Updating the TV app is one click, or none.** Install again in Settings, TV asked for Developer Mode's passphrase every time, so a TV easily stayed on an old app without the Size and Quality keys. Lootnest now uses the key it kept when you added the TV: the row says which version the TV has, and Update puts the new one on with nothing done at the TV. It also does this by itself, at start and every hour, when the TV is on and Lootnest for TV isn't what's on its screen.
- **The TV app says its version.** Lootnest for TV 1.6.1 has its version in the corner of its screen.
- **Where Size and Quality are.** They're on the TV app's own screen, beside Play, which shows when no stream runs: hold Start and Select for two seconds to leave a stream. Settings, TV says so.

## 2.10.0

Discord on the TV, and a picture for a TV on Wi-Fi.

- **The TV's picture is yours to set.** Lootnest for TV 1.6.0 has two keys beside Play. Size turns through 1080p, 1440p, 4K and 720p, up to what your TV takes, and only you change it. Quality is Automatic, Light, Balanced, Sharp, or what the TV app's Settings say, where the frame rate and the exact bitrate can be set by hand as well. Install it from Settings, TV, Add an LG TV, Install again.
- **Automatic follows your network and never shrinks the picture.** At the size you chose, it starts in the middle of five steps of bitrate. After each stream it looks at how many frames were lost on the way and whether the TV kept up, takes a step down when they weren't arriving, and tries a step back up only after long clean streams. A lighter picture arrives whole and on time over Wi-Fi, which is what makes a game feel quick; the last version's 25 Mbps was too much for it.
- **How the last stream went, on the TV.** Under Ready the TV app says what the next stream asks for and, for the last one, how many frames a second were shown, the share lost on the way and how long the network took there and back.
- **Discord on the TV.** Apps has Discord: its web version in a window of Lootnest's own, full screen and magnified, driven by the controller as Spotify is (the D-pad moves a white frame, A chooses, B goes back). Sign in by scanning the QR code on its sign-in page with Discord on your phone. Join a voice channel and you hear the others wherever the PC's sound goes, which is the TV while it streams. To be heard you need a microphone the PC can hear: a stream to a TV carries no microphone back, so a headset plugged into the TV or into a controller that's plugged into the TV won't reach Discord. Only Discord's own pages get the microphone.

## 2.9.0

Spotify on the TV, driven by the controller, and the controller as a mouse over any program that needs one.

- **The controller as a mouse, when a program needs one.** In Big Picture and TV mode, the Home button's menu over anything running has Controller as a mouse. On, the left stick moves the pointer, A clicks (held, it drags), X is the right button, the right stick scrolls, the D-pad is the arrows, B is Escape and Y opens Windows' on-screen keyboard. It works only over that program, never over Lootnest, and ends when the program closes. It's on by itself for Spotify's own program and Stremio, which only know a mouse, and off for games, YouTube and Spotify's web player, which the controller drives already.
- **Spotify on the TV, driven by the controller.** Spotify has no TV interface on the web, so Lootnest opens its web player in a window of its own, full screen and magnified to be read from a sofa. The D-pad or stick moves a white frame to the nearest thing that way and scrolls the list when there's more; A chooses, B goes back, X plays or pauses, LB and RB change track. Sign in once with the PC's keyboard and it stays signed in. Spotify's own program is still in Apps as Spotify on this PC when it's installed.

## 2.8.0

Big Picture's Home screen over a game and its Achievements are new, YouTube opens in its TV layout, and the TV's picture is sharper.

- **A sharper picture on the TV.** Lootnest for TV 1.4.0 asks the PC for 1080p at 60 frames a second and 25 Mbps; it had been asking for 720p at 10 Mbps, which the TV stretched. What you choose in the TV app's Settings afterwards stays. Install it from Settings, TV, Add an LG TV, Install again.
- **How a stream went.** When a stream ends, the TV app notes how many frames arrived and were shown, how many the network lost and in how many seconds, and how long a frame took on the PC, on the way and on the TV. Save a report includes it, so stutter can be traced to the network, the PC or the TV.
- **The Home button's screen over a game is new.** It no longer jumps between its choices: a controller's direction moves one step, and holding it repeats calmly, in Big Picture too (a stick resting near its edge used to press again and again). The light slides from one choice to the next. Beside the choices are the game's achievements: how far along you are, the latest you unlocked and the ones most players have that you don't yet. New choices: Make a save point without leaving the game, and Achievements, which opens the game's achievements in Lootnest.
- **Achievements in Big Picture, as on a console.** The games are down the left; the one in focus shows its achievements on the right, with a ring, the count and how many of each rarity you have. OK goes into the list: every achievement with what it asks, how many players have it and when you unlocked it, the rarest first.
- **Choosing answers back.** The profile you pick comes forward with a ring in its colour while the others step back, a cover comes forward as its page opens and a light crosses it when the focus lands on it, a page's keys and rows arrive one after another, and the art behind comes a step closer. All of it follows Motion in Settings.
- **YouTube on the TV opens in its TV layout.** It opened the desktop site in Edge, with the cookie question and nothing a controller could move through. YouTube is now a window of Lootnest's own, full screen, in the layout TVs and consoles get: the controller's D-pad or stick, A and B drive it, signing in is the code YouTube shows for your phone, and you stay signed in the next time. It no longer needs Edge or Chrome, and nothing of your browser opens in it.

## 2.7.0

Lootnest stays on the screen while you play from Big Picture or TV mode, as a console's home does.

- **No desktop when a game starts.** In Big Picture and TV mode, the game's art fills the screen while it starts, the game comes to the front, and Lootnest stays right behind it. In Big Picture the window used to hide and show the desktop; in TV mode other programs' windows could show.
- **The Home button over a game** (Xbox's Guide, a PlayStation pad's PS button) opens a menu over a picture of the game, in Big Picture as well as TV mode: go back to the game, go to Lootnest, or close the game.
- **The menu remembers the game.** Resume and Close the game did nothing after the menu had opened once; they work now.
- **A game left running shows as Playing** in Big Picture, and its page has Go back to the game and Close the game, for Library games too.
- When the game closes, Lootnest is what's there, also for games Lootnest can't follow by their process.
- **A PlayStation controller as an Xbox one in games** (Settings, Controllers, off unless you turn it on): while a game runs, Lootnest reads your DualSense or DualShock 4 and games see an Xbox 360 controller, for games that only know Xbox ones. It uses the ViGEmBus driver when it's already on the PC (DS4Windows and the TV streaming set-up install it); Lootnest installs no driver. A game that knows your controller itself can be left alone in its Launch options.

## 2.6.0

Big Picture and TV mode, rebuilt for the sofa: a console's home screen that a controller or a TV's remote is enough for.

- **Everything is reachable with the arrows, OK and Back.** Up from the first row goes to the bar; left and right there change the section; the menu has its own key at the end of the bar. A TV remote is enough.
- **The focus is kept.** Each row remembers where you were, and so does each screen. Back from a game's page lands on its cover.
- **Back goes one step at a time**: it closes what's on top, then goes up to the bar, then to Home, and on Home it asks before leaving.
- **Home shows the game in focus large**: its art over the whole screen, its logo, when it was played, the hours, the achievements, and whose files are loaded. A row of covers sits below, with Apps, your collections and all your games under it.
- **Collections are chips in the Library.**
- **Motion**: the focus grows a cover and rings it, rows and screens slide, the art behind cross-fades and drifts slowly, covers that are still loading shine. Settings, Appearance, Motion (and Windows' reduced motion) turn it down or off.
- The same picture at 1080p and at 4K, with text never under 24 pixels at 1080p.
- **A game's page in Big Picture** has its achievements as a row to look through, the rarest you have first, and a **Save points** key: make one now, or go back to one. Going back asks first, with Cancel in focus, and keeps the saves as they are now.
- **Notes in Big Picture** show under the bar on the right, at TV size, instead of over the prompts.
- **A controller that was already on shows its own signs at once** (a DualSense's cross, circle, square and triangle, L1 and R1), without waiting for a press.
- The screen a game starts on and the Home-button menu over a game are the same size on any TV.
- **Settings in Big Picture**, made for a remote, from its menu: the parts on the left, big rows that OK changes on the right, and a line saying what the row in focus does. Sounds, Motion, Open in Big Picture, achievement notes, and **Button signs**.
- **Button signs** can be set to Xbox, PlayStation or Nintendo. A controller plugged into the TV reaches the PC as an Xbox one, so this is how a DualSense on the TV gets its own signs.
- **Achievements in Big Picture** says how many you have of all, and each game's card has its cover and a bar. OK opens the game at its achievements.
- **Trailers behind the game in focus** in Big Picture: a row in its Settings, off unless you turn it on, and only with Game details on. The trailer starts without sound two seconds after the focus rests on a game, and goes when you move on or a game starts.
- The picker and dialogs over Big Picture have a plain dark veil instead of a blurred one.
- **Lootnest for TV 1.3.2**: on the TV app's own screen, the key in focus lights up and grows a little, as in Big Picture; Play keeps its red and takes the ring. Add an LG TV again to get it.

## 2.5.2

Leaving TV mode from the PC.

- **A bar on the PC's screen while Lootnest is on the TV**, at its bottom right, saying what's on the TV, with **Leave TV mode**. It never takes the keyboard from what you're doing on the PC.
- **Ctrl+Shift+F11 leaves TV mode** from the PC's keyboard, wherever you are, and so does **Leave TV mode** in Lootnest's tray menu.
- Leaving ends the TV's stream and puts the PC back as it was: the taskbar, a free mouse, and Lootnest where it was before.

## 2.5.1

- **The mouse no longer gets stuck on the TV in TV mode.** It stays on the PC's own screens while TV mode is on, so you can use the PC, and the TV is driven by the controller alone. It's free again when TV mode ends.
- **YouTube opens in its TV layout, full screen,** with no browser window around it and none of your browser's extensions or sign-in opening on the TV. Your own browser is left as it is. To use your account, choose Sign in on YouTube and type the code it shows at youtube.com/activate on your phone; it stays signed in after that.

## 2.5.0

Apps in TV mode.

- **Spotify, YouTube and Stremio on the TV.** Big Picture's Home has an Apps row with the ones on this PC: Spotify and Stremio as installed, and YouTube in its TV layout, which the controller drives, in a window of its own. They open in front of Lootnest like a game: Home opens the menu over them, and closing them brings you back.
- **Lootnest for TV 1.3.1 notes how it plays sound**, so Save a report shows why a TV stays silent. Install it with Add an LG TV, Install again.

## 2.4.0

The Home button in TV mode.

- **The controller's Home or PS button opens a menu over the game**, as on a console: Resume game, Lootnest (the game keeps running behind it) and Close the game (press twice). Press Home again or B to go back to the game, and Play on the game that's running goes back to it too. It works with the controller on the TV, an Xbox controller, and a DualSense or DualShock 4 connected to the PC.
- **Home with no game running opens TV mode's menu.**

## 2.3.0

TV mode works like a console.

- **Lootnest stays on the TV while you play.** It no longer hides when a game starts, so the TV never shows the desktop: the game opens in front of Lootnest, and closing it brings you straight back. Starting another game works the same way.
- **A game starting fills the TV with its art**, its name and a progress line, until it's up. B comes back while it's still starting.
- **No Windows taskbar on the TV** while TV mode is on; it comes back when TV mode ends.
- **The PC's mouse doesn't wander onto the TV.** The TV's display sits only at a corner of your monitors while it streams. Lootnest updates the streaming engine the next time it starts with no stream running.
- **The stream no longer ends when Lootnest is busy for a few seconds**, such as while it saves a profile's files after a game.

## 2.2.11

- **Install again on a TV that's already paired** no longer says it didn't pair: the TV app needs no PIN then and goes straight on to start Lootnest, which Lootnest now reads from the TV app's log.
- **Save a report names the TV's webOS version**, beside the TV app's log.
- **The guide says which controllers work on an LG TV**: older LG TVs take only the controllers LG lists over USB; a DualSense needs an adapter, Bluetooth on webOS 5 and later, or pairing with the PC.

## 2.2.10

Controllers plugged into the TV.

- **Lootnest for TV 1.3.0 uses controllers the TV doesn't know.** A controller in the TV's USB port showed "HID device connected" but moved nothing: the TV app had no button map for it. It now uses the usual button order for it (Sony's for a PlayStation controller), and its screen names the controller it sees, or says it isn't recognised. Install it with Add an LG TV, Install again.
- **Save a report includes each LG TV's own log**, with the controller's details, so a controller that still doesn't work can be fixed.

## 2.2.9

The first stream to an LG TV: Lootnest on the TV, not on the PC's monitor.

- **TV mode and its games open on the TV.** The streaming engine shows the TV a display of its own, and Lootnest opened on the PC's main monitor, so the TV showed only the desktop. While a stream runs, the TV's display is now Windows' main one, so Lootnest and the games it starts open there; the PC's monitors stay on beside it. Lootnest updates an engine it set up before the next time it starts with no stream running.

## 2.2.8

Add an LG TV pairs: the TV app found the PC and then lost it.

- **Lootnest for TV 1.2.1 pairs with the PC it was sent to.** The TV app reached the PC, then showed "This TV isn't paired with a PC yet": a PC added by its address had no name inside the app, so it couldn't find it again. Add an LG TV installs this version.

## 2.2.7

Add an LG TV pairs with the TV app even when it is already open.

- **Add an LG TV pairs even when the TV app is already open.** An open app never gets new launch parameters, and some TVs can't close it, so the app showed "This TV isn't paired with a PC yet". Lootnest now also leaves the pairing request in a file on the TV, which Lootnest for TV 1.2.0 reads at start and while it waits.
- **Lootnest knows whether the TV app is on screen.** It asked a way the TV doesn't answer and said the app hadn't opened when it had.
- **A pairing that doesn't finish brings the TV app's own steps into the activity log.**

## 2.2.6

Add an LG TV opens the TV app.

- **Add an LG TV opens the TV app.** The TV ignored the request to open it, as it did with the install before 2.2.3: the request ended before the TV read it. Every request to the TV now waits for its answer, so the app opens on the TV and pairs.

## 2.2.5

Add an LG TV, after the first try of Lootnest for TV 1.1.0 on a real TV.

- **Add an LG TV checks the network first.** When Windows treats it as Public, the TV can't reach the PC, so the TV app installed but never paired. Lootnest now says so before it installs anything, with a key that makes the network private after Windows' prompt.
- **Add an LG TV makes sure the TV app opens.** It closed the app and opened it again a second later, and a TV still closing it dropped the second step, so nothing appeared on the TV. Lootnest now waits until the app is closed, opens it, checks it's running, and opens it once more if not.
- **A TV that didn't pair says why**: the app didn't open on the TV, the TV can't reach the streaming engine, or the network is public. It no longer asks for a PIN the TV app doesn't show, and the activity log has what the TV answered at each step.

## 2.2.4

Lootnest for TV that looks and works like Lootnest.

- **Lootnest for TV 1.1.0 looks like Lootnest and does everything by itself.** The TV app had Moonlight's screens: a list of computers and their apps. It now opens on Lootnest's own screen, with the gem and Lootnest's fonts, and goes straight into Lootnest on your PC: it pairs, wakes the PC when it's asleep, and says what it's doing. When the stream ends you get Play, Settings and Quit, and if something stops it, the screen says what and offers Try again. Add an LG TV installs this version.
- **The TV app opened with an earlier PC paired went to Moonlight's list** instead of Lootnest: a saved PC wasn't recognised until it answered. It's used at once now.
- **Add an LG TV closes the TV app first** when it's already open, so it reads the pairing Lootnest sends.

## 2.2.3

Add an LG TV, after the third try on a real TV.

- **Add an LG TV installs the app the way LG's own tools do**, keeping the install request open until the TV says the app is in. The last two versions closed it too soon, so the TV never started installing.
- **It never waits forever.** Every step on the TV has a time limit, the drawer counts the seconds, and each step is written to the activity log, so a stop shows where it was.
- **The drawer says the right step**: it said "Allow it in Windows' prompt" while installing on the TV, a step that has no prompt.
- **Install while another TV or the streaming engine is busy** now says so, instead of seeming to start and never moving.

## 2.2.2

Add an LG TV, after the second try on a real TV.

- **Add an LG TV asks the TV to install the app the way it listens.** The request was sent in a form some TVs close at once without doing anything, so the app never arrived. Lootnest now sends one request, checks the app reached the TV whole, and waits up to three minutes for it to be installed.

## 2.2.1

Add an LG TV, after the first try on a real TV.

- **Add an LG TV finishes on more TVs.** When a TV doesn't confirm the install, Lootnest waits for the app to appear on it before tidying up, instead of stopping (and removing the package while the TV still read it). If the install really fails, the message says what the TV answered.
- **Add an LG TV finds the TV** when Windows Firewall drops the TVs' network answers: it also looks for LG TVs on your home network directly.

## 2.2.0

Play your PC's games on the TV, through Lootnest, with a controller: TV mode, the streaming engine set up for you, and Lootnest's own app for LG TVs. Plus reviews that load again, trailers, achievements you can share, and motion on springs.

- **Add an LG TV.** With the TV in developer mode, Settings, TV installs Lootnest for TV on it and pairs it: no PIN, nothing to type on the TV but the passphrase once. Lootnest keeps the TV's developer mode from running out while the PC is on. On the TV, Lootnest opens straight into Lootnest's TV mode, wakes the PC when it sleeps, and Start and Select held for two seconds end the stream.

- **Set up TV streaming from Settings.** Settings, TV installs Apollo, a free, open-source streaming engine, with one Windows prompt and sets it up for you: its sign-in, its pages kept to this PC, its firewall rules kept to your home network, and Lootnest's TV mode as what it streams. Pair a TV by typing the PIN Moonlight shows. You never open Apollo itself. Forget a TV, end a stuck stream, turn the engine off and on, or save a report, all from the same page.

- **TV mode, for playing on a TV.** Start Lootnest with `--tv` from a streaming host such as Apollo or Sunshine, and Moonlight on the TV shows Lootnest's Big Picture made for the sofa: larger text, Who's playing first, then your games, with only a controller. The game you start loads your profile's files as always, and Lootnest comes back to the front when the game closes. Start opens a menu with Who's playing and Exit TV mode, which ends the stream. How to set it up is in the guide, under Playing on a TV.
- **The controller works in Who's playing and its questions over Big Picture**: move between the choices, A to choose, B to go back.

- **Achievements looks better and can be shared.** The top is one panel: your whole collection as a ring in your colour, how many you've unlocked, the three rarest as medals, and Share. Games can be ordered by most complete, latest unlocked, closest to 100% or name.
- **Share your achievements as a picture**, all of them or one game's (from its card on Achievements, or Share on its Achievements tab): square for Discord and chats, or tall for a phone. Copy image puts it on the clipboard to paste with Ctrl+V; Save keeps it in Pictures\Lootnest\Achievements. Nothing is sent anywhere.
- **Saves has search and filters.** Search every copy by its game or its name, show only save points, copies before a swap or safety net copies, one profile's, today's, this week's or this month's, newest, oldest or largest first. Copies are now right under the totals, and Per game follows the search too.
- **Will it run asks players with your PC.** Steam reviews can carry their writer's hardware; turn on "Reviews from players with your card" and Will it run shows how many players with your graphics card or a close one recommend the game, the frame rate they name most, how many talk about how it runs, and a few of their words with their hardware. Only the cards' names go to Steam.
- **Memory is your installed memory** (16 GB on a 16 GB PC, not the 15.x GB Windows can use), so games no longer say the memory holds them back when it doesn't.
- **Trailers and screenshots on a game's page.** The trailer plays muted on a large stage with the others and every screenshot in a strip beside it; pick one to put it on the stage, and screenshots move on by themselves every few seconds (not while the pointer is on them). Click a screenshot on the stage to see it full size. The details sit under it, so the page has no empty space. Trailers stream from Steam, with Game details on.
- **The first cover on Home isn't cut off any more** when it's the one picked.
- **Motion on real springs.** Keys give under the click and spring back, covers lean toward the pointer with a light that follows it, dialogs, menus, toasts and switches land with a little give, and a page's cards and rows come up one after another, from soft focus into sharp. The springs are computed the way animation libraries such as Motion do it, so everything moves alike. Motion set to Less or Off still keeps it all still.
- **Achievement rings and bars fill again** when a game's achievements arrive after its page, and when you open its Achievements tab.
- **The Store loads in its own shape**: the deal, Top sellers and the capsules as glass blocks with a light passing over them, then the real ones come up in order. Searches do the same.
- **Steam reviews show again.** Steam switched off the old address for reviews on 22 October; Community and the review score in Details now use Steam's new one (still no key and no account).
- **Turning profiles off keeps you on the game's page** instead of sending you to the Library.
- **No more wrong anti-cheat notes.** A game whose folder has dots in its name (such as Game.Name.v1.0) was checked in the folder above it, so another game's FACEIT or Easy Anti-Cheat showed on its page.
- **Will it run reads more games.** Requirements that name no card ("1 GB, DirectX 11", "Dual core 2.4 GHz", "4 CPU threads") and older cards and processors are read now, and a PC far above a game's minimum gets a high score instead of a middling one. The bars and names stay inside the panel.

## 2.1.0

A clearer game page, updates that walk you through, Saves you can read, achievements as cards, what players say on Steam, and more care in the motion.

- **Motion with more care.** A game's cover opens into its page as you click it; the lit choice in tabs and switches glides to the one you pick, with a little give at the end; a game's tabs come in from the side you went to; the Updates count pops when it goes up. Motion set to Less or Off in Settings, Appearance (or reduced motion in Windows) keeps all of it still.
- **Community on a game's page.** Scroll down Overview to see what players say on Steam: the share of positive reviews, and the most helpful reviews of the past year, with how long each person had played. Show only recommending or only negative ones, open a long review in full, or read more on Steam. It's part of Game details, so it stays off until you turn that on.
- **Updating a game walks you through it**: get the update, choose it, check what it changes and apply it, with the saves and every replaced file copied first. For a game from Hydra, Open Hydra starts Hydra with the game's name copied, ready to paste in its search, and an update Hydra downloads shows up by itself, from Downloads or the folder you set in Hydra.
- **Saves is easier to read.** Each kind of copy is explained at the top (save points, copies before a swap, safety net copies), click a copy's icon to see the files in it with their size and date, and name any copy, such as "Before the boss", with the pencil.
- **An achievement as a card.** Click one, on a game's page or on Achievements, and it comes up as a card in the middle of the screen: it tilts toward the pointer, turns when you drag it, and flips to show the game, when you unlocked it and how rare it is. From the Achievements page it opens on the game's Achievements tab; a game's card there goes to that tab too.
- **Will it run, on a game's page**, in place of Status: a score out of 100 on a dial, the settings to start with (quality, resolution, frame rate, and upscaling when it helps), and your graphics card, processor and memory against the game's minimum and recommended. It uses the requirements Steam lists, read with Game details.
- The game page's Status, rating and note are gone; Collections stays.
- **Profiles on a game is a switch.** A pill on the game's page turns profiles on or off for that game; off still asks first.
- **Patch notes on the Updates page open them**: the game's News tab, with that post open.
- **Updates shows only what needs you.** Games that are up to date are out of the list; their own filter still lists them.
- **A speaker in the sidebar** turns every Lootnest sound off or back on.

## 2.0.0

Lootnest has a new look, on every screen. This release gathers 1.97 to 1.106.

- **The game you're on fills the window.** Its art sits behind Home, its page and the Library, and pages such as Saves, Updates, Achievements and Settings sit over the game you played last, blurred and dark.
- **Glass over the art.** One floating sidebar replaces the top bar: search, the sections with a light that slides to the one you're in, your games, and who's at the PC. Panels, dialogs, menus and drawers are see-through glass.
- **The website's colours**: obsidian, ice grey, and Racing Red only for the gem and a few keys. Play is the colour of whoever is at the PC.
- **Home** shows the game you're on with Play, your achievements, the rarest one you've unlocked, your time and your save points; click a cover in Continue to switch games.
- **A game's page** is one sheet of glass over its art, with its logo on top and a slim bar that stays as you scroll.
- **Who's playing** is a row of glass keys that glow in each profile's colour.
- **Big Picture** matches the window, with pill tabs and glass keys at couch size.
- **New icons**, small and sharp (Phosphor Icons), and keys with a fine top light.
- **Faster with a big library.** With hundreds of games Big Picture opens at once instead of in seconds, and pages draw about twice as fast.
- **Three looks to choose per profile**: Lootnest, Arcade (the indigo look from before) and High contrast.
- **Settings, Appearance** turns off the see-through panels or the art behind pages, and sets motion to Full, Less or Off.

## 1.106.0

The rework is done: every screen of Lootnest is in the new look.

- **Two more looks to choose from, per profile:** Arcade, the indigo look from before the rework, and High contrast, black with white text and solid panels. Choose one in a profile's Edit profile, Look; runs follow their person unless they choose their own.
- New pictures of Lootnest in the README, and the window on the website now looks like the launcher.

## 1.105.0

Faster with a big library.

- **Big Picture opens at once.** With hundreds of games it used to take seconds.
- **Pages draw about twice as fast** with hundreds of games: the Library, Home, a game's page, Saves and Who's playing.
- **Games sort by name more quickly**, numbers in names in their natural order ("Game 2" before "Game 10").

## 1.104.0

The new look reaches Big Picture and the unlock notice.

- **Big Picture matches the window.** The game you're on fills the screen more brightly, the tabs are pills with a light that slides between them, and the keys are glass.
- **Row titles in Big Picture lose their underline**, for a calmer screen from the couch.
- **The unlock notice over a game** uses the same obsidian and greys as the window.

## 1.103.0

The new look reaches Settings.

- **Settings sits over the game you played last**, like the other pages, with every group of settings on glass.
- **The list of categories is a column of glass**, with plain icons and a soft light on the one you're in.

## 1.102.0

The new look reaches Saves, Updates, Achievements and Profiles.

- **These pages sit over the game you played last**, blurred and dark, instead of a plain background.
- **Their panels are glass**, so the art shows faintly through the numbers and the rows.

## 1.101.0

The new look reaches everything that opens over a page.

- **Who's playing is a row of glass keys** over the game's art. Each lifts under the pointer and glows in that profile's colour.
- **Dialogs, menus and drawers are glass**, with the window softly blurred behind a dialog.
- **Search (Ctrl+K) shows each game's cover** beside its name.
- **Editing a game keeps its art behind the page**, dimmed, and Save changes floats at the bottom.

## 1.100.0

The new look reaches a game's page.

- **The game is the window.** Its art fills everything behind the page, with its logo or name, the store, its size and how many profiles over it. Back and Manage float as glass.
- **Everything else sits on one sheet of glass**: Play, the tabs and what each tab holds, from achievements to save points, mods, the timeline and news.
- **Scroll down and a slim bar stays at the top** with the game, its tabs and Play.
- **Screenshots open on glass** over the game, without a frame around the picture.

## 1.99.0

The new look reaches the Library.

- **The Library takes the art of the game you point at.** Rest on a cover and its art fills the window behind the Library, blurred and dark, so the covers stand out on it.
- **Covers are rounder and lift a little more** under the pointer, and settle with a small spring.
- **The Library's tools are glass.** The bar with the filters stays at the top as you scroll, over the covers, and its menus are pills.
- **The bar of selected games floats as glass** at the bottom.

## 1.98.0

The new look reaches Home.

- **The game fills Home.** The game you're on fills the whole window behind Home: its logo or name, how long ago you played and who has profiles sit over its art, with Play and Someone else on a bar of glass.
- **A card beside Play** shows what Lootnest knows about that game: achievements and how far along you are, the rarest one you've unlocked, the time played on this PC and your save points.
- **Continue is a shelf of covers.** Click a cover and Home switches to that game, art and all; click it again, or press Enter, to open its page. The arrow keys move along the shelf.
- Scrolling down Home darkens the art, so news, Who's playing, Tonight and Your saves read clearly.

## 1.97.0

The first part of a new look for the whole of Lootnest. The rest of the pages follow in the next versions.

- **The website's colours.** Obsidian instead of indigo, Ice Grey text, and no more colour for each section: Racing Red is the gem, the Updates count and one main button. Play is always the colour of whoever is at the PC.
- **One sidebar, no top bar.** The sidebar floats over the window as a sheet of glass. It holds search (Ctrl+K), the sections with a light that slides to the one you're in, your games, and at the bottom who's at the PC, Profiles, Big Picture and Settings. It still folds to a rail with Ctrl+B and can be dragged wider.
- **The game fills the window.** On a game's page, its art fills the whole window behind the page and fades to black at the bottom and the left. Pages without a game of their own sit on plain obsidian, and the Library keeps the last game's art, blurred and dark.
- **A wash of your colour.** The window takes a soft glow of the colour of whoever is at the PC.
- **New icons**, smaller and sharper, from Phosphor Icons. The section you're in has a filled icon.
- **Buttons that feel better.** Every button has a fine light along its top and presses down a little when clicked. Tabs and choices are pills; switches are rounded and light up green.
- **Section titles are plain titles**, with no coloured labels.
- **Menus, panels and messages are glass** over what's behind them; panels that open from the right float in from the edge.
- **Settings, Appearance:** turn off see-through panels, turn off the game's art behind pages, and choose Full, Less or no motion.

## 1.96.0

- **Saves in Arcade.** Your saves are a scoreboard at the top: games with profiles, games with copies, save points and the newest copy, in large numbers. What needs a look comes next, one row each with an amber lamp and the one key that sorts it. Recent copies, Per game and Cloud saves are rows on panels, each with its key on the right.
- **Updates in Arcade.** The filters are one bar of keys with their counts in large numbers. Each game is a row with its art, your version against the latest and its key. What needs a look sits in the side column under its label, with a lamp on each.
- **Achievements in Arcade.** Your score is a scoreboard: unlocked, complete, games and games finished 100%. Each game is a card with a ring of how much is done, lilac as it fills and green once it's all done. Gold, blue, green and silver now mean only how rare an achievement is.
- **The Store in Arcade.** Today's deal stands as tall as Top sellers beside it, Top sellers is a panel of rows, and deals lift under the pointer like covers. In a game's panel, every store has an Open key, and the requirements sit on a panel beside this PC's parts.
- **A new first start.** Lootnest comes up like a console: the gem drops into the nest, then one line, a green bar that runs while it looks for games and fills when it's done, your name and colour, and Continue. All of it arrives in under 0.6 seconds, and nothing moves with Windows' animation effects off.
- **Empty pages are the same everywhere:** a label in the page's colour, one line, one key.
- **Less to read.** Saves, Updates, Achievements and the Store lose their introductions and the notes that repeated what's on screen. A short line stays only where something changes files or sends something online.
- The website's screenshots show the new look.

## 1.95.0

- **Settings in Arcade.** The categories sit on a panel at the left, each with its icon, and the one you're in lights up in its section's colour. Every category is groups of rows under labels, with the setting's name on the left and its switch, box or key on the right, all lined up and the same height.
- **Less to read in Settings.** The sentences that explained what a switch does are gone. A short line stays only where a setting changes files or sends something online, and Online says what each one sends.
- **Controllers** shows the pads Windows lists beside what Lootnest sees, row for row. The apps that change your controllers each have a lamp: green while running, grey when only installed.
- **Profiles** are cards: each person's face, hours, games and latest covers, with their runs in the same card.
- **Who's playing** has a big key for each profile. It lights up in that profile's colour under the pointer, and goes down and fills with the colour when you choose it. Number keys show on each one.
- **Edit profile** opens in a panel from the right.
- **Dialogs and panels** end the same way: a line, then Cancel and the main key on the right. Every button in them is a key, and their explanations are cut down to one short line before anything that changes files.

## 1.94.0

- **The Library in Arcade.** Its sections sit under teal labels, with a count on All games and on each collection. Games you don't have installed show their install key on every cover and row.
- **Picking games** brings up a panel at the bottom with keys for Add to collection, Set status, Favourite and Hide, and the number picked in large type.
- **A game's page in Arcade.** Someone else and New run are keys beside Play, the tabs sit in a well with the current one raised, and the bar that stays at the top while you scroll is the dark frame's colour. The Saves tab's copies and Try a save have their own label.
- **Big Picture in Arcade.** The dark frame's colour behind it, each tab in its section's colour, with the current tab a block that slides to the next one. Rows start with a label in that colour. Buttons are keys that go down when pressed; Play is red, or the colour of the profile it plays as, and the game's name is in Tilt Warp. Screens come up into place, and the focus ring is larger and clear on any art. With Windows' animation effects off, nothing moves.
- **Less to read.** The Library, a game's page, its Manage panel and Big Picture lose the sentences that explained what things do. What's left is names, numbers, states and buttons, plus one short line before anything that changes files or sends something online.

## 1.93.0

- **A new look, Arcade.** Lootnest now looks like a piece of game hardware: a dark indigo frame (the top bar and the sidebar) around a lighter screen where the page is. Home is the first page made for it; the other pages take the new colours, buttons and section titles now, and get their own layouts in the next versions.
- **Every section has its colour.** Home is yellow, Library teal, Store blue, Updates orange, Achievements lilac, Saves green and Profiles pink. A section's title is a label in that colour on a line of it, and a game's page is the Library's teal.
- **The tab you're on** is a block that slides to the next tab when you change page, and takes that section's colour on the way.
- **Buttons are keys.** They sit on a lip and go down when you press them. Play is the red key, or the colour of the profile it plays as. Switches that are on light up green.
- **New type.** Page titles, game names, Play and big numbers are set in Tilt Warp; everything else in Atkinson Hyperlegible Next, made to be read at a glance, with Figtree's plain digits. All three are built in.
- **Page changes in order.** The page you leave fades as the new one comes in, its top settles into place, the section titles wipe in one after another, then the rest fades in, all in under half a second. Covers lift under the pointer, drawers slide in from the right, dialogs and menus grow into place, and your picture pops in when you sit down. With Windows' animation effects off, nothing moves.
- Home: the game you played last on a front panel with a big Play key, then Continue playing, News, Who's playing, Tonight and Your saves under yellow labels. Your saves explains its numbers under its title instead of cutting the note short.

## 1.92.0

- **Smoother page changes.** The page you go to appears at once and fades in while the one you left fades out over it, so the window is never empty between pages. A page arrives as one piece instead of section by section, and the whole change takes about a third of a second.
- Art already on this PC is ready before the page shows, so covers and the game's picture don't pop in after it.
- The window's colour follows the page you go to straight away instead of lagging behind it.
- A new page opens at the top; Back and Forward return to where you were.

## 1.91.0

- **Saves**, in the top bar where Cloud saves was: everything Lootnest keeps of your saves in one place. At the top, how many games have profiles, how many have copies, your save points and when the newest copy was made.
- **Needs a look** comes first: a game whose saves are gone from its folder, files Steam Cloud replaced, saves changed on two PCs, a cloud folder that didn't work, and games whose save folder Lootnest doesn't know yet.
- **Recent copies** lists the newest copies across your games: the safety net's copies, save points and copies made before a swap, with who they belong to, when, and their size. **Restore**, **Go back to it** and **Put back** work as they do on the game's page, and still copy what's there first.
- **Cloud saves** is now a section of Saves, with everything it had. It comes after Per game; links to it from Home and Settings land there.
- **Per game** lists every game with copies or profiles: its profiles, newest copy, save points and the space its copies take. Sort by any column, and a game's name opens its Saves tab.
- Home's **Your saves** has a **See all** link to Saves, and its link for one game opens that game's Saves tab.
- **Ctrl+K runs commands.** The search box lists commands above your games: go to any page or Settings category, Scan again, Add a game, Add a mod on a game's page, Make a save point for the game running or the one open, check for updates, sit down as a profile, Big Picture, restart in safe mode and Report a problem. With the box empty it shows a few; arrows choose and Enter runs the one chosen. With none chosen, Enter does what it did before: the first of your games, or the Store search. Esc closes, and each command shows its shortcut if it has one.

## 1.90.0

- **Signed plugins.** A plugin's author can sign it, and Settings, Plugins says on each row whether it's signed and with which key (Signed, key 1A2B 3C4D 5E6F 7A8B), or Not signed. Unsigned plugins still install as before.
- Lootnest checks a signed plugin's files against its signature, and refuses one whose files changed after the author signed it. If an installed plugin's files change later, it's turned off at the next scan or when you open Settings, Plugins, and says why.
- Lootnest remembers the key a plugin was first installed with. A new version signed with a different key asks first, with both keys shown: that can mean a new author or someone else's copy. **Cancel** keeps the version you have; **Install with the new key** installs it and remembers the new key.
- A signed version of a plugin you installed unsigned remembers its key from then on, and says so. An unsigned version can't replace a signed one, and Roll back is offered only for a version with the key you have.
- For plugin authors: `go run ./cmd/plugsign keygen` makes a key, and `go run ./cmd/plugsign sign <folder>` signs a plugin. Nothing goes online and there's no account: docs/PLUGINS.md, Signing.

## 1.89.0

- **Plugins**, a new category in Settings. **Install from file** takes a plugin's .zip. Plugins are data only: they can add games to the Library, suggest save locations, fill in game details and change colours. They can't run anything, go online, or touch your saves.
- Lootnest checks every file in a plugin before it installs it, and refuses one that holds anything but data (such as a program or a script), a file outside its own folder, a file over 8 MB, more than 32 MB or more than 500 files, and says why.
- Each plugin can be turned off, removed, or rolled back to the version it replaced. Turning off one that adds games takes its games out of the Library; games with profiles, and every save, stay as they are.
- **Games from other apps**: a plugin can read where another app lists its games, such as RetroArch's playlists or another launcher's file, and add them to the Library. Lootnest only reads those files and registry keys.
- **Save locations**: a plugin's list of where games keep their saves shows as suggestions, marked with the plugin's name. They're never used until you choose them.
- **Game details**: a plugin's summaries, genres, developers and release dates fill in what Steam's details leave empty, also with Game details off. Your own edits still win.
- **Themes**: a plugin can change Lootnest's colours, only the background, text, line and accent colours, and only if every text stays readable (WCAG AA contrast). Each profile picks its theme in Edit profile, Look; it shows while that profile is at the PC.
- In safe mode every plugin is off.

## 1.88.0

- **Mods go in as links when they can.** When the game is on the same drive as Lootnest's copy of a mod, each file goes into the game's folder as a link to that copy, so it takes no extra space and Apply is quicker. On another drive, or if a link can't be made, the file is copied as before. Settings and save files (.ini, .cfg, .json, .txt and the like, and anything in a Config or Saves folder) are always copied, because games rewrite them.
- Lootnest's copy of a linked mod is read-only, so a game can't change it by accident. If a game changes it anyway, putting the game back keeps the changed file in Lootnest's folder, and the mod's row says so: until you turn it off, or remove it and add it again, Play starts the game without mods. Every check uses the files' contents, never their dates.
- **Install mods by linking when possible** is on by default, in the Mods tab's More menu (the dots), and applies to every game. Turn it off to copy every file.
- **Conflicts.** Each mod's row says where it and another mod that's on have the same file: Overrides 3 files from Better Lighting, or Loses 2 files to HD Textures. **See the files** lists them.
- **Drag mods to change their order**, or use the arrows as before. A later mod still wins. The new order goes into the game's folder when you **Apply**.

## 1.87.0

- **Mods for each profile and run.** On a game with profiles, the Mods tab has **Mods for**: the game, for everyone, or one profile or run. Each has its own list of which mods are on and in what order; the mods themselves are kept once. A run without a list of its own uses its person's, and a person without one uses the game's. **Make its own** gives it one.
- **Play puts in the mods of whoever plays.** Their saves are swapped in first, then Lootnest takes the last player's mods out and puts theirs in, with the same checks and copies as Apply. If that can't finish, the game doesn't start and the message says why; **Put the game back as it was** still works. If their mods can't go in at all (the game's folder no longer takes mods, or a mod Lootnest kept is gone), the game is put back as it was and starts without them. In safe mode the game starts as it is.
- **Start with mods** in New run gives the run its own copy of its person's mods. Turned off, the run starts without mods.
- **Updates take the mods out first.** Before an update, from a file, an installer, itch.io or GOG, Lootnest puts the game back as it was, then updates it, and leaves the mods off, for every profile's Play too: they may not fit the new version. Apply them again from the Mods tab.

## 1.86.0

- **Mods**, a new tab on a game's page. **Add a mod** takes one you have, a .zip, .7z or .rar, or a folder, and shows what it would do first: how many files it adds, which game files it replaces, and where in the game's folder it goes. Lootnest keeps its own copy, so the file you chose can go afterwards. It never downloads a mod.
- Turn each mod on or off and move it up or down; a later mod wins where two have the same file. **Apply** copies the saves, keeps every game file a mod replaces, then puts the mods in, checking each file as it goes. **Put the game back as it was** brings every replaced file back and takes out every file the mods added.
- A file that changed while the game was modded, from a game update or your own edit, is never thrown away: Lootnest keeps it in its own folder before it puts the game back.
- If Lootnest closes or the PC turns off part way, it finishes the change the next time it starts. A file in use stops it with a plain message, and it finishes once the game is closed. Until then the game doesn't start from Lootnest, and **Put the game back as it was** still works.
- Lootnest won't put a mod in when it would replace or add a store's, its copy protection's or a Steam emulator's files (such as steam_api64.dll or a steam_settings folder), or the game's own program. Games under Program Files or WindowsApps, and games with an anti-cheat, can't have mods. Lootnest now also recognises Vanguard, FACEIT and EA AntiCheat.

## 1.85.0

- **What controller a game expects**, on its page under Details and in Big Picture: Full controller support, Partial controller support (some menus may need the mouse), with the buttons of the pad you're using. When Steam lists DualShock or DualSense support, the page says PlayStation controllers work too.
- It comes from the same Steam store details Lootnest reads when **Game details** is on in Settings, Online. Nothing more is asked of Steam, and with Game details off nothing changes. Settings, Controllers says where to turn it on.
- If Steam has it wrong, **Edit details** has a Controller choice: Steam's, Full, Partial, or Keyboard and mouse only.
- If Settings, Controllers has found an app such as DS4Windows copying your pad with nothing hiding the real one, a game with full controller support says it may see your pad twice.

## 1.84.0

- **Settings, Controllers** shows the controllers on this PC: each pad with its buttons as it labels them, its model (Xbox, DualSense, DualShock 4, Switch Pro, Joy-Con, 8BitDo, Logitech, Steam Controller and others), whether it's on USB or Bluetooth, and its Xbox-style (XInput) slot.
- Virtual pads say what made them, such as DS4Windows or Steam Input. Beside Windows' list is what Lootnest and Big Picture see right now, and which pad Lootnest ignores because it's a copy another app made.
- The apps that change how games see your pad, when they're installed or running: Steam Input, DS4Windows, DSX, reWASD, x360ce, BetterJoy, InputMapper, JoyToKey, AntiMicroX, Xpadder, HidHide and ViGEmBus, each with what it does. A plain line says when two of them translating at once can make games see double input, or when games may see your pad twice.
- Lootnest only reads what Windows says about a controller. It never opens one or sends it anything, so a Bluetooth DualSense stays in the mode your games expect. Nothing goes online.

## 1.83.0

- **Games you installed from itch.io or GOG are on the Updates page**, with your other games no launcher keeps up to date. Each row says where its updates come from and which version you have.
- When itch.io or GOG has a newer version, the row says which one and how big it is, it counts under Newer version out, and it shows under Needs a look. **Update** works as it does on the game's page: the download's progress and Cancel show in the row, then the update panel opens, with the saves copied first.
- A game that is up to date says when Lootnest last checked. One Lootnest couldn't check says why. **Check again** asks itch.io and GOG too, at once; otherwise Lootnest asks them at most every six hours.
- Disconnected from itch.io or signed out of GOG, the games stay on the page, with a link to Settings, Online to connect again.
- A game that's both a folder game and an itch.io install shows once, with the itch.io line.
- After Lootnest starts, it asks itch.io and GOG about each game once, even if it checked a little earlier, so an update it found before you closed it still shows.

## 1.82.0

- **Your GOG games, installed and updated in Lootnest.** In Settings, Online, choose **Sign in to GOG**: GOG's own sign-in page opens in your browser, the same one GOG Galaxy uses. Once you've signed in, copy the address GOG ends on and paste it into Lootnest. Lootnest keeps the sign-in encrypted on this PC, and only reads your library and downloads your games' installers.
- The games in your GOG library that run on Windows show in the Library under Not installed. **Install with GOG** shows the installer in your Windows language (or English, or another you choose) with its version, its size, the folder it goes in and the room on that drive. Lootnest downloads the installer from GOG, every part of it, checks each file, then runs it into a new folder without questions. It never installs into a folder that already has files in it.
- One progress bar covers every file of a download. Cancel stops it and keeps what it has, so installing again goes on from where it stopped. If the installer doesn't finish, the download is kept for the next try; once the game is in, Lootnest deletes it.
- A game you installed from GOG says which version you have and when Lootnest last checked. When GOG has another version, **Update** downloads its installer and opens the update panel: the saves are copied first, the installer runs into the game's folder, and Undo puts the game back, and its version with it. Games GOG Galaxy installed are left to Galaxy.
- Sign out any time: the games you installed stay. Nothing is sent to GOG until you sign in, and safe mode installs nothing.

## 1.81.0

- **Your itch.io games, installed and updated in Lootnest.** In Settings, Online, connect itch.io with an API key you make in itch.io's settings, under API keys. Lootnest uses your own key, keeps it encrypted on this PC, and only reads your library.
- The games in your itch.io library show in the Library under Not installed, with their covers. **Install with itch.io** shows the download (choose one when there's more than one), its size, the folder it goes in and the room on that drive. Lootnest downloads it straight from itch.io, checks the file, and unpacks it into a new folder of its own, without the extra folder archives often wrap a game in. It never unpacks into a folder that already has files in it. A game that comes as one .exe gets a folder of its own too. A game that comes as an installer runs its installer, and Lootnest finds the game afterwards.
- A progress bar shows each step, and Cancel stops a download and deletes what it had. Once a game is in, Lootnest deletes the download, and a note offers to open the game.
- A game you installed from itch.io says which version you have and when Lootnest last checked, with profiles on or off. **Check for an update** asks itch.io now; Lootnest also checks when you open the game's page or Updates, at most every six hours. **Update** downloads the new version and opens the update panel: the saves and every file it replaces are copied first, and Undo puts the game back, and its version with it.
- Only games you own, and only from itch.io. Disconnect any time: the games you installed stay. Nothing is sent to itch.io until you connect it, and safe mode installs nothing.

## 1.80.0

- **Import from Playnite**, in Settings, Data and activity. Lootnest reads Playnite's library on this PC and brings in, for the games that are here: time played and when they were last played, statuses (Beaten becomes Finished, Completed 100%, Abandoned Dropped, and Plan to Play and On Hold Up next), favourites, ratings (Playnite's score as 1 to 5 stars) and notes. Categories and tags can come in as collections too, if you turn them on.
- Before you import, the panel lists each game with what it gets, such as +12 h, Finished and 4 stars, and how many of Playnite's games aren't on this PC. Those aren't added: Lootnest only keeps the games that are here.
- Statuses, ratings, notes and time played go to the profile you choose. A status, rating or note only comes in for a game that has none, and time played is added to what Lootnest counts. Importing again adds only the time that's new.
- The import only reads Playnite's files and never changes them. Close Playnite first, since it keeps its library to itself while it's open. For a portable Playnite, choose its folder.
- Lootnest copies its own records before it imports, and Undo on the toast puts them back as they were.
- The first start mentions it when Playnite is on the PC.

## 1.79.0

- **Select several games in the Library** and act on them at once. Ctrl+click a cover or a row to select it, Shift+click to select a run of them, Ctrl+A for every game shown, and Esc to clear the selection. With the keyboard, Space selects the game you're on and Shift with the arrows selects the games on the way. A plain click still opens the game.
- While games are selected, a bar at the bottom of the Library says how many and offers Add to collection, Remove from the collection you're looking at, Set status for whoever is at the PC, Favourite, and Hide from the Library, with Undo. A game from more than one store changes in every store's copy. Games with profiles and games you added aren't hidden from here; take them out from their own page.
- Right-click a selected game to add all of them to a collection.
- **Saved views**: set the Library's filters, sort and cover size the way you like, then choose Views, next to the search, and Save this view, and give it a name. Choosing it again later sets them all at once. Rename or delete a view from the same menu; deleting one can be undone. A view only remembers filters, not what you searched for, and never changes your games. If you rename or delete a collection, the views that show it follow.

## 1.78.0

- **Storage**, a new category in Settings: each drive with how much is free, and a list of your games with about how much each takes: the game itself, its saves, its profiles, and Lootnest's own copies of it (copies before swaps, the safety net and save points). Click a column to sort. Lootnest counts sizes in the background after it looks for games, one game at a time, and remembers them for a week, so they're about right rather than exact. Never in safe mode.
- The Library can sort by **Largest first**, and a game's page says about how much it takes on this PC.
- **Move to another drive** for a game in a folder of its own, from Storage or the game's Manage panel. Lootnest copies the game into the other drive's Games folder (or one you choose), reads every file back and checks the copy has every file at its size. Only then does the Library use the new folder, with its playtime, collections, settings and profiles, and only after that does the old folder go to the Recycle Bin. If anything goes wrong, or you stop it, the copy is removed and the game stays where it was.
- It won't move a game that's running, one kept offline (let it go online first), or onto a drive without room for the game and a tenth more. Shortcuts you made to the old folder stop working; make them again.
- Steam games move with Game Mover, as before; games from other stores say which launcher moves them. Game Mover now reads back every file it copies too.

## 1.77.0

- Each game has **Launch options**, under Manage. For a game Lootnest starts by its .exe: the options it starts with, the folder it starts in, and Run as administrator. Windows asks each time a game starts as administrator, and the game then has full rights over the PC, so it's only for games that need it.
- For a Steam game, the options you type here are given to Steam when Lootnest starts the game, and **Open its properties in Steam** takes you to the game's own launch options there. Games their launcher starts, such as Xbox games, can't take options from Lootnest, and the panel says so.
- **Before you play**: choose apps to close before a game starts, from the apps open now or by name. Lootnest asks them to close as if you closed their windows, and waits up to 10 seconds. An app that only goes to the tray, such as Discord, closes only if you turn on Force for it, which ends it without asking.
- Start programs before a game, and after it closes, with their own options. After play, Lootnest can open the apps it closed again. If the game isn't seen running, only the apps it closed open again.
- A game's options moved from Game settings to Launch options, so there's one place for them.
- These run only for games you start from Lootnest (or from Steam's Play, for games with profiles), and not in safe mode. Lootnest only closes and starts the programs you choose; it never touches the game itself. The log lists each step.

## 1.76.0

- The sidebar works like Steam's library. The menu at its top picks which games it lists: All games, Installed, Favourites, Not installed, or the games one profile has played or has files for.
- Your collections are folders in the sidebar, each with its count, under Recent. Click one to fold or open it; Lootnest remembers which are folded.
- Drag a game onto a collection to add it. It stays in its other collections; hold Shift as you drop to move it out of the one you dragged it from. Drag a collection's name to change the order. Esc cancels a drag.
- Ctrl+click picks several games and Shift+click a run of them; drag any of them to move them all. Delete takes the picked games out of the collection they're in. They stay in your Library, and Undo puts them back.
- New collection, under your collections, asks for a name right there. Drop games on it to make a collection with them.
- Right-click a collection, or use the More button beside its name, to rename it, move it up or down, or delete it. Deleting a collection only takes its name off the games: every game stays in your Library. Renaming one to the name of another puts the two together, after asking.
- Every game's right-click menu has Add to collection, with a tick by the ones it's in. Favourites is always there and always first.
- The Library's collection shelves and Big Picture's Collections follow the order you choose. Collection names can be up to 40 characters.

## 1.75.0

- A bar across the top of the window, as in Steam: Home, Library, Store, Updates, Achievements and Cloud saves as tabs, with a line under the one you're on that moves when you change. Back and Forward sit beside them, and the search (Ctrl+K) is in the bar on every page.
- Who's at the PC is now your picture at the top right. Click it to choose who's here (or press 1 to 9 while it's open), add a run, or go to Profiles. With one profile, it shows you, your runs and Add a run. Settings is the gear beside it.
- The sidebar is for your games only, from the top of the window to the bottom. Ctrl+B still folds it to a row of covers, and you can still drag its edge.
- In a narrower window, Profiles and your name show as icons, and below 1000 pixels wide the last three tabs go under More.
- Changing pages no longer stretches the page. The page you leave fades out quickly and the new one comes up into place, a part at a time. The bar and the sidebar stay still.
- Menus open from the button you clicked, covers lift a little under the pointer, and buttons press in.
- Lootnest makes a quiet click when you change pages or a game page's tab, open or close a menu, dialog or panel, go Back, press Play, and move between covers with the arrow keys. Never while a game runs. To turn them off, switch off Sounds in Settings, under Games and swaps. That turns off every sound, Big Picture's included.
- With "Animation effects" off in Windows, pages change at once and nothing moves.

## 1.74.0

- Install, uninstall and repair games from Lootnest, through each game's own store. A Steam game's Manage panel and right-click menu have **Verify files with Steam**, and **Uninstall with Steam** while its profiles are off; a GOG game has **Open in GOG Galaxy**, where you install, uninstall and repair it; Epic, Ubisoft Connect and Battle.net games have what their launchers offer; Xbox, EA, Riot, Rockstar and Amazon games open Installed apps in Windows Settings. Each says which happens. Lootnest downloads nothing itself.
- The Library has **Not installed**: the Steam and Epic games you have that aren't on this PC from any store, greyed, each with **Install with Steam** or **Install with Epic**. They come only from the files Steam and Epic keep on this PC: no sign-in, nothing online. A game you install shows in the Library once the scan finds it.
- **Remove from this PC** for a game in a folder of its own, outside any store, in Manage and the right-click menu. Lootnest copies its saves to its backups first, checks each copy, then moves the folder to the Recycle Bin. It won't while the game runs, or for a folder that holds more than the game, such as a drive, Program Files, your user folder or the Desktop.
- Add a removed game again later, in the same folder or another, and Updates offers its saves back.
## 1.73.1

- Updating Lootnest from inside the app works again when GitHub's download link for a release fails, as it did on 8 November with "504 Gateway Timeout". Lootnest now tries the link twice, then gets the same file through GitHub's API, and still checks it against the release's SHA-256 before it runs.

## 1.73.0

- The screenshots and clips you already make with Game Bar, Steam, NVIDIA, AMD and OBS show on each game's Timeline, as "Screenshot (Steam)" or "Clip (Game Bar)" with a small picture, beside your sessions, save points and unlocks. A line at the top counts them by app.
- Click a screenshot to see it large, with the game's other pictures. Click a clip and it plays in the app Windows opens videos with.
- Lootnest matches each capture to its game by Steam's folder for it, by the game's name in the folder or file name, or by when you were playing. It only reads these folders: it never moves, renames or deletes a capture, and nothing goes online.
- Captures it can't match wait in Settings, Data and activity, Unsorted captures. Choose the game for each, and it shows on that game's Timeline, or mark one as not a game. The same place lists the folders Lootnest reads, and a switch turns it all off.
- A game with no captures says on its Timeline that Win+Alt+PrtScn takes a screenshot with Game Bar and Win+Alt+R records a clip. If Game Bar's captures are off in Windows, it says so, and where to turn them on.
- Captures are looked for when the Library is scanned and when a game closes, at most every 10 minutes, and not in safe mode.

## 1.72.0

- A game's page is now in tabs: Overview, Achievements, Saves, Timeline and News. A tab shows only when the game has something for it, so a game with no news has no News tab.
- Overview has the details, when it was last played and by whom, the three latest achievements, the latest save point, how the saves of a game from outside the stores are kept, and the profiles, status, rating, note and collections beside them.
- Achievements lists them all on the page, no longer in a panel at the side. Saves has every save point, to go back to, rename, delete or start a run from, and the copies on this PC, the copies made before swaps, and Try a save. Timeline shows more of it at once.
- Scroll down a game's page and a small bar stays at the top with the game, whose files are loaded, the tabs and Play, so Play is always one click away.
- The arrow keys, Home and End move between the tabs, and Ctrl+Tab and Ctrl+Shift+Tab do too from anywhere on the page. Each game remembers its tab while Lootnest is open, and Back returns to a game's page on the tab you left it on.

## 1.71.0

- Choose your own cover, wide art or logo for any game: open the game, then Manage, Cover and art. Pick a PNG, JPEG or WebP picture of up to 20 MB. Lootnest keeps its own copy, and your picture stays where it was, as it was.
- Remove your cover (or wide art, or logo), under each one you changed, deletes Lootnest's copy, and the game's own art shows again.
- Your art follows the game when Lootnest carries it over to a new copy in another folder.
- Games with only some art use what they have: a game with only wide art gets a cover cut from it, and one with only a cover gets wide art made from the whole cover over a blur of itself, on its page, on Home and in Big Picture.
- A game with no art at all gets a cover set in type: its name, or its logo when there is one, with its store at the bottom, so no game shows an empty box.
- A game's logo, when it has one, stands in for its name at the top of its page.

## 1.70.0

- Ctrl+Shift+F12 while a game runs saves a picture of it to Pictures\Lootnest\Screenshots, in a folder named after the game. A note over the game says it's saved, with the file's name. The picture is taken from outside the game, as any screenshot tool does; nothing goes into the game.
- If the picture comes out black, as it can with a game in exclusive fullscreen, nothing is saved and the note says to switch the game to borderless windowed.
- A save point made while its game runs keeps a picture of the game too. Save points show it, and a click opens it large. Going back to a save point never puts the picture in the game's save folder.
- The Timeline on a game's page lists your screenshots with a small picture of each; click one to see it large.
- Turn the hotkey off in Settings, Games and swaps, Ctrl+Shift+F12 saves a screenshot. Like Ctrl+Shift+F5, Lootnest holds the keys only while a game runs. Pictures stay on this PC.

## 1.69.0

- A game's page can show its details from the Steam store: a summary, the developer and publisher, the release date, its genres, the Steam review score and Metacritic's, and screenshots. Turn on Game details in Settings, Online; it's off until you do.
- The details are read only when you open that game's page, and kept on this PC for 30 days, so the next visit shows them at once. Only the game's Steam id is sent. Games in a folder or from Hydra get them too when Lootnest knows their Steam id.
- Click a screenshot to see it large. The arrow keys go to the next or previous one, and Esc closes it.
- Edit details in Manage changes the summary, developer, publisher, release date or genres. Your changes stay on this PC and always win over Steam's; Use Steam's again puts Steam's back.

## 1.68.0

- Big Picture shows your controller's own buttons: cross, circle, square and triangle with L1, R1, Options and Create on a PlayStation controller; A, B, X, Y with L, R, + and minus on a Switch Pro controller or Joy-Cons, where A on the right chooses and B goes back, as on the Switch; and Menu and View on an Xbox controller. Other controllers show which side of the four buttons to press.
- The buttons follow the controller you last pressed, so two different controllers each get theirs.
- The PS or Home button opens and leaves Big Picture like Options or Start, and a PlayStation controller's touchpad click turns the sounds on or off like Create.
- With DS4Windows, Steam Input or x360ce running, the copy of your controller they add no longer makes one press count twice.

## 1.67.0

- Back and Forward work as in a browser: Alt+Left or Backspace goes back to the page you were on, Alt+Right goes forward again, and so do the back and forward buttons on a mouse. Back puts the page where you had scrolled it, so leaving a game's page returns you to the same spot in the Library.
- The back link at the top of a game's page goes to the page you came from and names it, such as Library or the game you were looking at before. Esc does the same.
- Settings, General lists the new shortcuts.

## 1.66.0

- A game's page has a Timeline under Save points: your sessions (when they started and ended), save points, achievement unlocks and applied updates, grouped by day. It starts with the latest few, and Show more goes further back.
- Each entry says which profile it belongs to when the PC has more than one, for example "Player 2 unlocked Hag Hunter".
- Lootnest now keeps a log of every play session of 60 seconds or more, for games played as a profile and for Library games it starts. The log stays on this PC and only grows; a damaged line is skipped, never deleted.

## 1.65.0

- Safe mode: start Lootnest with --safe-mode, or hold Shift while it opens, or choose Restart in safe mode from the tray icon. It starts with its background work off: no safety net copies, no unlock notes over games, no checks of Downloads or for Lootnest updates, no Steam set-up, no save point hotkey, and no cloud uploads or backups after a game. Profiles still swap when you play. Home says it's in safe mode, with Restart normally to go back. Starting it with --safe-mode while Lootnest is already open restarts that one in safe mode. Use it if something stops Lootnest from starting.
- Lootnest's window only answers its own page. Anything else that ends up in the window can't ask Lootnest to do anything, and nothing the page sends is played back to it.

## 1.64.1

- While a game runs and Lootnest's window is hidden, an achievement unlock and a save point made with Ctrl+Shift+F5 now play their short sound over the game, as they do in the window. Turning off the sounds (Settings, Games and swaps) silences these too, and games with an anti-cheat never get them.

## 1.64.0

- Searching for a game forgives more: accents, apostrophes and punctuation don't matter, words can come in any order, and initials work, so "baldurs" and "bg3" both find Baldur's Gate 3. This holds in the Library, the sidebar's filter, Ctrl+K and wherever else you look a game up by name.
- Sorted by Recently played or Most played, the Library's covers say when each game was last played or how long, in place of the line under the name.
- In the Library, the arrow keys move from cover to cover, and Home and End go to the first and the last.
- F5 looks for games again, as Scan again does.
- Settings, General lists the keyboard shortcuts.
- The first screen says while Lootnest looks for games on this PC, then how many it found.

## 1.63.0

- A game you have from more than one store, such as Steam and Epic Games, or GOG and a copy in a folder, shows once in the Library, the sidebar, search and Big Picture. Its cover has a small mark for each store, and its time played adds up every copy.
- The game's page has Start with, to choose the copy the Library opens and starts. Lootnest remembers your choice; until you choose, it uses the copy you played last, else the Steam one.
- The page says where else you have the game, with a link to that copy's page. Each copy keeps its own saves, play time, status and profiles, exactly as before. In the Library the game shows every copy's collections and status.
- Hide from the Library on such a game hides every copy, with Undo.
- Show copies separately, in Manage, gives each copy its own entry again, with Undo. Nothing on your PC moves or changes either way.

## 1.62.0

- Big Picture keeps you on the couch: when a game you started from Big Picture closes, Lootnest comes back on the whole screen, on the game you played. If you switched to another app or opened Lootnest yourself while playing, it stays out of the way.
- A game's screen in Big Picture has Close the game while it runs, on the X button, and the hints at the bottom say so. Lootnest asks first, with Keep playing chosen, because anything the game hasn't saved may be lost. The desktop's Close the game asks the same way.
- Open in Big Picture when Lootnest starts, in Settings, General. It's off unless you turn it on, and it never applies when Lootnest starts in the tray with Windows.
- The Library has Sources, next to Scan again (also when no games were found). For each store, launcher and folder Lootnest reads, it shows how many games it found, when it last looked, and why it found none: installed with no games yet, or its library couldn't be read. Stores that aren't on this PC are listed on one line. Lootnest only reads what's on this PC; it never installs or fetches anything for a store.

## 1.61.0

- When a game has updated since you last played it, Lootnest makes a save point before it starts, named Before the update, so you can go back if the new version breaks your saves. It notices an update by Steam's build number, or by the game's .exe changing. If the point can't be made, the game starts anyway. Turn it off in Settings, Games and swaps.
- If Windows keeps your Documents folder in OneDrive, Your saves on Home says how many games keep their saves there, with Which games to see them, and those games' pages say so too. Nothing is moved or changed.

## 1.60.0

- Rate your games: a game's page has five stars and a short note under Status, for the profile shown there. Each profile keeps its own rating and note. Click the current star again to clear the rating, or use the arrow keys.
- The Library can sort by Highest rated, with unrated games last. Sorted that way, covers show their stars; in the list view, rated games always show them under the name, and so does Played lately on a profile's page.
- Correct play time a launcher got wrong: on a game's page, click a profile's hours under Profiles and type the right number. Lootnest keeps your correction apart from the time it recorded, so Reset brings the recorded time back. The corrected hours show on the game's page, in the Library, on Home and on the profile's page. Your year in games still counts only the days Lootnest saw you play.

## 1.59.0

- Lootnest opens on its own mark: the nest draws in, the red gem drops into it, and the app fades in as soon as it's ready. The window is Obsidian from the first moment, with no white flash. With reduced motion on, the mark simply shows.
- The installer has the same look as the app: the Lootnest mark, switches for the desktop shortcut and Start with Windows, and a red Install button. While it works, it ticks off each step (Copy Lootnest, Start menu and shortcuts, Add to Installed apps), and it ends with Open Lootnest.
- If installing fails, the installer shows which step stopped and why, with Try again.
- `Lootnest-Setup.exe --silent` (or `/S`) installs without a window, for scripts and package managers. It keeps your current choices on an upgrade and doesn't open Lootnest afterwards.
- Releases are ready to be code signed through SignPath Foundation and published to winget, which over time will stop Windows SmartScreen from asking about Lootnest. Both stay off until they're set up.

## 1.58.19

- On a short window, Who's here in the sidebar is one row of pictures, with the seated profile's name, so the games list keeps its room. Click a picture to sit that profile down, as before.
- A game's page and Big Picture fit windows of 1024 by 700: the art is shorter on short windows, the other ways to play take their own row in the play bar, and side panels use the whole width on narrow windows.
- The first start sits in the middle of the window, with your profile and the welcome side by side and the Lootnest mark at the top. On a narrow window they stack.

## 1.58.18

- Home, a game's page and the Library leave more room between sections than inside them, so each section reads as its own block.
- A game's Manage panel fits a 900 px tall window without scrolling. Its groups stand apart, and Danger sits a little further down.
- The page behind side panels, such as Manage, stays readable.
- Try a save has its own icon, and the lines under each action in Manage are shorter.

## 1.58.17

- Text comes in fewer sizes with clearer steps between them: page titles, section titles, then body text and secondary lines.
- Small titles, such as a game's name on a missing cover or the headings on Updates, use the same face as the rest of the text, so they read more clearly at that size.
- Update notes are set in the same light grey as the rest of the text.
- Longer notes and profile bios wrap at a comfortable line length.
- Tiny text in the sidebar and in Big Picture's button hints is a little larger.

## 1.58.16

- Cloud saves opens on any save that changed on two PCs, with when it changed on each and the two choices, Keep this PC's or Use the other PC's. The buttons wrap instead of being cut off.
- Sync now sits beside a one-line summary of where your saves stand.
- The cloud folder's path keeps its start and its end when it's long, and a button copies the whole path.
- Each switch on Cloud saves has a one-line explanation. More shows the rest.
- A profile's page shows the art of its most played game, unless you chose another banner (Edit profile, Banner, where Colour still gives your colour). With no art, the page starts with the name.
- A profile's numbers are a list beside Activity and Played lately, so nothing is cut short. Favourite games shows only once some are picked, from Pick favourites.
- The first start is a full window: your profile's picture, name and colour on the left, with a preview of your Play button and your place in the sidebar, and what Lootnest does on the right. More profiles and runs are added later in Profiles.

## 1.58.15

- Settings has one title, the name of the category you're in. The version is under About.
- The categories in Settings are a plain list, and each switch sits right after what it says, not at the far edge of the window.
- Profiles is a list of people, a row each: their picture and name, their hours and games, then as many of their recent games as the window fits.
- A profile's banner shows faintly behind its row, only when it has one.
- Runs sit under their person as short rows.
- How many profiles you have, out of 16, sits beside the Profiles title.

## 1.58.14

- The Store opens on today's deal across its full picture, with the name and price over it, and Top sellers on Steam beside it as a numbered list of ten.
- Deals on Steam and Best deals in other stores are each one row of pictures that scrolls sideways, without boxes around them.
- Search results in the Store use the same plain pictures, without boxes.

## 1.58.13

- The Achievements page opens on one line: whose achievements they are, how many are unlocked out of how many, and one bar. The ring and the four numbers beside it are gone.
- With up to four profiles, you pick whose achievements to see from a row of names. With more, it's a menu.
- Games with achievements are a list, a row each: the cover, the name, a bar and the count.
- Rarest unlocked and Latest unlocked sit in a column beside the games, as rows. Long achievement names show in full.
- Lootnest milestones are folded away under the games, with how many are done. Open them to see each one as a plain row.

## 1.58.12

- The Updates page is one list of your games, a row each: the game's icon, its name, where it is, your version against the latest and one button. Long folder paths keep their start and their end.
- The counts at the top of Updates are one row of filters: All, Newer version out, Up to date and Can't tell.
- Only the first game with a newer version out has the red button. The rest are plain.
- What needs a look, Check again and when Lootnest last checked sit in a narrow column beside the list. On a smaller window they come first, above it.
- Updates found in your Downloads are rows like the rest.

## 1.58.11

- Pages with nothing in them yet start on the same left edge as every other page, without a box in the middle. The empty Library shows dashed covers where your games will go, and one line on where Lootnest looked.
- Home before anything is played lists three first steps: the games Lootnest found (or Scan again), adding a game from a folder, and a profile for everyone who plays, or a new run when you play alone. Who's playing sits beside them.
- The Achievements page with nothing found yet looks like the other empty pages.

## 1.58.10

- Big Picture is easier to read from the sofa: larger tabs that start beside the name, and room at every edge of the screen.
- The game in focus in Big Picture has a clear light outline that shows on dark and bright pictures alike, without the red glow.
- The prompts at the bottom of Big Picture no longer cut into the last row. Rows fade out above them, and "Play as…" now reads "Play as someone else".
- Collections with five games or more keep their own row in Big Picture, up to three. The smaller ones share one Collections row. Choose one to see its games in the Library, and press B to go back to it on Home.

## 1.58.9

- The Library's title, its game count and the search sit on one line.
- A collection gets its own shelf in the Library only when it has four games or more, up to three shelves. Their covers are the same size as the rest of the Library, and the last one runs off the edge when there are more to scroll to. Smaller collections are still in the collections menu.
- The Library's filters fit on one row on a wide window. With more than three profiles, whose games you see is a menu instead of a row of names.
- The cover size buttons show three filled covers, small to large, and a list.
- The Library fits one more column of covers on a 1440 pixel wide window.

## 1.58.8

- A game's achievements sit on the page like the rest, without a box around them. The profiles beside them stay in view as you scroll, when they fit.
- A game's picture stays at the top of its page, and the rest of the page is the same dark colour whatever the art, also as you scroll. On Home, the blurred art behind the page fades to dark sooner.
- A game's updates and news are a short list of up to six posts, two to a row, as on Home. Each one still opens in full with a click.

## 1.58.7

- A game opened from the sidebar, search or Achievements marks Library in the sidebar, and its Back button says Library.
- The line under a game's name says how many profiles it has instead of listing every name.
- A game's play bar is one row: Play, whose files are loaded, Someone else to pick another profile, and New run.
- Each profile's hours in a game sit beside its name under Profiles, with the Steam account's hours and a link to the copies made before swaps.

## 1.58.6

- Home's play bar is simpler for a game without profiles: Play, when you last played it and for how long, and Turn on profiles. "Profiles off" shows once, under the game's name, and the name opens the game's page.
- Continue playing is one row of wide pictures that fits the page, with the game's news under it. Who's playing, Tonight and Your saves sit in the column beside them.
- Click a person under Who's playing to sit them at the PC. The one sitting there is marked Seated, as in the sidebar.
- Your saves shows how many games Lootnest looks after in three figures, and a line only for what needs a look, with one link each. "Choose where games keep saves" now lists every such game, not only the first eight.
- News on Home is four short posts, two to a row, without the large one at the top.

## 1.58.5

- A game with no picture no longer opens on a dark empty band. Its page and Home show a soft wash of the game's own icon, or its first letter set large.
- Covers without a picture show the game's name, and its icon when Lootnest can read one, in the Library, on Home and in Big Picture. Big Picture no longer shows an empty grey box.
- When your last game has no picture and the one before it has one, Recent games in the Library shows that one first.
- A Store picture that doesn't load shows the game's name instead of a broken image.

## 1.58.4

- Pages come in with one short movement instead of every card and row arriving one after another.
- Achievement rings and bars fill, and numbers count up, only the first time you open a page, not on every visit.
- The rarest achievements shine once when you unlock them, instead of shining over and over on every page.
- Rows and cards stay still under the pointer: a game's picture in the Library list and on Updates no longer grows, a game's card on the Achievements page and an unlocked achievement's icon no longer lift, and the Updates figures no longer shrink when clicked. Covers in the Library still lift.

## 1.58.3

- Racing Red is kept for a few things on each page: the main button, the game's progress and the page you're on in the sidebar. It no longer marks a cover or the scrollbar you point at, and page titles have no red line under them.
- The Update tag on patch notes and the discount on store prices are plain grey tags now, and a discount reads as "-50%".
- In Settings, the category you're in is a plain highlight. The sidebar's current page keeps its red bar and icon on a grey fill instead of a pink one.
- On the Updates page, Apply the update is the only red button; a newer version keeps a small red dot without the pulse, and the card has no red edge. Review and apply, Carry everything over and Undo the update are plain buttons.
- On the Achievements page, the summary keeps its red ring and drops the long bar under it, which showed the same figure. Each game's ring, here and in Big Picture, and Lootnest's milestones are grey. A game at 100% keeps its gold ring.

## 1.58.2

- Panels, cards and pop-up dialogs are solid now instead of see-through, so text on them is easier to read. The Library's filters bar stays put at the top of the page without the games showing through it, and lines up with the grid.
- Fewer glows and stripes. Achievement cards, the rarest unlocked and the Updates summary are plain panels; a game at 100% keeps its full gold ring.
- An achievement unlock in the window shows the profile's colour as a small dot instead of a coloured edge.
- Warnings, such as Steam Cloud replacing a profile's files or a game closing right after an update, show a warning sign instead of a coloured stripe down the side.

## 1.58.1

- Every page now starts at the same distance from the sidebar. The Store, Updates and Achievements pages, and Home before you've played anything, sat a little further to the right than the Library, Home and Cloud saves.

## 1.58.0

- **Updates you already downloaded, found for you.** For games no launcher keeps up to date, Lootnest looks at the names in your Downloads folder (and the folders directly in it) and spots an update for one of your games: a folder, a .zip, .7z or .rar (the first part of a set), or an installer. It tells you once with a notification, after that game closes if it's running.
- The Updates page has a Found in your Downloads list, with the version each one moves you to. Review and apply opens the usual update panel with the file already chosen, so the saves are copied first and Undo works as before. Ignore hides one until the file changes.
- A game's page says when an update for it is in your Downloads, with the same Review and apply.
- Once an update from Downloads is applied, or for a file with the version you already have, Delete the downloaded file moves it (every part of a .rar set) to the Recycle Bin.
- Lootnest reads only names, on this PC, and looks nowhere else. Turn it off in Settings, Games and swaps.
- Versions in a folder's name, such as "Hollow Tale v1.3", are read correctly when you choose a folder as an update.

## 1.57.0

- **Real sounds in Big Picture.** Moving, choosing, switching tabs and going back play short recorded sounds instead of the old beeps. They also play when your PC is set to reduce motion; the sound button at the bottom of Big Picture still turns them off.
- **A sound for unlocks, save points and swaps.** Lootnest's window plays a short sound when an achievement unlocks (with an extra chime for ultra rare ones), when a save point is made and when a profile's files are loaded. Never for games with an anti-cheat. Turn it off in Settings, Games and swaps.
- The sounds are Kenney's Interface Sounds, free to use (CC0), and come inside Lootnest: nothing is downloaded.

## 1.56.0

- **Games a scan finds show up at once.** Home, the sidebar and the Library's count update as soon as a scan ends, on any page. Scan again says how many new games it found, or that there were none.
- **Hide can be undone.** Hiding a game from the Library shows a note with Undo. The note stays while the pointer or the keyboard is on it.
- Settings, Games and swaps lists the games you hid, each with Show again.
- Right-click works on every game in the sidebar, in the Library's list, in Recent games and on Home, not only on covers. The menu also has Create desktop shortcut.

## 1.55.4

- **On your own, you're always the one playing.** With runs of your own and nobody else, Lootnest seats you from the start. Clicking yourself or a run in the sidebar makes Play start as that one, and the seat is never left empty. Big Picture's Profiles tab uses the same words.
- In Try a save, choosing someone else in Start from now updates the sentence above it and the suggested name of the run.
- If starting a new run fails, the name you typed stays in the box next to the error. Cancel can't be clicked while the run is being made. If the dialog is closed then anyway, the run stays in Profiles and the game doesn't start.
- The roulette in What do we play tonight shows a different cover on every step. Clicking Another again while it spins doesn't start it over.
- Year in games says "1 day in a row" instead of "1 days", and Save the picture waits until the picture is finished. Its button can't be clicked again while it saves.
- The Tab key stays inside an open dialog, panel or Big Picture, and closing a dialog puts the keyboard back on the button that opened it.

## 1.55.3

- **Big Picture opens reliably.** Pressing F11 or Start twice in quick succession no longer leaves Big Picture on with an empty screen that takes every key.
- Back in Big Picture returns to the game you opened, instead of the first one in the list.
- Dialogs that open while Big Picture is on show above it, and the keyboard and a controller reach their buttons.
- With no games yet, Big Picture's Home and Library say so and offer a button to leave.
- The background in Big Picture no longer blinks to black when Lootnest updates something in the background.
- The View button on a controller turns Big Picture's sounds on and off.

## 1.55.2

- **Starting a run from a save point works again.** The name Lootnest gives the new run, such as "Ana from Before the boss", now fits the 24 characters a profile's name can have, and gets a number at the end when another profile has it. Before, a long or repeated name made the run fail to start.
- **Try a save works for people with longer names.** The run's name is now, for example, "Alexandra trying", shortened to fit when needed and numbered when it's taken, and the name box stops at 24 characters.
- A folder, .zip, .7z or .rar with one save file in it now counts as that file. It can go where the game keeps a single save file, and in a save folder it joins your files instead of taking the place of the whole folder.
- When a save brought to Try a save holds one folder, and the game's save folder holds only folders (save slots), it's kept as a slot of its own.
- If starting a run from a save point fails, its half-made files are removed.
- Try a save doesn't open an archive that holds more than 2 GB: that's too big to be a save.

## 1.55.1

- **Putting saves back is safer.** When you put back a copy from **Copies on this PC** or from the cloud folder, Lootnest now first copies every save location that copy will write to, including ones the game doesn't use on this PC yet. Before, only the locations the game knew of here were copied first.
- After putting back a copy from this PC, Lootnest keeps all the extra copies it held on to when a game's saves went missing from its folder. Before, the next check could clear out older copies you might still need.
- When a game's saves go missing from its folder, the notice now gives the date of the copy Lootnest has, or no date at all, instead of 1 January when it didn't know one.
- If putting back an encrypted copy fails, for example with the wrong password, the unpacked files are removed right away. Ones left by a crash are removed when Lootnest next starts.

## 1.55.0

- **Your year in games.** A profile's page has **Year in games**: a picture of that profile's year, ready to share.
  - It shows the hours played, the days you played, how many games, and your longest run of days in a row.
  - Then your most played game, with its cover and art, the four after it, and each month.
  - **Save the picture** puts it in Pictures\Lootnest. It's made on your PC from what Lootnest counted, and nothing is sent anywhere.
  - Choose another year when there's more than one.

## 1.54.0

- **Tonight, on Home**: one game to play, picked for whoever's here from their Up next, what they're playing and what they never started. Finished, 100% and dropped games are left out. **Another** spins for a different one; the pick holds for the day.

## 1.53.0

- **Try a save safely.** Got a save from a friend, or one from a mod site? A game's **Manage**, **Try a save** puts it in a new run of yours: your settings, with the save you brought. Your own saves stay exactly as they were, and playing as you again is one click. Keep the run, or delete it in Profiles.
  - Bring a folder, a single save file (it joins your other saves in that folder), or a .zip, .7z or .rar.
  - Choose whose files the run starts from, and, for a game with more than one, where the save goes.

## 1.52.0

- **Copies of every game's saves, on this PC.** For games outside Steam (in a folder, from Epic, GOG, Hydra or added by hand), Lootnest now copies all the saves it knows of whenever they change and the game is closed: the ones in Documents or AppData too, not only those inside the game's folder. The last five are kept, and nothing is sent anywhere.
  - Put one back from the game's page, under **Saves**, **Copies on this PC**. What's there now is copied first.
  - Home's **Your saves** says how many games Lootnest keeps copies for.
  - Locations bigger than 256 MB outside the game's folder are left out, since a folder named like the game can hold caches or mods.

## 1.51.0

- **Lootnest starts with one profile: yours.** It's named after your Windows account, and there's no question about who uses the PC. Rename it, or add someone, in Profiles. Sharing the PC? **Add someone else** is on the first screen too.
- **Runs, for everyone.** A game's page has **New run**: another playthrough of the game with its own saves and settings, such as "Cristian hardcore" or a new game+. Start it from nothing or from a copy of your saves; yours stay as they are. Switch between your runs from the game's page.
- **When it's just you**, Who's here is gone from the sidebar and Play needs no choice. It comes back when you add someone.
- A game without profiles says **Keep runs** instead of asking who plays it.

## 1.50.0

- **Put back the files from before any swap.** A copy is made before every swap; now you can use them. **Manage, Copies before swaps** (or **See the copies** under the Play bar) lists them, newest first, with whose files each holds.
  - **Put back** gives a copy's files back to that profile: into the game's folders if their files are loaded, else into their profile for the next time they play.
  - What's there now is copied first, so putting a copy back can be undone too.
- **When Steam Cloud replaces a profile's files**, the game's page now says so until you've read it: when it happened, that the profile stayed as it was, and where that session's files are kept. Before, it was only a passing message.
- **Games with an anti-cheat** (Easy Anti-Cheat, BattlEye) say so on their page, with what Lootnest does there: it never touches the game's own files, swaps only its settings and saves, and shows no notes over it.

## 1.49.1

- **Keep it offline works.** Windows Firewall refused the rules for a game in some folders, and **Let it go online again** said the firewall didn't take the change when the rules were already gone. Both are fixed.
- **Lootnest is now tested on Windows itself** before every release:
  - the swap while a game still holds its save open, saves marked read-only, and save folders with very long paths;
  - the note over a game, the Ctrl+Shift+F5 key, and running as administrator;
  - Windows Firewall rules.
- A checklist for trying Lootnest on your own PC is in `docs/TESTING.md`.

## 1.49.0

- **Big Picture**: Lootnest as a console's screen, on the whole screen, for playing from the sofa with a controller.
  - Open it with the controller button at the top of the sidebar, with F11, from the tray icon, or by pressing **Start** on a controller.
  - **Home** has rows to move through: Continue playing on wide art, your collections, and your games. The background takes on the art of the game in focus.
  - Choose a game for its own screen, with **Play** as whoever's sitting down and **Play as someone else**.
  - **Library** has every game, **Achievements** a ring for each game, and **Profiles** lets whoever's at the PC sit down.
  - Controls: the stick or the D-pad to move (hold to keep moving), **A** to choose, **B** to go back, **Y** to play as someone else, **LB** and **RB** to switch tabs, **Start** to leave. On a keyboard: the arrows, Enter, Escape, Q and E.
  - Soft sounds as you move and choose, made by Lootnest itself; turn them off at the bottom of the screen.
- Connecting a controller says that Start opens Big Picture.

## 1.48.0

- **Achievements, the way you know them from consoles.**
  - Each one wears its tier, from how many players have it: **Ultra rare** in gold (under 2%), **Rare** in blue, **Uncommon** in green, **Common** in silver. You see the tier and a bar of how rare it is, and ultra rare ones catch the light.
  - Locked achievements are grey, with a lock. Hidden ones stay covered until you click them.
  - The Achievements page opens on a ring of how much you've unlocked, with the numbers counting up. A new **Rarest unlocked** row shows the four your profile should be proudest of.
  - Each game has a ring of how much of it is done; gold at 100%.
- **Unlocks in the window.** When a game unlocks an achievement while Lootnest is open, a note slides in at the top right of Lootnest's window too, with its tier and how rare it is.
- **The note over the game, redone.** It now slides in from the right, with a trophy in the tier's colour, the achievement's name, and how rare it is in that colour.
- **Show one** shows both: the note in the window and the one over the screen.

## 1.47.0

- **The Updates page, redone.**
  - At the top, how many games Lootnest keeps track of, how many have a newer version out, how many are up to date and how many it can't tell. Click any of them to show only those games.
  - **Needs a look** gathers what's waiting for you: a new copy of a game to carry over, or an update after which the game closed right away, with Undo.
  - Each game is a card with its art, where it's installed, and its state: newer version out, up to date, or can't tell. Your copy's version sits beside the latest, the latest patch notes are one click away, and there's one clear button.
  - **More** on each card has the game's update history, Undo the last update, and Copy its saves first.
  - **Update history** lists every update Lootnest applied to a game, newest first, with what each one changed.
  - **Check again** looks for newer versions right away.
- **Empty pages look the part.** An empty Library now shows a proper starting point, with what Lootnest looks for and the two ways to fill it. The same goes for Updates when there's nothing to keep up to date.

## 1.46.0

- **Your games in the sidebar**, as in Steam's library.
  - Every game is in a list under the sections: what's being played now, the last five played, each of your collections, then all of them. Each has its cover, and a dot in the colour of whoever's files are loaded.
  - **Filter games** narrows the list as you type; the arrow keys move from game to game.
  - Sort by name, last played or time played. Fold any group.
- **Fold the sidebar** to a rail of icons with the button at the top, or Ctrl+B. Drag its edge to make it wider or narrower; double-click the edge to reset it. Lootnest remembers both.
- **The Library as a list**: next to the cover sizes, a list with a row per game, showing when it was last played, how long, and who has a profile, with Play on each row. The Library's filters stay at the top while you scroll.
- **Motion**: pages slide in when you move between them, covers and blocks come in one after another, and covers lift under the pointer. With Windows set to show fewer animations, they don't move.
- **Show one**, the button that shows what an unlock looks like over a game, now says what it did. If the note can't be shown over the game, Lootnest writes why in its recent activity and shows it as a Windows notification instead.

## 1.45.0

Lootnest is now in **beta**: everything it was built to do is in, and the work from here is making it right on as many PCs as possible.

- **Your saves, on Home.** A short list of how Lootnest looks after the saves of everything in your Library:
  - games with profiles, with a copy before every swap;
  - games that keep their saves in their own folder, which the safety net copies;
  - games with save points;
  - a game whose saves are gone from its folder, with **Put a copy back**;
  - games from outside the stores whose saves Lootnest can't find yet, each a link to its page;
  - whether cloud saves are on.
- **Report a problem**, in **Settings, About**, copies Lootnest's version and its recent activity for you to paste, and opens a new issue on GitHub in your browser. Lootnest sends nothing itself.
- **Beta** shows next to Lootnest's name, and in Settings with the version.
- Save points of games without profiles now also take the saves a game keeps inside its own folder, as the safety net does.

## 1.44.0

- **Save points.** Each game's page has **Save points**: a copy of its saves as they are now, with a name such as "Before the boss", to come back to.
  - **Ctrl+Shift+F5** makes one while you play, with a note over the game when it's done. Lootnest holds those keys only while a game runs, and **Settings, Games and swaps** turns them off.
  - Each point says when it was made, whose saves they are, how long had been played and how many achievements were unlocked by then.
  - **Go back to it** puts those saves back. The saves as they are now are kept as a point first, so going back never loses anything. Lootnest waits for the game to be closed.
  - **New run from it**, for a game with profiles, starts a new run of that person from that moment: a profile of its own, such as a hardcore try from the last boss. Everyone else's saves stay as they are.
  - Rename or delete points from **Show all**.
  - A copy made while the game runs is checked against the saves afterwards, and made again if the game was writing to them.
- For games without profiles, save points use the save locations from the game's **Cloud save** section.

## 1.43.0

- **Keep a game offline.** **Manage, Keep it offline** has Windows Firewall stop a game from connecting to the internet and to other PCs on your network. It's for games Lootnest starts itself: games in a folder, from Hydra, or added by hand.
  - Lootnest finds the game's programs in its folder: the game itself, its launcher and its helpers, without installers and uninstallers. It makes one rule for each, up to 30.
  - Windows asks first, as administrator. The rules are in the **Lootnest** group, so you can see them in Windows' own firewall settings too.
  - The game's page says **Kept offline**. **Let it go online again** takes the rules away.
- In the Manage panel, the actions to do with going online are in a group of their own.

## 1.42.0

- **Why no achievements? An achievement check.** A game from outside the stores with no achievements on its page now has **Check why**. Games that have achievements get **Check**. It goes through each step and says which one is missing:
  - which Steam game it is, and where Lootnest found its id;
  - the Steam-compatible tool next to the game, and whether Lootnest reads its files;
  - the achievement file that tool keeps: where it is, when it was written, and how many it has unlocked, or that it isn't there yet;
  - where the names and pictures come from, or that a Steam Web API key would add them;
  - whether each profile has its own;
  - whether toasts show over it.
  It only looks. Nothing changes unless you press a button.
- **Your profile's name in the game.** For a game with a Goldberg-style tool (a steam_settings folder), the check shows the name the game uses, which is also what friends see on LAN. **Use Cristian's name** sets it to the seated profile's name. Its settings files are copied to backups first.

## 1.41.0

- **Achievements as they unlock.** While you play a game whose achievements a Steam-compatible tool keeps on this PC (a game in a folder, from Hydra, or added by hand), a small note shows over the game the moment one unlocks: its name, how rare it is, and the colour of the profile playing.
  - It's a window of Lootnest's own, at the bottom right of the screen the game is on. It never takes the focus or a click, and nothing goes into the game.
  - It shows over windowed and borderless games, and over most fullscreen ones on Windows 10 and 11. A game in exclusive fullscreen draws over it: switch that game to borderless.
  - Never for a game that ships with an anti-cheat (Easy Anti-Cheat, BattlEye).
  - **Settings, Games and swaps, While you play** turns it off, and **Show one** shows how it looks.
- **How rare achievements are**, if you turn it on in **Settings, Online**: each achievement shows the share of Steam's players who have it, on the game's page and as it unlocks: ultra rare, rare, uncommon or common. Only the game's Steam id is sent, and no key is needed.
- Who's at the PC (**Who's here**) is now whose colour an unlock shows in, for games without profiles.

## 1.40.0

- **Updates that come as an installer.** **Apply an update** now also runs an update's installer (an .exe you have). Lootnest:
  - copies the game's saves first and, if there's room on the drive, the whole game, so the update can be undone;
  - runs the installer and waits for it to finish. Point it at the game's folder;
  - records which files it added, changed or removed, and keeps only the old versions of those once it's done.
  - Without the copy of the game, the saves are still kept, but that update can't be undone.
- **Apply another update** right after one, for games that need several in a row.
- **A check after the first start.** The first time a game starts after an update, Lootnest watches it. If it closes within a few seconds, Lootnest says so and points to **Undo**, since that usually means the update doesn't fit the copy.

## 1.39.0

- **A new copy of the same game.** When a game in a folder is reinstalled as a whole new version, in a new folder or beside the old one, Lootnest notices it's the same game, by its name or Steam id, and asks: **Is this a new copy of Phantom Blade Zero?** It asks on the Updates page and on the new copy's page.
  - **Carry everything over** moves:
    - the saves the old copy kept inside its folder, into the same places in the new one. Whatever the new copy had there is kept in backups first. If the old folder is already gone, the newest copy the safety net kept goes in instead;
    - for a game with profiles, the game now starts from the new copy, and the files of whoever owns it go in;
    - its playtime, when it was played, its status, collections and settings.
  - Then **Delete the old folder**, if it's still there, copies its saves to backups first.
  - **Not the same game** stops asking.
- **Reinstalling it? Copy its saves first**, on each game on the Updates page, copies all of a game's saves to backups in one click before you reinstall it.
- Many games keep their saves inside their own folder, Phantom Blade Zero among them, so deleting the folder deletes the saves. Lootnest now covers that from start to end.

## 1.38.0

- **Updates in .7z and .rar.** **Apply an update** now takes a .7z or .rar as well as a folder or a .zip, so there's nothing to extract first. For an update in parts (.part1.rar, .part2.rar, ...), choose the first part. Lootnest opens it next to the game's folder, shows what it changes, and removes what it opened once the update is in.
- **Updates in the right order.** Lootnest reads the versions in an update's name, such as "v1.0.2 to v1.0.3" or "Build 16251443", and your copy's version from the last update it applied or from the game folder's name. Before anything changes, it says:
  - **The next update for your copy**, when it fits;
  - that the update is for another version than yours, when one would be skipped, since that usually stops a game from starting;
  - that your copy already has it, or has something newer.
- **Each game's update history** on the Updates page, such as "1.1 → 1.2", with its version. **Undo** takes updates off one at a time, newest first.

## 1.37.0

- **Updates**, a new page in the sidebar, for games no store keeps up to date: games in a folder, added by hand, or from Hydra.
  - It lists the games with a newer version out, from their patch notes on Steam (with **Show game updates and news** on), and the sidebar shows how many.
  - **Apply an update** takes an update you have, as a folder or a .zip. Lootnest doesn't download updates.
  - Before anything changes, it shows what the update does: how many files it replaces and adds, and where they go. An update often comes inside a folder of its own, and Lootnest puts what's in it into the game's folder. Notes such as README.txt are shown, not copied.
  - It copies the game's saves and every file it replaces first, checks each new file as it goes in, and puts everything back if something fails.
  - **Undo** takes the update back out: the files it added go, and the ones it replaced come back.
  - A game's page offers **Apply an update** too, under "A newer version is out".
  - .rar and .7z archives need to be extracted first. For an installer (.exe), run it yourself.

## 1.36.1

- A game's news no longer shows bits of code such as `[p align="justify"]` in the short text under its title.

## 1.36.0

- **Will it run here? Now with an answer.** A game's page in the Store says how it should run on this PC:
  - **Runs great here**, **Runs well here**, **Runs, on low settings**, **May struggle** or **Probably won't run well**;
  - which part holds it back, such as "The graphics card holds it back";
  - a bar for the graphics card and the processor, with lines for the minimum and recommended requirements, so you see how far above or below them this PC is.
- Lootnest knows most graphics cards and processors of the last fifteen years, desktop and laptop, NVIDIA, AMD and Intel, including graphics built into the processor. It compares them using typical benchmark results, so the answer is an estimate. When it doesn't know a part, it says so and shows the names side by side.
- Memory and free space still count: too little of either lowers the answer.

## 1.35.0

- **Search from every page.** The **Search** box at the top of the sidebar (Ctrl+K) finds your games as you type and, with the Store on, any game in the store too. Pick one with the arrows and Enter: your games open their page, the others open their prices and requirements. Press Enter to see everything in the Store.
- **Find games is now the Store**, with something to look at before you search:
  - today's deal on Steam;
  - the deals and top sellers on Steam, in your currency;
  - the best deals in other official stores, on games with good reviews (from CheapShark, in US dollars), with each game's Metacritic score.
- Games already on this PC are marked everywhere in the Store.

## 1.34.0

- **Find games**, a new page in the sidebar. Look up any game, installed or not, and open it to see:
  - **its prices**: on Steam in your currency, and in other official stores such as GOG, Humble and Fanatical (from CheapShark, which lists authorized stores only, in US dollars), with the discount and the lowest price it has had;
  - **will it run here?**: its minimum and recommended requirements beside this PC's processor, graphics card, memory and free space. Lootnest says whether the memory and the space are enough; for the processor and graphics card, you see the names side by side;
  - a link to its **PCGamingWiki** page, for known problems and fixes.
- **Open** takes you to that store's page in your browser. Games already on this PC are marked, and **Open its page** takes you to them in the Library.
- It's off until you turn it on, on the page itself or in **Settings, Online**. Only what you type, or the game's Steam id, is sent. Your hardware is read on this PC and never sent.

## 1.33.0

- **Games installed with Hydra are in the Library.** Lootnest reads Hydra's own list of the games it installed on this PC, like it does for itch.io or GOG, and shows them with Hydra as their store. Pick **Hydra** in the store filter to see only those.
  - Hydra can stay open: Lootnest reads a copy of its list and never changes it.
  - They get everything a game in a folder gets: profiles, cloud saves, the safety net for saves kept in the game's folder, and achievements.
  - Hydra knows each game's Steam id, so Lootnest finds its save locations and achievements more often.
  - Only games already installed are listed. Lootnest doesn't download anything.

## 1.32.0

- **A shelf for each collection in the Library**, as in Steam. Under **Recent games**, each of your collections, such as "Co-op" or "Weekend", has a row of its games, the ones played last first. Scroll a row sideways to see more, or press **See all** to show only that collection.
  - The six largest collections get a shelf. The others are in the **All collections** menu, as before.
  - Then **All games** shows the whole Library with its filters.
  - Searching or filtering the Library shows only the games you asked for.

## 1.31.0

- **Recent games, at the top of the Library**, as in Steam. The last five games you played are on their wide artwork, each with who played it last, when, and how long it's been played in all. Point at one to get a red **Play** button, or click it to open its page.
  - It shows when the Library opens. Filter the Library, or search it, and only the games you asked for are left.
  - The filters now sit under it, right above the games they filter.
- The **Play** button on a cover in the Library turns red when you point at it.

## 1.30.0

- **Settings, one part at a time.** Settings now has a list on the left, as in Steam: **General**, **Games and swaps**, **Online**, **Updates**, **Cloud saves**, **Data and activity** and **About**. The one you pick fills the right side, and Lootnest opens it again next time. A red dot on **Updates** says a new version is ready.
- **Panels at the side scroll again.** A long list, such as a game's achievements after **Show all**, could run off the bottom of the window. It now scrolls inside the panel, and the bottom row of buttons stays in view.
- **More Racing Red.**
  - The page you're on, in the sidebar and in Settings, has a red bar beside it.
  - Every page title has a short red stripe under it.
  - A cover you point at gets a red edge.
  - News marked **Update** has a red tag.
  - A game at 100% on the Achievements page has a red edge.
  - The scrollbar turns red when you point at it.

## 1.29.0

- **A safety net for games that keep their saves in their own folder.** Many games outside the stores do, such as Ren'Py and RPG Maker games, so reinstalling one, or updating it by replacing its folder, used to take the saves with it. Lootnest now keeps a copy of those saves on this PC whenever they change and the game is closed, the last 5 of them.
  - They're on the game's page, under **Copies kept by Lootnest**. **Restore** puts one back; the saves there before are kept in Lootnest's backups first.
  - If a game's saves are gone from its folder, Lootnest tells you once and keeps more copies from then on, so the ones from before stay.
  - Lootnest finds them in the save locations you chose, the ones PCGamingWiki lists, and folders such as `game\saves`, `www\save` and `Saved\SaveGames` inside the game's folder.
  - It's always on. Nothing is sent anywhere, and saves over 1 GB aren't copied.
- **A profile is never emptied by a reinstall.** If a game's files are gone from the PC when Lootnest saves a session (the game was reinstalled, or its saves deleted), the profile's last copy is kept in the game's backups first, as that profile's, and you get a notification.

## 1.28.0

- **Racing Red buttons.** The main button on each page, such as **Save**, **Sync now** or **Play** for a game without profiles, is now Racing Red with bold dark text. **Play as** someone keeps that profile's colour.
- **A game's page puts what matters first.**
  - **Manage**, at the top right of the game's art, opens a panel at the side with everything else: load someone's files, edit the game, its folders and backups, check its files, move it, the desktop shortcut and turning profiles off. These used to sit at the bottom of the page.
  - The game's achievements come right under Play, with the latest you unlocked side by side. **Show all** opens the whole list in a panel, where you can switch between profiles.
  - The art at the top takes less room, so more of the page is in view.
- **Achievements page.** A summary with how much of everything you've unlocked, then each game as a card with its cover and progress, beside the latest you unlocked.
- **Cloud saves.** Backups of everything sit under your games, and the cloud folder's settings beside them, so the page no longer leaves half of it empty.
- **Profiles.** The cards use the whole width and show more of each profile's games. **New profile** and **Names and colours** open a panel at the side; changes there are saved together, and anything you haven't saved stays until you save or discard it.
- The selected choice in a row of buttons, such as a game's status, is marked with a red line.

## 1.27.0

- **The right save locations for new games, from PCGamingWiki.** With **Find save locations online** on, Lootnest now uses PCGamingWiki's list (from the Ludusavi project) to fill in where a game keeps its saves and settings when you add it or the Library finds it, for profiles as well as cloud saves. Before, only cloud saves used it, and profiles looked for folders named like the game.
  - The list's locations come first, marked **Listed on PCGamingWiki**, then Steam's folders for the game, then folders named like it.
  - Saves kept inside the game's own folder are found too, such as Ren'Py's `game\saves`. The game's folder itself is never swapped.
  - Several save files in one folder become that folder, so a profile swaps one location instead of each file.
- **Find save locations online is now in Settings, Online**, too, so you can turn it on without setting up cloud saves. When it's turned on, the Library looks for games again with the new list.
- Games you already set up keep the locations they have.

## 1.26.0

- **Swaps that can't be cut in half.** Loading a profile's files takes a few steps. If Lootnest closed or the PC turned off in the middle, the files on the PC could be a mix of two profiles, and the next swap would save that mix over someone's profile. Lootnest now writes down whose files are going in before it changes anything. When it starts again, it finishes that swap first, and says so. Nothing saves the files in place until it has.
- **Every copy is checked.** When Lootnest copies a game's files, into a profile, a backup or back onto the PC, it reads the copy back and compares it with the original. A copy that doesn't match replaces nothing, and the swap stops with an error instead.

## 1.25.0

- **Status, for each profile.** On a game's page, set where it is for you: **Playing**, **Up next**, **Finished**, **100%** or **Dropped**. Each profile and each run has its own, and the buttons show everyone's at a glance. Press it again to clear it.
- **Collections.** Put a game in your own collections, such as "Co-op", "For the kids" or "Weekend": type a name on its page, or pick one you already have. They're shared by everyone on the PC.
- **The Library filters by both:**
  - **All collections** shows the games in one collection;
  - **Any status** shows the games at that status, for the profile picked above the grid, or for the one at the PC.
- Statuses set on the old Shelf (before 1.16.4) come back, since they were never deleted.

## 1.24.0

- **Profiles grouped by person, as on a console.** A profile can be **a run for** someone: "Cristian hardcore" and "Cristian 100%" are Cristian's runs. Each has its own saves, settings and achievements, as any profile does.
  - A run has its person's colour and picture, with a thin ring around it so you can tell them apart.
  - Runs are listed under their person in the sidebar, in **Who's playing?** (as "Cristian's run, hardcore") and on the **Profiles** page, where a person's card has their runs under it.
  - Make one from **New profile** in **Who's playing?** by choosing **A run for Cristian**, or on **Profiles** with the new **Whose profile** menu on each row.
- Lootnest now keeps up to 16 profiles, so there's room for everyone's runs.

## 1.23.3

- **Each profile's achievements go to the cloud with its saves.** With **Sync saves between PCs** on, a profile's own achievements (1.20) now go up after a session with its saves, and come down on your other PC before the game starts. That works even on a PC that doesn't have them yet.
- The first sync after this update uploads each profile's saves again, this time with their achievements.

## 1.23.2

- **Achievements show for more games in a folder.** Lootnest finds a game's Steam id in more places:
  - deeper in its folder, where Unreal games keep it (`<Game>\\Binaries\\Win64\\steam_appid.txt`);
  - from the id Lootnest already looked up by name for the game's cover or news. Nothing extra goes online for this.
- **Show recent activity** now names the game and says why when a game shows no achievements, such as "no Steam app id next to the game".

## 1.23.1

- **Names and pictures for every achievement, with your own Steam Web API key** (optional, in Settings, Online). Without it, Lootnest can show only an id for a game in a folder without a `steam_settings` file, such as "Kill ten". With it, Steam gives the real names, descriptions and pictures.
  - Steam games show their whole list too, not only the part Steam's library keeps on the PC.
  - Each game's list is asked for once when you open its page, then kept on this PC for a week.
  - Only the game's Steam id and your key are sent, to Steam. The key is encrypted on this PC like the SteamGridDB one, and kept out of the log.

## 1.23.0

- **Lootnest milestones**, for any game, even one with no achievements of its own. They're on the Achievements page, for each profile:
  - first session, 10 and 100 hours in all;
  - 7 and 30 days in a row;
  - 5 and 25 different games;
  - a 4-hour session;
  - 50 hours in your most played game;
  - 100 achievements unlocked, and a game at 100%.
- Each one not reached yet shows how far along it is, such as "44 of 50 h".
- They're worked out from what Lootnest already counts for each profile, so they include play before this version.

## 1.22.0

- **Achievements in the sidebar**: one page with every game's achievements on this PC, for one profile at a time.
  - **Latest unlocked**, across every game, with the game and when.
  - **Games**, ordered by how close each is to 100%, with a bar and "21 of 54". Click one to open its page.
  - The totals: achievements unlocked, games at 100% and games with achievements.
  - Choose whose with the profile buttons. Games whose achievements go with the profile show that profile's own. Steam's belong to the Steam account, and one set kept on the PC is marked **Shared**.
- Everything is read from this PC, as before. Nothing is sent anywhere.

## 1.21.0

- **New profile, right from "Who's playing?"** The last slot makes a profile on the spot. It can be someone new, or another run for yourself, such as "Cristian hardcore". Name it, press Enter, and it's chosen.
- **Start a profile from anyone's saves.** A profile that hasn't played a game yet can start:
  - fresh;
  - from a copy of the files loaded now;
  - from a copy of any other profile's files for that game, such as Cristian's saves while Mihai's are loaded.
  The profile it was copied from is never changed.
- Pressing 1 to 9 in "Who's playing?" now plays the swap animation too.

## 1.20.1

- **Players are now Profiles**, as on a console. Each profile has its own settings, saves and achievements in every game:
  - make one for everyone who plays;
  - or make a few for yourself, one per run, such as "Cristian 100%" and "Cristian hardcore".
- The sidebar, the **Profiles** page, the game page's **Profiles** panel, first run, the backup and import screens, and Lootnest's messages all say "profile".
- "Has a profile" on a game is now **Has saves here**. Nothing else changes: your profiles, games and saves are the same.

## 1.20.0

- **Each profile has its own achievements**, in games whose achievements a Steam-compatible tool keeps on the PC:
  - the achievements folder goes with the profile when you swap, like the saves, so Mihai's unlocks stay Mihai's;
  - the game page shows whose achievements they are, with a button per profile and their count, for example "Cristian 7, Mihai 2".
  - It's on by default. **Share one set** on the game page keeps one set for everyone, as before. Each profile's own stay in their profile, so you can switch back.
- From the next swap, whoever's files are loaded keeps the achievements on the PC now. A copy is made before the swap, as always.
- Steam's own achievements belong to the Steam account, so they stay the same for every profile.

## 1.19.1

- **New brand colours.** Obsidian Black (`#111217`) for the window, Ice Grey (`#DFE5EB`) for text and the main buttons, and touches of Racing Red (`#EF233C`):
  - the gem in the logo and in the app icon;
  - the icon of the page you're on;
  - progress bars, and switches and checkboxes that are on;
  - small marks in the news reader.
- The installer has the same colours.
- Text stays Ice Grey everywhere, so it reads as clearly as before (WCAG AA).

## 1.19.0

- **Achievements on every game's page**, for games from Steam and for games in a folder:
  - how many are unlocked, the latest five with when you got them, and **Show all** for the rest;
  - Steam games read Steam's own library cache on this PC, with names, pictures and how rare each one is;
  - other games read the achievements file a Steam-compatible tool keeps next to the game's saves (Goldberg and GSE, CODEX, RUNE, OnlineFix, RLD, SKIDROW, CreamAPI, EMPRESS), with names from the game's `steam_settings` when it has them.
- Nothing goes online for this: everything is read from this PC. **Show recent activity** in Settings lists where each game's achievements were found.

## 1.18.0

- **Who's at the PC.** Click your name under **Who's here** in the sidebar, or use **Switch**, and Lootnest keeps you in the seat:
  - every **Play** is yours, straight away, without asking "Who's playing?";
  - the game page's big button is **Play as** you, with "or play as…" for anyone else;
  - your name shows **Seated**.
- Choose **Nobody** in **Switch**, or click your name again, to go back to being asked each time. The seat is also cleared when Lootnest quits, so the next person isn't playing as you by mistake.
- Starting a game from Steam's Play button still asks who's playing.

## 1.17.4

- **When each player's profile was last saved, and how big it is.** The game page's **Players** panel shows it under each player, for example "Saved yesterday, 24 MB". It's the time the game last wrote that player's files.
- In **Who's playing?**, a save slot with no play recorded shows when it was last saved instead.

## 1.17.3

- **Lootnest remembers when each player last played each game**, not only who played it last. So Mihai's "yesterday" still shows after Cristian has played since:
  - each save slot in **Who's playing?** says when that player last played, for example "Played 2 days ago";
  - **Who's playing** on Home shows each player's own last game;
  - the game page's **Players** panel shows when each of them last played;
  - player cards and **Played lately** on a player's page list all the games they played, not only the ones they played last.
- Games you played before this version show only their last player until the others play them again.

## 1.17.2

- **Starting a game no longer flashes the desktop.** Lootnest used to hide its window the moment it started a game, so while the game was still loading you saw the desktop, then the game. Now the picker shows **Starting Counter-Strike 2** (or your game) until the game is actually running, and only then does Lootnest step aside (with **Hide while a game runs** on).

## 1.17.1

- **Close the game from Lootnest.** While a game runs, its page shows **Close the game**. Lootnest asks the game to quit, as if you closed its window. Once it closes, the player's progress goes back to their profile as usual. If the game has no window to close, Lootnest tells you to quit it from its own menu.
- While a game runs, its play bar shows the player's colour instead of a spinner.

## 1.17.0

The new look is complete, ending with the moment Lootnest is about: **who's playing**.
- **The "Who's playing?" picker** sits over the game's colours. Each player is a save slot:
  - their picture or initial, their name, and whether they have a profile;
  - a label in their colour, with the key to press: 1, 2, 3…
  - The slot of whoever's files are in the game says so.
- **When you choose someone**, the save that was in slides out and theirs slides in. Under it: "Loading Mihai's files", and "A copy of Cristian's files was made first."
- **Opening a game** from the Library or Home cross-fades quickly instead of sliding a cover across.
- With Windows' animation effects off, nothing slides. Things only fade.

## 1.16.8

The rest in the new look: **Add game**, the first-run **Who shares this PC?**, the profile editor, confirmations and the right-click menu.
- Dialogs are frosted glass over a dimmed window.
- Buttons, text fields, menus and tabs match the rest of Lootnest.
- Steam game choices and options use small corners and hairline edges.
- In the first-run dialog, each player's colours stay on one line.

## 1.16.7

Settings in the new look:
- **Groups:** General, Games, Online, Updates, Cloud saves and backup, Data, About. They sit side by side on wide windows.
- **Rows:** each says what it does, with its switch, number or menu on the right.
- **Online** groups everything that goes online. Each item there stays off until you turn it on.
- **Updates** shows your version, with Check for updates or Update next to it.

## 1.16.6

**Cloud saves in the new look:**
- It uses the whole window, in two columns:
  - **Games** on the left: each player's state, with a coloured dot (up to date, newer elsewhere, changed on two PCs) and which PC the saves came from.
  - **Where** and **Backups of everything** on the right.
- Choosing a folder is now a list: OneDrive, Google Drive, Dropbox, iCloud Drive, or a USB drive or another folder.
- Switches and setting rows are redone, on Settings too.
- The pages that aren't redone yet (Settings, dialogs, the profile editor) now share the new colours and type. The gold is gone.

## 1.16.5

**Players in the new look:**
- **A card for each person:**
  - their banner;
  - what they played last, or the game they've played most;
  - the covers of the games they played lately;
  - their hours, games, and games with a profile.
- **Names and colours** is below the cards. Each row has the player's avatar, their name and their colours.
- **A player's own page** takes their colour:
  - Play is in their colour;
  - the activity map and the bars use it too;
  - the numbers are larger and easier to scan.

## 1.16.4

- **Shelf is gone.** Playing / Up next / Finished / Stopped, the ratings and the notes are removed from game pages and player pages. What you had saved stays in Lootnest's data folder, untouched.
- On a game page, **Players** shows each player's time, when they last played, and whose files are loaded.
- On a player's page, **Numbers** shows the games with their profile instead of "finished". The players list shows games played and games with a profile.
- **Fixes:**
  - Favourite games on a player's page show as a cover grid again.
  - **Played lately** lines up with the rest of the page.

## 1.16.3

Fuller, wider pages:
- **Full width.** Home, the Library and game pages now use the whole window. There's no empty band on the right on wide screens.
- **Game page**
  - **Updates and news** is a section of its own under the play bar. The newest post is large, with its picture and summary, and the others are listed with pictures underneath.
  - **Players** sits beside the news. For each player it shows:
    - how long they've played and when they last played;
    - whose files are loaded;
    - where the game stands for them, their rating and their note.
  - **Manage** moves below, across the page: Profiles, Game files, Shortcuts, Danger.
- **Home:** News from your games is now a full section under Continue playing, in the same style.
- **Who's playing** shows the game a player has played most when Lootnest doesn't know which one they played last.
- The "Update" tag lines up with the date, and Steam's summaries no longer show stray backslashes ("\[ GAMEPLAY ]").
- On smaller windows, the columns stack instead of squeezing.

## 1.16.2

The Library in the new look:
- Covers fill the whole window, and the controls take less room.
- Under each title you can see whose files are loaded, in their colour. Who has a profile shows as the colour bars along the bottom of the cover.
- Show **All** or **With profiles**, and pick a player to see only their games: the ones they have a profile in, or played last.
- The store (Steam, Epic, GOG…) is now a menu instead of a row of buttons.
- A game without a cover shows its title on a quiet cover.
- Play appears on a cover when you point at it.

## 1.16.1

Home in the new look. It answers "what are we playing tonight, and who's playing?":
- The game played last fills the top, with the same play bar as its game page: **Play as** whoever's files are loaded, and "or play as…" for everyone else.
- **Continue playing** shows the other games played lately as covers. Each cover shows who played it last, and the colour bars along the bottom show who has a profile.
- **Who's playing** lists everyone with the game they played last, and a Play button that carries on as them.
- News comes last, as a short list.
- Banners (updates, Steam's launch options, covers) are calmer and no longer have a coloured edge.

## 1.16.0

A new look, starting with the game page:
- **The game page** is built around who's playing. The game's art fills the top of the page, and under it a single bar holds everything about playing:
  - **Play as** the person whose files are loaded, in their colour;
  - whose files are in the game right now;
  - everyone else, under "or play as…";
  - how long each player has played.
- **"A copy is made before every swap"** sits right under the bar.
- **Actions are grouped** as Profiles, Game files, Shortcuts and Danger. Steam Cloud, Cloud save, Shelf and news are in a side column.
- **The sidebar** is frosted glass over the game's colours. Players show with their own colour.
- **Toasts** have an icon for done or for a problem, and no coloured edge.
- **New type:** Figtree for the interface, next to Bricolage Grotesque for titles. Both are embedded.
- **Accessibility:**
  - every text passes WCAG AA, including text over the game's art and on any player colour;
  - every control has a visible focus ring;
  - glass turns solid when Windows' transparency effects are off.
- Achievements is no longer in the sidebar until it exists.

The other pages move to the new look in the next updates.

## 1.15.1

- **Choose the save folder** (or a save file) in a game's **Cloud save** section, for games Lootnest can't find the saves of by itself, such as a game you added by hand or one too new for PCGamingWiki's list. Its saves go to the cloud from then on, no profiles needed. **Look it up on PCGamingWiki** opens the game's page there, which says where it keeps them.
- For games whose saves Lootnest found, **Choose them yourself** replaces them with the folders you pick, and you can add or remove folders and files.
- A game's **Cloud save** section now says where everything is: **On this PC** (each save folder, with **Open**) and **In OneDrive / Google Drive / …** (the folder in your cloud with its versions, with **Open folder**), so you can find them yourself, in Explorer or on the cloud's website.
- **Back up now** no longer makes a second, identical version when the saves haven't changed; it says so instead.

## 1.15.0

- **Cloud saves for games outside Steam**, like a launcher's cloud saves:
  - every Library game that isn't on Steam and has no profiles gets a **Cloud save** section on its page;
  - a new version of its saves goes to your cloud folder whenever they changed and the game is closed;
  - the last 10 versions are kept, with when and on which PC each was made;
  - **Restore** any of them, on this PC or another; the saves here are kept in Lootnest's backups first;
  - **Back up now** makes one at any time.
- Steam games keep using Steam Cloud. Games with profiles keep syncing each player's own saves.
- **Find save locations online** (Cloud saves page, off until you turn it on): Lootnest downloads PCGamingWiki's list of where over 20,000 games keep their saves, about once a week, and uses it to find them without asking. Without it, folders named like the game are used.

## 1.14.1

- Fixed: a new version could go unnoticed for hours. With **Check for updates automatically** on, Lootnest now checks every hour instead of every 6, and again whenever you open its window, so a new version shows within minutes.
- A new version now shows as **Update to …** in the sidebar on every page, not only on Home, and a short message says when one is found.

## 1.14.0

- **Cloud saves**, a new page under **Library**: every player's saves for every game, in your own cloud.
  - Choose OneDrive, Google Drive, Dropbox or iCloud Drive (Lootnest finds the ones installed on your PC, or tells you where to get them), or a USB drive or any folder.
  - Saves go up after each session. On another PC with the same cloud folder, the newest come down before the game starts, like Steam Cloud, for every game and every launcher.
  - If a player's saves changed on two PCs since they last synced, Lootnest asks which to keep; the other copy is kept in that game's backups.
  - Players are matched across PCs by name, and games by their Steam game, launcher link or name, so a game added on each PC on its own still syncs.
  - The page shows every game and player: up to date, changed here, newer on another PC, or changed on both, with **Sync now**.
- The password now belongs to the cloud folder: set it once, and enter the same one on your other PCs. Saves and backups in the folder are encrypted (AES-256); a PC without the password can't read them.
- Backups of everything (and **Restore**) moved to the Cloud saves page; Settings links to it.
- Signing in to Microsoft or Google right in Lootnest, without their apps, comes in a later version.

## 1.13.0

- **Export profile** on a player's page: one file with their saves and settings in every game they have a profile for, their picture and banner, shelf and play time. Take it to another PC or a friend's, optionally with a password (AES-256).
- **Import a profile** on **Players** adds that player, or updates them if they're already here. Their games are matched to the ones on this PC (same Steam game, launcher link, exe or name), and games this PC doesn't have yet are added. Everything here is saved first, so an import can be undone like a restore.
- A profile file and a full backup can't be mixed up: **Restore from a backup** and **Import a profile** each say what a file is and do the right thing with it.

## 1.12.1

- Fixed: the Battle.net app itself showed in the Library as a game, with another game's cover (Mega Man Battle Network, because "Battle.net" is inside that name). Launchers and store apps (Battle.net, Ubisoft Connect, EA app, Riot Client, Rockstar Games Launcher and others) are never taken for games, and one an earlier version added leaves the Library at the next scan.
- Covers looked up by name now need the names to match from the start ("Game" and "Game Deluxe Edition"), not just one name appearing inside the other.
- A program whose install folder is a whole drive or Program Files is never taken for one game.

## 1.12.0

- The Library now finds games from every launcher on your PC:
  - Xbox and PC Game Pass;
  - EA app;
  - Ubisoft Connect;
  - Battle.net;
  - Riot Games;
  - Amazon Games;
  - Rockstar Games;
  - itch.io.

  Each store with games gets its own filter.
- Games a launcher must start (Ubisoft Connect, Battle.net, Xbox, Amazon Games, and now Epic too) start through that launcher, the same as pressing Play there, so sign-in, the overlay and cloud saves keep working. In **Edit game** you can still choose to start a game from its .exe.
- Lootnest only opens the launch links of those launchers, nothing else, and only reads what each launcher already keeps on the PC; nothing goes online.

## 1.11.0

- **Backup** in Settings: a copy of every player's saves and profiles, your games, profile pictures, shelf and play time, in a folder you choose. Lootnest finds OneDrive, Google Drive, Dropbox and iCloud Drive folders on your PC, so it's one click; any other folder (a USB drive, a NAS) works too. Lootnest only writes the file there; your cloud app uploads it.
- Backups are made after every game session (and when Lootnest starts, if the last one is over a day old), or with **Back up now**. Each PC keeps its own last 5 (you choose how many), so two PCs can share one folder.
- **Set a password** to encrypt backups (AES-256). Lootnest remembers it for your Windows account so backups keep being made by themselves; you need it to restore on another PC. If you forget it, nobody can open those backups.
- **Restore from a backup**, on a new PC or to go back: Lootnest shows where and when it was made and who's in it, saves everything here first (in `backups\before-restore`, so a restore can be undone), then puts the backup's players, games and saves in place. This PC's settings stay. Before each game's next swap, Lootnest asks whose files are on this PC, so nothing here is saved over someone's profile by mistake.

## 1.10.0

- **Home** is its own page now, and where Lootnest opens: the game you played last, **Continue playing**, **News from your games**. The **Library** is just your games: search, filters, sort and cover size.
- The window's colours change when you choose a game, not as the pointer passes over covers: Home takes the game played last, a game's page that game, and the Library the game you opened last.
- A game's page goes back to where you opened it from (Home or Library), scrolled where you were.
- **Player profiles.** Click a player (in the sidebar or on **Players**) for their page:
  - a banner (their colour, their own picture or a game's art), their picture (or a game's cover), name, a line and a few words about them;
  - **Currently playing**: a game they pick, with a note;
  - their numbers: time played, games played, finished, days in a row, longest session, most played;
  - **Favourite games** (up to six, in their order), **Activity** (a square a day for the last six months, the last 7 and 30 days, top games), **Shelf**, **Collection** (where their games come from) and **Played lately**;
  - a **Play** button for the last game they played.
- **Edit profile** has four parts: **Look** (picture, colour, any colour, banner and which part of it shows), **About**, **Showcase** (favourites, in order) and **Page** (which parts show, and in what order).
- **Shelf** on every game's page: for each player, where the game stands (**Playing**, **Up next**, **Finished**, **Stopped**), a rating out of five and a note.
- Everything stays on this PC: pictures in `avatars\` and `banners\`, the shelf in `shelf.json`, time per day in `activity.json` (counted from now on, for games started from Lootnest).

## 1.9.2

Security hardening, with nothing to change on your side:
- Built with Go 1.27.3. The previous Go (1.24.7) had known vulnerabilities in its URL parsing and HTTPS certificate checks; `govulncheck` now reports none, and every build runs it.
- Lootnest's window only ever shows its own page: every request it makes goes through an allowlist (its page, and pictures on Steam's image servers), so nothing can load from, send to or navigate to anywhere else.
- A Content-Security-Policy with a per-start nonce: only Lootnest's own script runs in the window.
- Updates install only from this repository's releases, and only with a SHA-256 to check the installer against.
- The SteamGridDB key is encrypted for your Windows account (DPAPI) instead of kept in plain text; a key saved by 1.8 or 1.9 is encrypted at the next start.
- New SECURITY.md describes all of this and how to report a problem privately.

## 1.9.1

- Lootnest can keep itself up to date. It asks once, **Keep Lootnest up to date?**; with yes, it checks every 6 hours, shows a Windows notification when a new version is out, and installs it by itself while it's in the tray and no game is running. Both are in Settings (**Check for updates automatically**, **Install updates by themselves**).
- Fixed: the Library's hero and shelves stayed empty until a game had been started from Lootnest. They now also use what Steam remembers on this PC: when each Steam game was last played and how many hours it has on the account ("412 h on Steam"), shown on the hero, the shelves and the game's page, and used by **Most played**.
- Fixed: on a big or maximised window, a game's page and Settings stayed in the left half. Pages now grow with the window: a game's page uses the whole width (centred on very wide screens), Settings and Players are a centred column, and covers, shelves and titles get bigger on large screens.

## 1.9.0

- The Library has shelves now, like the best launchers: under the game you played last, **Continue playing** shows the other recent games in their wide artwork, and **News from your games** the latest posts from them (with **Show game updates and news** on).
- The window takes on the colours of the game in focus: the art of the game you point at, blurred, behind everything; on a game's page, that game's.
- Time played, per player: Lootnest counts how long each person plays each game with profiles, and the game's page shows it as a bar in the players' colours. The Library's hero shows the total.
- Sort the Library by name, recently played or most played, and choose small, medium or large covers. Both are remembered.
- Right-click any game for a menu: play as each player, open its page, settings, its folder, Steam's file check, hide or turn off profiles. Arrow keys and Esc work in it.
- Ctrl+F (or /) jumps to the search box from anywhere.
- Players in the sidebar show as round initials in their colour; whoever is playing gets a ring and the game's name.

## 1.8.0

- **Download covers and artwork** (was "Download covers for games outside Steam") now also gets each game's wide artwork and logo, so games outside Steam get the same page and Library hero as Steam games. Steam games whose art Steam hasn't kept on this PC get it too.
- Optional **SteamGridDB API key** in Settings: games the Steam store doesn't know get their cover, artwork and logo from SteamGridDB. The key is free and is sent only to SteamGridDB.
- The Library asks once, clearly, when games have no cover: **Find covers**.

## 1.7.1

- Updates and news open inside Lootnest: click one on a game's page to read the whole post, with its pictures, headings and lists. Links in it open in your browser; **Open on Steam** shows the original.
- Fixed: news summaries showed `{STEAM_CLAN_LOC_IMAGE}/…` instead of text when a post started with a picture. Posts with a picture now show it as a small thumbnail in the list.

## 1.7.0

- New setting, off by default: **Show game updates and news**. A game's page then lists its latest updates and announcements from Steam's news feed, with patch notes marked; click one to read it on Steam. For a game no store keeps up to date (added by hand, or found in a game folder), Lootnest also says when an update came out after your copy's files. Only the game's Steam id, or its name, is sent; each feed is read at most every 6 hours.

## 1.6.0

- A new look. Deep blue-graphite instead of brown, game titles set in Bricolage Grotesque (built in, nothing is downloaded), and each player's colour used for their own Play button, the same as on the "Who's playing?" screen.
- The Library opens on the game played last, in Steam's wide artwork for it, with **Play as** buttons for each player, or **Play** for games without profiles.
- Every game has its own page instead of a side panel: its artwork and cover, a Play button per player, what Lootnest knows about it (store, who has a profile, whose files are loaded, Steam Cloud, when it was last played) and everything you can do with it. The cover moves from the Library into the page when you open it, and back when you return (turned off with Windows' animation effects). Esc goes back.
- Cards in the Library show a dot for each player with a profile, and a round Play button on the cover.

## 1.5.3

- Every game has a picture now. A game without a cover shows its own icon, taken from its .exe on your PC (nothing goes online), over a soft wash of the icon's colours.
- Covers from the Steam store (with **Download covers for games outside Steam** on) are found for more games: when the full name isn't on the store, Lootnest tries it without its last word or two, such as "Deluxe Edition".

## 1.5.2

- **Add game** now puts the game in your Library, ready to play, instead of setting it up with profiles. Turn on profiles from its panel when more than one person plays it. A game you add stays in the Library even if a scan doesn't find it; **Remove from the Library** takes it out.
- Fixed: a game added by its .exe was named after the folder the exe is in, such as "steam", "bin" or "Win64". It's now named after the game's own folder, and folder names like `Game.Name-Tag` become "Game Name".

## 1.5.1

- Fixed: a game outside Steam showed as "Other" once its profiles were on (GTA V from Epic, for example). It keeps the store it was found in, in its panel and in the Library's filters.
- Every game in the Library has settings now, profiles or not: **Game settings** (the name it's shown with, and launch options Lootnest adds when it starts the game), **Create desktop shortcut** (starts the game directly), **Open the game's folder**, and for Steam games **Check the game's files in Steam**. Names and launch options carry over when profiles are turned on.
- Fixed: dialogs and the game panel flickered (played their opening animation again) each time something in them changed, such as picking a drive in Game Mover or the progress bar moving.

## 1.5.0

- New **Game Mover**: a Steam game's panel has **Move to another drive**. Pick one of the PC's Steam libraries; Lootnest shows the game's size and each drive's free space, closes Steam, copies the game (with its workshop items) and checks every file, and only then moves Steam's records and removes the old copy. If anything goes wrong first, the game stays where it was. Steam reopens when it's done.
- The Library is saved: when Lootnest opens, your games are there at once, and the scan updates them quietly in the background. A game the scan misses stays while it's still installed; uninstalled games drop out.
- Fixed: for Steam games without a preset, Lootnest proposed swapping Steam's own folder for the game (`Steam\userdata\<account>\<appid>`), which also swapped Steam Cloud's records. It now proposes the folders inside it (such as `local` and `remote`) and refuses the folder itself. Games already set up that way are switched over automatically at start; each player's files are moved to the new entries, nothing is deleted.

## 1.4.1

- Steam Cloud can stay on. Each game's panel says whether Steam Cloud syncs the files its profiles swap. When it does, Lootnest checks them every time the game starts; if Steam replaced a player's files with the cloud's copy, Lootnest says so, keeps that player's profile as it was, and saves the session as a backup instead of over the profile.

## 1.4.0

- PlaySwap is now **Lootnest**, with a new name and icon. Installing Lootnest over PlaySwap moves everything over: the data folder (players, games, profiles, backups, log) moves to `%LOCALAPPDATA%\Lootnest`, PlaySwap's Start menu, desktop, "Start with Windows" and Apps & features entries are replaced, and Steam launch options and "(PlaySwap)" game shortcuts keep working until Lootnest switches them to its own exe.
- New **Library**: every game on the PC in one place, as a grid of covers with search and filters. Covers come from Steam's own cache on your PC, so nothing is downloaded. Any game can be played from the library; profiles are now something you turn on per game, not something every game needs.
- A calmer look: flat warm colours with one gold accent, no gradients, a sidebar, a side panel for each game, and short animations that turn off when Windows' animation effects are off. Player colours are softer; existing players move to the matching new colour. New flat gold icon.
- The title bar and window border use Lootnest's own colours, scrollbars are thin and rounded, and the window no longer acts like a web page (no browser right-click menu, no Ctrl+wheel zoom).
- Update from inside Lootnest: **Settings > Check for updates** (or the opt-in daily check) finds a newer release, and **Update now** downloads, verifies and installs it, then reopens Lootnest with everything kept.
- New setting, off by default: **Download covers for games outside Steam**. Epic, GOG and other games get their cover from the Steam store, looked up by name; only the name is sent. The Library offers it when games are missing covers.
- Fixed: the Library showed covers for only a few Steam games. Lootnest now finds the cover in Steam's cache whatever Steam named the file.

## 1.3.0

- New per-game setting for Steam games: "Let Steam start this game". Use it when an anti-cheat such as FACEIT AC blocks the game when PlaySwap starts it. PlaySwap takes itself out of the game's launch options, and its own Play button loads the player's files before asking Steam to start the game.
- When an anti-cheat such as FACEIT AC stops PlaySwap from starting a game, PlaySwap opens with a "Fix it and start the game" button instead of showing an error. It switches the game to "Let Steam start this game", restarts Steam, and starts the game for the chosen player.
- Turning on "Let Steam start this game" puts a "<game> (PlaySwap)" shortcut on the desktop that asks who's playing every time. If the game is started from Steam's Play button instead, a notification says whose settings are loaded.
- Add game fills in the save locations PlaySwap finds, as the "Found on this PC" list already did. When it finds the game's process and at least one location, the game is added in one click.
- "Found on this PC" no longer lists apps and launchers as games: browsers, Discord, Battle.net, Ubisoft Connect, CurseForge, FACEIT, Logitech G HUB and other apps built on Chromium, Electron or CEF, plus launcher, installer and version-numbered folders.
- Fixed: on a PC with more than one Steam account, PlaySwap could check the wrong account's launch options right after Windows started (before Steam signed in), and asked to restart Steam on every boot. It now uses the account Steam signs in to (from `loginusers.vdf`).
- Fixed: after a game failed to start from Steam, its row stayed on "Starting" for up to 4 minutes and Edit game couldn't be opened.
- Fixed: a game's ⋯ menu was cut off at the edge of its row, so only "Edit game" showed and it couldn't be clicked when there was one game.

## 1.2.0

- Scans the PC for games: Steam, Epic, GOG, game folders on every drive, and desktop and Start menu shortcuts. Results appear under "Found on this PC" with Add, Add all and Hide.
- Sets up Steam automatically: writes PlaySwap's launch option for managed Steam games (closing and reopening Steam once if it's running), backs up `localconfig.vdf`, and restores each game's original options when it's removed or PlaySwap is uninstalled.
- New setting: "Set up Steam automatically".

## 1.1.0

- Steam's Play button can open the "Who's playing?" picker, through a per-game launch option.
- "Don't start" cancels a launch from Steam.

## 1.0.1

- Fixed a blank white window when the app started.

## 1.0.0

- First release: players, per-player profiles, swap on Play, backups, tray icon, desktop shortcuts, installer.
