LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
NO LICENCE IS GRANTED. No copying, adaptation, redistribution, reverse
engineering or commercial use without the author's written permission.
See LICENCE.txt.
--------------------------------------------------------------------------

# Lares for Windows

Lares keeps a home's devices, backups, network and services safe in one place, on the home's own devices, and gives a family's businesses a side of their own, kept apart and joined only when its owner chooses. It is one of the apps of the Offline Project, with Ingenium, Phaistos and Clavis.

Lares 0.17 is the seventeenth build to install. New in it: its own Author Studio, from its key in the top bar (see Its own Author Studio). In 0.16 the window came to open at the size it was left at, and on a Mac with macOS 26 the knot to show whole, with no grey square around it (see The window and the icon). In 0.15 came the device as part of the lock. Those who open straight away have the key to their space sealed by the device itself, and on a phone or a tablet a face, a finger or the device's code may be asked for beside the passkey, for whoever chooses it; Lares needs none (see The sign-in, the people and their levels). In 0.14 came hardware keys on a Mac or a Windows computer, a choice as well. In 0.13 came the recovery sheet, a second paper without which the ten words open nothing. In 0.12, the sign-in was made stronger, in eight points. It has the app's look, its live 3D logo and sphere, its sounds and its keys, with the example home it shows; the family's top bar, made for Lares; a side bar that folds away and comes back, as Ingenium's does; an About card, and a foot with the app's name and version; a sphere that answers the hand over the whole of its surface; its door at the start, in the owner's three designs (the constellation, which is the door unless another is chosen; the sphere; and the vault), chosen under Display; and, from 0.5, each room in the side bar drawn whole, as Home is, with its readings, its keys and its panels, whose lines are keys; Home's keys lead to their rooms, and Settings gathers the choices Lares offers today. From 0.6, under Alerts, the name beside each switch turns it when pressed, as a label does; and in Backups, the device a restore comes from is a key to the list of devices. From 0.7, the sphere door and the vault door stand whole in the window, without scrolling, at every size checked, from a phone held upright (360 by 740) to a large computer screen (1920 by 1080): the figure gives up height first, then the gaps between the door's parts close up. Only in the smallest window the app allows on a computer (900 by 620), and on a phone turned on its side, does the door still scroll, as before. The page carries the licence of its letters beside them, and THIRD_PARTY_NOTICES.txt names each work of others the app carries, with its licence, as read from the built app. From 0.8, Lares has its own sign-in, with its people and their levels of access. At the first start the door has one star, You, which makes Lares yours: a name, a passkey of twelve characters or more (eight until 0.11), and ten words shown once, to keep on paper for the day the passkey is forgotten (or Not now, to look around first, with nothing sealed). The owner adds up to four more people under People, each at a level (A little, Some or All of it) and each with a passkey of their own, chosen the first time they go in, or, at A little only, opening straight away. Each person's look and choices are sealed in a space of their own, with a data key of their own (AES-GCM-256), which their passkey opens after Argon2id (from 0.12; PBKDF2-SHA-256 until then); the household's list is signed with the owner's key (ECDSA P-256), so only the owner adds someone or changes a level. Lares locks itself after 5, 15 or 30 minutes away, and five wrong passkeys in a row bring half a minute's wait. What the sign-in seals today is each person's look and choices; the rooms still show the example home. From 0.9, the Guide is a page of its own, with a guided tour, in the design the owner chose. At its head lies an open golden book: its left page lists the tour's chapters, and its right page the chapter to take next, with a gold plaque that begins the tour or carries it on. Below are the tour, chapter by chapter; what is new, version by version; and a part for every room and every part of Lares, under a divider tab for each group of the side bar, each part with Show me, which starts the tour there, and a key that opens it. Help, and F1, open the Guide at the part of the room in hand. The tour walks through Lares itself: a ring goes round each part it speaks of, and a card beside it says what the part is, in plain words; when it ends, everything it pressed is put back as it was. It goes only to the rooms the person in may reach, and each person's place in it is kept with their look. Its services (backups, devices, the family home) are being built. This repository holds the app for Windows, with its logo and its sounds; the cloud build makes the app from these files, tests it, and puts it on the Releases page. The app runs on the device alone, keeps its settings on the device, and sends nothing anywhere.

## Install Lares on Windows

1. Open the Releases page: https://github.com/DevGroup2313/Lares-Windows/releases/latest
2. Download **Lares-Setup.exe** and double-click it. It needs nothing on the PC: no Python and no administrator password. If SmartScreen warns, choose More info, then Run anyway.
3. Lares is then on the Desktop and in the Start menu. Settings, Apps removes it.

To update, run a newer Lares-Setup.exe over the installed app. **Lares-Windows-portable.zip** holds the same app as one program with nothing to install. Lares' settings are kept in `%APPDATA%\Nexus` (the name the app had until 0.10) and stay from one version to the next; removing the app leaves them.

## Its own Author Studio (from 0.17)

The owner's words (27 December 2026): "I want each app to have their own independant Author Studio that just works and behaves in the same
manner as the one from the Author Studio", and "I want my apps to not have any dependencies on any other apps, not even the ones that I
make." Of its preview, by Day and by Night: "Build Lares studio". Lares had no studio before; this one is its own, written for Lares and kept here.

- **Its key** stands in the top bar, beside Display, and the studio opens beside the room, under the top bar.
- **The page.** Point at a part of the top bar or of the room on show and it lifts; press it, and a bar beside it rewrites it, copies, cuts or
  pastes it, deletes it, moves it, adds your own words after it, or changes its look (its size, weight and alignment, and its colour in Lares'
  ink, gold, lapis or soft ink). A key pressed is chosen, and does not do its own work. A press on the side list still opens its room; a part
  of the side list is chosen from the studio's list. Each room keeps its own changes.
- **Changes** lists every change with its time, each one taken back with one press, with Undo and Take back every change; **Versions** keeps
  the studio as it stands, to come back to it (the last twelve).
- **What it never changes.** The household's devices, people, copies and record, every field, and the words of the moment (the clock, the
  counts, the time since the last copy) are left as they are, and the studio says why.
- **Data, never code.** A short list kept on this device (`lares_author_v1`), checked field by field, laid on the top bar, the side list and
  each room as Lares draws them.
- **Its look.** Lares' own colours, as the palette sets them, so it wears each palette by day and by night. Its keys lie flat at rest, rise
  under the pointer and sink when pressed; it makes no sound.
- **Its files.** `src/author_studio.js` and `src/author_studio.css`, written into `lares.html` between two marks by `tools/author_studio.py`,
  which then has `tools/seal_page.py` write the page's fingerprints again (`--check` says whether the page holds them as they are).

## The window's size (from 0.16)

The owner's words (24 December 2026): "I also want the app's windows to remember the last size that it was set at on my devices and reopen to that same size the same way it is done on Ingenium and Phaistos".

A moment after the window last changed size (0.8 s), Lares writes its size in `window.json`, in its own folder (`%APPDATA%\Nexus`), and the next window opens at that size, cut to the screen if the screen is smaller. With no size kept yet, it opens over 86 per cent of the screen, never smaller than its first size until 0.15 (1280 by 860) and never larger than the screen: on a 1920 by 1080 screen, 1651 by 928. Sizes are counted as Windows counts them at the display's scaling, so a kept size does not grow from one start to the next. A window put away in the taskbar is never kept, and the size is written once more as the window closes, if it changed in the last moment. This is Ingenium's recipe, as Lakay carries it. On a Mac with macOS 26 the same version also shows its knot whole, with no grey square around it (Lares-Mac's README).

How it was tried: `tests/window_seal.py` in Lares-Mac (33 checks, the same `lares_app.py`) stands in for the window and the screen; and the built program's own test (`--selftest`) works out and keeps the window's size as the window does, in a folder of its own.

## The logo

The standard logo is the knot of two gold loops with its lapis heart: the bond that joins. It is drawn live in true 3D, in polished gold lit as Phaistos's gold is lit (a large soft window at the upper left, a rim light at the right, a dark floor). Its lights are softboxes with firm edges, so the reflections in the gold are crisp, and its shadows are deeper where one loop passes close by the other (3 December 2026, the owner's words: "Please sharpen the metal and add some more depth and definition to the 3D drawing so that it does not look so fake and blurry").

Each loop is a full, rounded bar of gold, 19.4 of its units wide and 16 deep, that rises over the other loop and dips under it in one smooth swell (until 3 December 2026 it was a thinner, flatter ribbon; the owner asked for it thicker, not flat and sharp).

Its heart is a round sapphire. The faceted ball, a round ball of 114 small facets, is the stone shown unless another is chosen; the others are the galaxy ball (the same ball, with small stars twinkling inside it at every depth), the faceted round stone and the smooth dome. A page chooses one with `data-stone` on its root element: `ball`, `galaxy`, `round` or `dome`. The stone's outer face mirrors only small, hard lights, so a facet turned toward one flashes white and the rest stay a deep blue (the owner's words, 3 December 2026: "I want the sapphire to have the faceted ball set as the default but I want the other options to be added in as alternative options for me to choose from in the app"). Pressed, the stone turns once round about its upright and beats once, and its sparkles brighten; no light passes through it (the owner's words, 4 December 2026: "I don't like the greyish bright light that gets applied to the sapphire when I click on it"), and none passes through it by itself.

It moves as the seal of Ingenium moves, on Ingenium's own clocks and curves. It sways 18 degrees to each side and tips 5 degrees, over 7 seconds. Its loops turn in their own plane a quarter at a time, 9 seconds a round. Its sapphire heart turns slowly against them, rises toward the eye twice in each sway, and beats twice every 3.2 seconds.

About once a minute while the app is in use, it turns by itself as a weighted thing does: quick to start, once round under the room's fixed lights, a little past the front and back to rest. Its sapphire heart turns on its own pivot inside the gold, lagging behind the loops and swinging past them, so the gold and the stone catch the light at different moments. When it is pressed, it plays one of the flourishes of Ingenium's seal, never the same twice running: the spin, the pulse, the hop, the wobble, the twirl, the beat, or the weighted turn. Every seventh press plays the grand one. Only the motion is Ingenium's: no glow or ring is drawn round the logo, which is the 3D design alone.

At the heart of the armillary sphere the knot turns steadily, as the engine at the heart of Ingenium's Home does, and the sphere's jewels go round it once in 74 seconds. The knot is seen close and in true perspective, its near side larger than its far side as it turns.

The drawings are kept sharp and light (the owner's words, 4 December 2026: "The sphere and logo still look blurry and move slowly on Nexus, please fix this"). Each begins at the screen's own sharpness (at least 2 pixels to each of its points, and at most 3) and draws as many pictures as the screen shows, up to 60 a second, as Ingenium draws its own scenes under the hand. Only a device that cannot keep up steps down, a step at a time: 30 pictures a second at the full sharpness; then 30 at three quarters of it and at five eighths; then 20 at half; then 15. It leaves 60 a second only after two spells in a row of fewer than about 42 pictures a second, or of a graphics chip more than 60 in a hundred busy, and below 30 at the full sharpness it takes pixels away only for a chip as busy as that. It comes back a step after three seconds of keeping up with the chip less than 30 in a hundred busy; a step it fell from waits 15 seconds before it is tried again, then 30, a minute and so on, up to ten minutes. Where the browser offers WebGL 2, the engine measures the graphics chip's time for each drawing, once a second. Nothing is drawn off the screen or in a hidden page, and nothing 30 seconds after the last touch (12 on a touch screen), or at once when the app is hidden; only the header's small logo goes on at rest, at 30 pictures a second (the owner's words, 3 December 2026: "The header logo does not even move at all"). Every motion is timed in seconds, not in pictures, so a slower device shows the same motion in fewer steps, never more slowly. With Motion: Still, or the device's own Reduce motion, nothing moves, and a press only makes its sound.

The knot and the sphere are drawn as shapes (the owner's words, 4 December 2026: "fix the overheating issue on my device by the preview, its moving faster but it is still moving slow"). Before, the graphics chip searched along a line through every pixel of every picture, many times over, to find where the gold was. Now each shape is made once, from many small flat pieces, when its drawing begins, and the chip only places and colours them. Each is made as finely as its size on the screen needs: the header's logo from about 5,000 points, a logo on a page and the knot in the sphere from about 15,000, a large picture from about 36,000, and the whole sphere from about 41,000. The shadows the parts cast on one another are found once for each point of a shape that faces the screen, not once for each pixel. The colours, lights and shading are the same code as before, so the drawings look as they did. A device that cannot draw shapes this way is drawn as before.

| File | What it is |
| --- | --- |
| `src/nx3d.js` | The live 3D drawings: the knot (the logo) and the armillary sphere (the head of Home). WebGL, drawn as shapes made once (its part `Mesh`); they rest when nobody is there. They make no sound of their own: they tell `src/nxsound.js` when they are pressed. |
| `src/nxsound.js` | Lares' sounds: Ingenium's sound module (its R176), carried over whole. `NXSound.play(kind)` plays one kind of sound; `NXSound.mount(box)` puts the Sound controls into a page. |
| `art/logo/1024/knot-day.png`, `knot-night.png` | The logo, 1024 pixels, on nothing (transparent), by day and by night. |
| `art/logo/128/knot-day.png`, `knot-night.png` | The logo, 128 pixels, for the browser tab and the top bar. |
| `art/logo/1024/knot-plain-day.png`, `knot-plain-night.png` | The knot alone, without its heart. |
| `art/logo/frames/knot-glisten-day.webp`, `-night.webp` | The glisten: 32 frames of 480 pixels in one strip. |
| `art/logo/live.html` | The logo, live: it sways and turns as Ingenium's seal does, turns toward the pointer, glistens, and plays a flourish when pressed. Under the pointer it lifts a little; pressed, it sinks and sounds as Ingenium's logo does. Its Stone key shows the four stones in turn. |
| `src/famseal.js` | The family's seals as keys, each as its own app draws it: Ingenium's seal now, in its layers, with its own sway, tilt, press and flourishes, and nothing drawn round it. `NXFAM.mount(host, name, size)` puts one into a page; `NXFAM.add(name, seal)` adds any app made later. |
| `tools/logo_art.js` | Paints the pictures above from `src/nx3d.js`. |
| `lares.html` | The whole app: one page, with its drawings, its sounds and its fonts inside it. The same page the preview shows, marked as the app (the preview's own bar is hidden). |
| `lares_app.py` | The window. It serves `lares.html` on the PC's own loopback address (127.0.0.1, port 17986), to the window alone, and opens it in a window drawn by Microsoft Edge WebView2, at the size it was left at (from 0.16). `--selftest out.json` checks the page and the server and closes. |
| `lares_keys.py` | The hardware key's part of the app (from 0.14): it speaks with a YubiKey through the computer's own smart card service, and changes nothing on it. The same file in Lares-Mac and Lares-Windows. |
| `lares_win.spec` | The recipe PyInstaller follows to make `Lares.exe` (one program) and, with `LARES_ONEDIR=1`, the folder the installer carries. |
| `installer/Lares.iss` | The installer (Inno Setup): for this user only, with shortcuts, listed in Settings, Apps. |
| `lares.ico`, `lares.png` | The app's icon. |
| `src/argon2.js` | Argon2id, for the sign-in (from 0.12): the work of Paul Miller (@noble/hashes 2.5.1, MIT licence), the same text as in `lares.html`. |
| `tools/seal_page.py` | Writes, and with `--check` checks, the fingerprints of the page's scripts in its own rules (from 0.12). Run it after changing a script in `lares.html`. |
| `lares_vault.py` | The computer's own protected store (from 0.15), for those who open straight away. The same file in Lares-Mac and Lares-Windows. |
| `app.json` | Who the app is: its name, its id (`com.yannieforest.nexus`) and its version (0.16). |
| `.github/workflows/build-windows.yml` | The cloud build: the program and the installer, each tested, the installer installed, updated and removed, before anything is published. |
| `tools/publish_release.sh`, `tools/app_name.py` | Put a finished app on the Releases page; read `app.json` for the build. |

To paint the pictures again, from the repository's root:

```bash
node tools/logo_art.js
```

It needs Playwright's Chromium and, for the glisten strip, Python with Pillow.

## The top bar and the side bar

Lares has the family's top bar, as Ingenium, Phaistos and Clavis have it, made for Lares. Its keys are raised, 21 pixels tall, in a row at the right of a bar 46 pixels tall. They are, in turn: the fold key; **At home**, which opens Devices; **Tunnel: ready**, which opens Away; **Last copy**, which opens Backups; the clock; **Display**, with the palette, the light, the door, the logo, the stone, the gold, the motion and the sound, which stays open while its choices are pressed and closes with a press outside it or with Escape (until 0.5 most of its choices closed it); **About**; and **Help**, which opens the Guide (F1 does the same). The fold key folds the row away, all but itself and Help, and brings it back. On a narrow screen the row gives up its readings in steps: Last copy first, then Tunnel (Display, About and Help then show their signs alone), then the clock.

The side bar folds away from view as Ingenium's does (the owner's words, 4 December 2026: "I want to make the side navigation bar foldable from view the same way as Ingenium"). Its key at its top (‹) folds it; the page then takes its room, and a key (›) waits at the left under the top bar to bring it back. The focus goes to the key that undoes what was done. Lares keeps both folds on the device, from one start to the next.

**About** opens a card with the app's name, its version, where it runs (here, the Lares app for Windows), and who made it. The foot of the page gives the app's name, its version and its maker, as the foot of Ingenium and of Clavis does.

## The rooms

Each name in the side bar opens a room of its own, drawn as Home is drawn (the owner's words, 5 December 2026: "Then I want you to properly audit the Nexus app and really expand and deepen all of its pages and features"). Until 0.5 each room but Home showed a single card: its name, a line on what it would hold, and a key back to Home.

A room now opens with its head: its Latin name and meaning (or its group in the side bar), the room's name, a line on what it is for, its readings, its keys, and a line on the stage at which its service is built. Its panels follow, and a key back to Home ends it. The window's title gives the room's name. Every reading and every line of a panel's lists is a key: it answers the pointer as it comes onto it, and sinks when pressed. Pressed, it says in a line at the foot of the screen what it counts or what it would do, or it changes what the room shows. Under Alerts, the name beside a switch turns the switch, as a label does; the switch itself, which bears the same name, is the key for the keyboard and for a screen reader (from 0.6). The Guide's parts, once open, are its plain words. A key that names a part of the room takes the page to that part, which rises a little to show where it is.

What the rooms show is the example home, as Home shows it: its devices, sizes and times are invented, and nothing pressed reaches a device. The mark **Example home** at the head of each room says so when pressed. The Guide and Settings carry no such mark, as what they hold is real.

- **Backups**: the six devices, one of them chosen; that device's last eight hours and its three copies, with keys to back it up now and to restore a file; where the three copies are; a restore, chosen by when (an hour ago, last night or a week ago) and by what (a file, a folder or the whole device); how long copies are kept; and the whole restore, tried once a season.
- **Files and sync**: the four folders kept the same, each on the devices chosen for it; their older versions; and deleted files, kept for 30 days.
- **Storage**: what is kept, by kind and by device; how the store grows, month by month; and the drives, with a check of them.
- **Photos**: the library by year and by device, its albums, and what comes with Stage 5.
- **Devices**: the devices (all of them, the computers, or the phones and tablets); the Mac mini at the heart of the house; and the steps to join a new device.
- **People**: the household, the three levels of access, each person's private space, and who opens the door.
- **Away**: the tunnel, with a test of it; which devices may join from away; what still works away; and the tunnel's one guarded opening.
- **Services**: the services the Mac mini keeps, with a check of every service, and which of the owner's apps use them.
- **Models**: the models on the Mac mini, and where they run when a device is away.
- **Alerts**: where notices go, what earns a notice, the quiet hours, and the recent notices, with a test notice.
- **Record**: who reached what in the last day, with a filter; how long the record is kept; and what is noted.
- **Security**: the sign-in, the sealed drives, the sealed connections, and this week's report, with the self check.
- **Guide**: from 0.9 a page of its own, with the guided tour: an open golden book with the tour's chapters, the tour chapter by chapter, what is new, and a part for every room and every part of Lares, under divider tabs (see The Guide and the tour, below).
- **Settings**: the choices Lares offers today, in one place: the palette and the light; the door, and whether Lares opens on it or straight to Home; the motion and the sound; and what is kept on this device. Each choice takes effect at once and is kept on the device. **Forget the choices kept here** asks to be pressed again; pressed again within five seconds, it forgets every choice kept on the device, the sound's included, and Lares starts again as it first was.

The device chosen is the same in Backups, in Devices and on Home: a device chosen in one is chosen in the others. Home's keys lead to the rooms: the readings at its head, the round keys at the head of its panels, its four cards (Health, Used, Watch and Guard), **Add a device**, **Try a restore**, **Restore a file**, and the words on the copy away. **Try a restore** opens Backups at the whole restore; until 0.5 it made the sphere glisten and said a line. The round keys point on, to their rooms, and move on under the pointer; until 0.5 they were marked More, turned half round under the pointer, and did nothing when pressed. The seven days under the device chosen on Home are the last seven, ending today.

From the keyboard, a room chosen in the side bar keeps the focus on its key there; a room opened from Home puts the focus on the room's name; and Back to Home puts it on Home's head. Lines drawn as keys answer Enter and Space, as keys do.

## The door

Lares opens on its door, which fills the window, as Ingenium opens on its welcome door. The owner drew three doors and chose the constellation (her words, 5 December 2026: "I chose the constellation design, please build it into the app", and "I want you to also build the other options into the app as alternate options for the introduction door"). The constellation is the door unless another is chosen; the sphere and the vault are the others. **Door** under Display chooses among the three, with a line under it on what it does. The door itself carries no chooser (her words, 5 December 2026: "remove the different design for the introduction door setting from the introduction door header and fold it into the Display panel inside of the app instead"); until 0.4 a key at the door's upper left chose too. The choice is kept on the device, and the next start opens on the chosen door.

Each door gives the date in Latin (pressed, it says the whole day), the app's name and its motto, a line on how it opens, **Enter**, the keys **Take the tour** (from 0.9) and **Read the Guide**, and a switch to open the app straight to Home from then on. Its foot gives the app's name, its version and its maker. By day, from 0.5, the foot's words are a shade darker, as in four palettes they stood a little too faint against the door.

- **The constellation**: the household drawn as one figure, each person a star joined by a line to the knot, in a fine chart ring, among faint stars that twinkle slowly. A star pressed lets that person in.
- **The sphere**: Lares' own armillary sphere, with a jewel for each person. The hand turns it; the keys beneath it bring a person's jewel to the front; a jewel pressed lets that person in.
- **The vault**: the home's vault, with a medallion for each person round the knot. The dial at its rim turns to the person under the pointer or the keyboard's focus; a medallion pressed draws back the six bolts, the door swings open, and Lares comes in.

From 0.8 the door is Lares' sign-in. Before Lares is made yours it has one star, **You**: pressed (or Enter), a card stands in the place of the door's keys, to make Lares yours, or, with **Not now: look around first**, to go in with no one signed in and nothing sealed. Once Lares is made yours, the door has a star for each person, with how they open (a passkey, a passkey still to choose, or straight away), and **Someone else**, the place to add a person, which is the owner's alone. The knot at the heart of each door, and the app's name above it, play the knot's flourish when pressed, and open nothing.

The key at the door's upper right sets the light: day, the system's own, or night. Following the system is new in 0.3, and is offered under Display's Light too. The switch under the door's keys, once on, opens Lares straight to Home at each start; the knot in the top bar still opens the door. From 0.8, once Lares is made yours, the switch is gone and the door stands at every start, so each person goes in as themselves. From 0.3 the knot in the top bar plays its flourish and then opens the door, as Ingenium's seal opens its welcome door; before 0.3 it said the app's name and motto.

While the door stands, nothing of the app behind it can be reached, by the pointer, the keyboard or a screen reader, and the app's drawings behind it rest; only the door's own knot or sphere draws. When the knot in the top bar is pressed from the keyboard, the door opens with Enter in hand, and going in gives the focus back to the knot. Help (F1) at the door goes in, to the Guide, until Lares is made yours; from then on nothing passes the door but going in as oneself. With Motion: Still the door comes and goes at once. Where the window is shorter than the door, the door scrolls, with no scroll bar shown.

## The sign-in, the people and their levels

New in 0.8, as the preview the owner approved on 5 December 2026 has it (her words, 3 December 2026: "I want Nexus to have its own sign-in/introduction door and different profiles and different tiers of access"). It carries Ingenium's own sign-in into Lares' door and words, with its keys unchanged.

- **The owner**: the first person, who makes Lares theirs with a name, a passkey of twelve characters or more (eight until 0.11), typed twice, and a passphrase of ten words, shown once and two of them asked back, to keep on paper for the day the passkey is forgotten. The owner alone adds someone, changes a level, starts a person's space again or removes them, chooses the door, and forgets the device's choices.
- **The others**: at most five people in all. Each is added at a level, with a passkey of their own (chosen, with their own ten words, the first time they go in, which from 0.12 needs five first-time words from the owner) or, at A little only, opening straight away.
- **The levels**: A little reaches Home, Backups, Files, Devices, the Guide and Settings; Some adds Photos; All of it reaches every room. A room out of a person's reach is not in their side bar, and they are told so if they ask for it.
- **The person key**: in the top bar while someone is in, with their name: Lock now (back to the door, their star chosen), Sign out, Change my passkey (from 0.12, with ten new words), My recovery sheet (from 0.13), My hardware keys (from 0.14, on a Mac or a Windows computer), a face, a finger or the device's code (from 0.15, on a phone or a tablet), Someone else, and, for the owner, Manage people; and the lock after time away (5, 15 or 30 minutes; 15 unless chosen). One who opens straight away has neither Lock now nor the lock after time away.
- **Wrong passkeys**: five in a row bring half a minute's wait for that person, kept across a new start of the page. This slows a guesser at the door only; what slows one who has copied the files is Argon2id, and a good passkey.
- **The ten words, checked one by one** (from 0.10): when the words open nothing, each is checked against the 512 words Lares gives. A word that is not one of them is named by its number, with the nearest word when it is at most two letters away, and a phrase of more or fewer than ten words is told by its count. The words stay in the field, so that one word can be put right. Capital letters, commas and numbers between the words do not matter, and armour, harbour, arbour and yoghurt are read as the list's own spellings.
- **Caps Lock** (from 0.10): while it is on, a note under the passkey fields says so. By day it is the palette's ink on a pale wash of its gold; by night it is the palette's gold on a dark well, inside a fine gold rim.

New in 0.10 (14 December 2026): the two points above. The owner was locked out of Ingenium that day by a fault of Ingenium's (an older lock record taking the place of a newer one). Lares keeps one record for each person and has no such path, so nothing there changed. What Lares lacked was a word, when the ten words open nothing, on which word is wrong, and a note when Caps Lock is on.

How it keeps what it keeps: each person has a random data key of 32 bytes, wrapped by their passkey and by their ten words (from 0.13, by their ten words and their recovery sheet together, once they have made one; from 0.14, by their passkey and a hardware key together, if they add one, and from 0.15, on a phone or a tablet, by their passkey and the device's own half together, if they choose it), and sealed with AES-GCM-256, with a fresh 12 byte nonce for each seal and the person named in each seal. The passkey and the words are each stretched first by Argon2id (from 0.12), which makes every guess work through many megabytes of memory: 64 MB three times or more where the device does that in about a second, 46 MB twice on a slower one, and never less than 19 MB twice, the least the OWASP Password Storage Cheat Sheet gives for Argon2id. It is @noble/hashes' Argon2id, in plain JavaScript, in a worker of its own. Where a web view cannot run it, PBKDF2-SHA-256 is used, at 600,000 rounds or more, as until 0.11; what PBKDF2 sealed is sealed again with Argon2id the first time its passkey is given. The device keeps the owner's look in the clear as well, for the door to wear. One who opens straight away has their data key sealed by the device's own protected store (from 0.15); where a device has none that Lares can use, it is wrapped by a key kept beside the records, as until 0.14. Either way, whoever holds the open device can open their space, and what is kept at A little with it. No passkey is ever kept, and the ten words are kept only sealed with the person's own data key, never in the clear. Lock now, Sign out and the lock after time away start the page again, so no key stays in memory. Everything the sign-in keeps is in the app's own store on the device, under names that begin `nexus-signin`.

### What was new in 0.15 (24 December 2026)

**The device as part of the lock.** Phones and tablets, and those who open straight away, had been left as they were by 0.14. Both now lean on the device's own protected store: a place the system keeps, which seals a few bytes and opens them again on that device alone. Lares needs none of what follows to be chosen, and where a device has no such store, everything is as it was, and Lares says so.

**Those who open straight away.** Until 0.14, the key to their space lay beside it, so a copy of Lares' files was enough to open it. Now the device's store seals that key.

- **It is done by itself**, at the first start of 0.15. Each such person is given a new data key at the same time, so that the old one, which an old copy of the files still holds, opens nothing kept since. At the owner's next going in, that person's pair of keys and the keys of the levels change too.
- **What stays as it was**: whoever holds the open device can still go in as them. That is what opening straight away means, and it is offered at A little only.
- **On another device** a copy of the files opens nothing of theirs. This is so for a backup put on a new device as well: the owner then starts their space again, under **People**, and it is empty.

**A face, a finger or the device's code, on a phone or a tablet, for whoever chooses it.** A person with a passkey may have their space open only with both: the passkey, and what this one device gives once it has asked its own question.

- **Adding it**: press your name in the top bar. The row says which it is: Face ID, Touch ID, your fingerprint, or this tablet's code. The recovery sheet comes first: with the ten words, it is the way back.
- **How it opens a space**: a pair of keys (ECDH P-256) is made; its private half is sealed by the device's store, which asks before it opens it. The passkey, stretched with Argon2id, and what the pair agrees on are made into one key by HKDF-SHA-256, bound to the person, and AES-GCM-256 opens the data key with it. A wrong passkey is told as one; a question put away counts for nothing.
- **When the half is lost**: if Face ID or Touch ID is set up anew, if the device's code is taken away, or if the device itself is gone, the ten words and the recovery sheet together open the space, once, and the lost half is given up.
- **Taking it away**: under the same row, with the passkey.
- **A Mac or a Windows computer** has hardware keys for this (0.14), and is offered no second way.

**What each device has.** Security, in the side bar, says which store Lares found, and whether the device says its keys live in its hardware.

| Device | The store | How it asks |
| --- | --- | --- |
| iPhone and iPad | The security chip (Secure Enclave), through Apple's CryptoKit | Face ID or Touch ID; the device's code stands in only where neither is set up |
| Android, and Fire tablets | Android's Keystore, a key of its own for each sealing | A strong fingerprint or face, or the lock screen's code; where the tablet has no way for an app to ask, it does not ask, and Lares says so |
| Mac | The security chip, through CryptoKit. A Mac without one keeps the key as before | It does not ask |
| Windows | Windows' own data protection, tied to the Windows account | It does not ask |

What this does not do: on a Mac or a Windows computer, another program running in the same account, and able to read Lares' files, can ask the computer for the same opening (on a Mac this was tried: `tests/enclave_next.py` in Lares-Mac). It is also what lets the next version of Lares open what this one sealed. On a phone or a tablet the system keeps each app's files from the others. On any device, a program that has taken over the system, or a person who holds it while Lares is open, sees what its user sees. And what an older copy of Lares' files held on its own day still opens with what opened it on that day.

How it was tried: `tests/check_store.js` stands a device made of software round the page and attacks the files as one who copies or writes them would, and stops Lares after every single writing. The real stores are tried in GitHub's cloud: Windows' own on Windows, Android's on an emulator, and Apple's on a Mac and in the iPhone simulator, as far as those machines have one. Nothing here has yet been tried on a real telephone or tablet.

### What was new in 0.14 (24 December 2026)

**Hardware keys, for whoever chooses to use one.** Lares needs none: without one, everything is as it was. On a Mac or a Windows computer, a person with a passkey may add a hardware key, a small device they carry. Their passkey then opens their space only with that key in the computer and its PIN, so that a stolen computer, with the passkey seen, is not enough.

- **Adding one**: press your name in the top bar, then **My hardware keys**. The recovery sheet comes first: with the ten words, it is the way back should the keys be lost. Lares asks for the passkey, then for the new key, a name for it and its PIN, and tries the key once before anything is written.
- **Which key**: a YubiKey of the 5 series, version 5.3 or later, by its smart card part (PIV, NIST SP 800-73), slot 9d. Yubico's cheaper Security Key series has no such part. No other maker's key has been tried.
- **Preparing it**: Lares makes no key and changes nothing on one. Its owner prepares it first, in Yubico Authenticator, under Certificates: a PIN, a PUK and a management key of their own; then, in the slot Key Management (9d), Generate key, with ECCP256. A key that is also to ask for a touch is made with Yubico's command line tool instead, `ykman piv keys generate --algorithm ECCP256 --pin-policy ONCE --touch-policy ALWAYS 9d pubkey.pem`. Either way, a new key takes the place of whatever the slot held before.
- **What Lares refuses**: a key whose pair was brought in from outside, one that would answer without its PIN, one that still has the PIN it was sold with, one with another kind of key in the slot, and one that is too old to say these things of itself.
- **How it opens a space**: the passkey is stretched with Argon2id. The hardware key and a fresh pair made for that seal agree on a second value (ECDH P-256), which only that hardware key can work out. HKDF-SHA-256 makes one key of the two, bound to the person, and AES-GCM-256 opens the data key with it. There is one such seal for each hardware key. The PIN is given to the key once for each try, and is kept nowhere.
- **Taking it out** locks Lares at once.
- **A second key**: up to four can be added, and any of them opens the space. Keep one away from home.
- **Lost keys**: the ten words and the recovery sheet together open the space, once. Lares then asks whether the keys are lost, and if they are, they open nothing from then on.
- **On a phone or a tablet** there was no such choice in 0.14; what 0.15 offers there is above.

**What opens a space is sealed with it.** Which recovery sheet a person has, and which hardware keys, is now sealed with their own data key, beside the plain copy the door reads. Someone who can write Lares' files can therefore no longer take a sheet away unseen, or add a key: the record is put right from its sealed copy the next time the person goes in, and they are told. A record is sealed again in this way the first time its passkey is given to 0.14, and an older Lares then no longer opens it.

What this does not do: without a hardware key, or the device's own half (from 0.15), the passkey alone still opens a space. While Lares is open, a program running on the computer as its user could still see what its user sees. And what an older copy of Lares' files held on its own day still opens with what opened it on that day.

How it was tried: with keys made of software, through each system's own smart card functions, and with Yubico's own tool; in the app's own window on a Mac and on Windows in GitHub's cloud (`.github/workflows/hardware-key.yml` in Lares-Mac). It has not yet been tried with a real hardware key.

### What was new in 0.13 (23 December 2026)

**The recovery sheet.** Until 0.12, the ten words opened a space alone, so one lost paper and the device were enough. A person with a passkey can now make a recovery sheet: a second paper with a key of its own, without which the ten words open nothing.

- **Making it**: press your name in the top bar, then **My recovery sheet**. Lares asks for the passkey and shows the key once, as four rows of sixteen letters and numbers. Print it (on a Mac or a Windows computer) or write it by hand, then type one row back. Nothing changes until that row is right.
- **What it is**: a pair of keys (ECDH P-256), made on the device by the device's own source of chance. Lares keeps only the open half, which opens nothing. The key itself is kept nowhere: not in Lares, not in this repository, and no one can make the sheet again.
- **How the two papers open a space**: the ten words are stretched with Argon2id; the sheet's key and a fresh pair made for that seal agree on a second value; HKDF-SHA-256 makes one key of the two, bound to the person, and AES-GCM-256 opens the data key with it.
- **One sheet for several devices**: a sheet also has an open code. On another device, **My recovery sheet**, then **I have one already**, takes that code, so the key itself is never typed there.
- **A slip is named**: each row carries a check of its own, so Lares says which row is not as on the sheet. O and 0, and I, L and 1, are read as one.
- **Trying it**: **Try my two papers** checks the ten words and the sheet together, and changes nothing.
- **Lost, or seen by someone**: go in with the passkey and make a new sheet. The old one then opens nothing on that device.
- **If the passkey is forgotten**: the ten words and the sheet together open the space, once. A new passkey and ten new words follow, and the sheet stays good. Whoever loses the passkey and either paper cannot open their space again; for anyone but the owner, the owner can start it again, empty.

**A new data key whenever a way in changes.** When a passkey, the ten words or the sheet changes, the person's data key is changed as well, and what their record holds is sealed again. An older copy of the record, with the passkey or the words of that day, then opens nothing kept since. For the owner, the pair of keys and every level's key change with it. The change is written so that a stop at any point leaves a space that still opens; `tests/check_sheet.js` stops it after every single writing.

What this does not do: a sheet is made on each device, or carried to it by its open code; it does not go from one device to another by itself. When someone other than the owner makes a sheet, their own data key changes, but the pair of keys the owner seals their level to stays, until the owner starts their space again. What an older copy of Lares' files held on its own day still opens with what opened it on that day. The passkey alone still opens a space at the door, unless a hardware key (from 0.14) or the device's own half (from 0.15) is added.

### What was new in 0.12 (23 December 2026)

An analysis of 0.11 found eight points where the sign-in and the builds could be stronger. Each is given here with what was done, and with what is still open.

1. **The list could be replaced.** Each person's own record now keeps, sealed, whose list they last went in by. A list signed by another key is refused, and it cannot give anyone the keys the household's rooms are sealed with.
2. **An older list could be put back.** The list now carries a number that only grows, sealed in each person's record. An older one is refused, and the owner's record keeps the last list whole, so that **Put my list back**, under People, mends it.
3. **A level only hid rooms.** Each level now has a random key of its own. Every person has a pair of keys (ECDH P-256), and the owner's list holds, sealed to each person, the keys of their level and those beneath it (HKDF-SHA-256, AES-GCM-256). `SG.room.put` and `SG.room.get` seal what a room keeps with the key of that room's level, and are the only way a room is to keep anything real. No room does yet: they still show the example home. When someone is removed, brought down a level or started again, every key is changed.
4. **Weak passkeys were taken, and copied files could be guessed at quickly.** A passkey has twelve characters or more, and one made of common words, runs of keys, a year or the person's name is refused (a rule of thumb, not a measure); Lares can suggest five words instead. Argon2id takes the place of PBKDF2.
5. **The ten words opened a space for ever.** They now open it once: a new passkey and ten new words follow. A new person's first sign-in needs five first-time words from the owner. From 0.13, with a recovery sheet, the ten words open nothing alone.
6. **The page could be inspected on an iPhone** from a Mac, with Safari's Web Inspector. It is shut in every build that is installed; the Android and the computer versions say so as well.
7. **Updates are not signed by the owner.** Each file on the Releases page now carries GitHub's own signed record of the build that made it, checked with `gh attestation verify <file> -R DevGroup2313/<repository>`. The Android build can sign with a key only the owner holds (`SIGNING.md` in Lares-Fire-Tablet); until the owner makes one, each Android build is signed with a key made for it alone. Still open: Lares itself does not yet refuse an update the owner has not signed.
8. **The page had no rules of its own.** Its first lines now name what it may run and load: its own scripts, each by its fingerprint (SHA-256), and pictures, letters and sounds from inside the page alone. No other script runs, and no address can be asked for anything. `tools/seal_page.py` writes the fingerprints, and the cloud build refuses a page whose fingerprints are wrong.

What none of this does: someone who can change every file Lares keeps on a device can still empty it, or put the whole of an earlier day back, and then open what they could open on that day. Noticing that needs a memory outside the device.

The first start after the update: the owner goes in first, once, and the household is moved over. A passkey that is too weak opens the space one last time and is then replaced. Each person with a passkey needs five first-time words from the owner, once, made under **People**, with **New first-time words**. Those who open straight away go on as before (from 0.15, with their key sealed by the device).

## The Guide and the tour

New in 0.9 (the owner's words, 3 December 2026: "I want Nexus to have [...] its own Guide page and guided tour"), in the design she chose on 6 December 2026, of three shown to her: "I choose this option for the guide page".

- **The book**: at the Guide's head, an open golden book. Its left page is the tour's contents, a chapter to press on each line, with a jewel, pearl until the chapter is seen and lapis after; its right page is the chapter to take next, with a gold plaque that begins the tour, carries it on, or, once every chapter is taken, takes it again. The book opens as the Guide is entered, sways a little as it waits, leans toward the pointer, and turns its leaves when a chapter or the plaque is pressed.
- **The tour, chapter by chapter**, and **What is new**, version by version: below the book, the chapters as a contents, each with its number of stops.
- **The parts**: a part for every room and every part of Lares, 24 in all, under a divider tab for each group of the side bar (Getting about, Keep, Join, Watch, Help, Your look, Good to know). The tab pressed comes forward with its group's parts; the part pressed shows its words beside them, with **Show me**, which starts the tour at that part, and a key that opens its room, the door or Display. The arrows, Home and End move along the tabs. A part whose room is beyond the level of the person in says so, and offers neither.
- **Help and F1** open the Guide at the part of the room in hand, its tab in front. At the door, **Take the tour** goes in and begins it, and **Read the Guide** goes in to the Guide; once Lares is made yours, the door shows both only while someone is in.
- **The tour** walks through Lares itself, in nine chapters: Welcome, Home, the top bar, the side bar, Keep, Join, Watch, Make Lares yours (Who is in, once someone is in), and Look and help. A ring goes round each part it speaks of, and a card beside it, placed where it covers nothing the ring holds, says what the part is, in plain words. Where a part can be shown working (a restore, a device found, the tunnel tested, the self check run), the tour presses its keys. The right arrow goes on, the left goes back, and Escape ends it; **Chapters**, on the card, goes to any chapter; the card can be moved by its top. When it ends, everything it pressed is put back as it was: each choice a room held, the device in hand, the folds of the bars. At its end it offers three good first steps (two, once someone is in): Make Lares yours, which opens the door at You; Choose your look; and Read the Guide.
- **Each person's place**: the tour goes only to the rooms the person in may reach (eight chapters at A little or Some, as Watch is beyond them), and each person's place in it is kept with their look, sealed in their own space.
- **Motion: Still** keeps the book open and still, and the ring and the card still; a chapter pressed in the book begins at once.

## The sphere under the hand

The whole of the sphere answers the hand, not only its jewels and its knot (the owner's words, 4 December 2026: "I want the entire surface of the sphere to be animated upon hover and be made clickable"). It counts as one key out to its outline as the screen shows it, with a margin of about 6 pixels: the turning cage and its ecliptic, the upright meridian, the flat horizon, the small loop it hangs from, and its stand down to the foot. The room between the rings counts as the sphere, so the hand never falls through a gap; its shadow on the desk does not count.

Under a mouse it lifts as Ingenium's seal lifts (by 2.5 in a hundred of the sphere's breadth, about 9 pixels on a large screen), ticks once, turns toward the pointer as before, and a label says what a press does. Pressed anywhere, it sinks (by 5 in a hundred) and draws in to 0.96 of its size in 0.08 seconds, taps, and comes back in 0.35 seconds on Ingenium's own curve. Under a finger it goes down at once and stays down at least 0.15 seconds, and the device gives its own tap where it can. What a press does is settled where it went down, as the sphere moves under the hand as it sinks.

A press on the sphere itself (not on a jewel or the knot) opens the next device in the list, and the sphere turns, the short way round, until that device's jewel is the nearest to the eye: in 0.7 seconds for one jewel's turn, up to 1.1 seconds for half a round. Press after press, it opens each device in turn. On the keyboard, the right arrow does the same, and the left arrow goes back to the device before. A jewel pressed opens its own device, and the knot pressed, or its stone, plays its flourish and its sound, and shows no card (her words, 5 December 2026: "remove the little popup card that appears on the screen when I click on the Nexus logo"); until 0.4 a card at the foot of the screen said the app's name and its meaning. A hand that drags the sphere turns it and opens nothing. With Motion: Still nothing lifts or sinks, a press turns the sphere at once, and the sphere no longer turns toward the pointer (until 0.2 it did). A finger that leaves the sphere to scroll the page lets it go (before, it was held as if still dragged, and kept drawing).

## Sound

Lares sounds as Ingenium sounds (the owner's words, 4 December 2026: "I want you to add the same sound and 3D animation from Ingenium for Nexus. I want full and exact parity."). `src/nxsound.js` is Ingenium's sound module (its R176) carried over whole: the same voices with the same names, the same level (0.55 unless changed), the same gaps between sounds, the same rules for when a sound may play, the same controls (On and Off, a volume named in words, More sound choices, Test the sounds) and the same panel of choices. Only the names of the places, its storage key (`nexus_sound_2`, kept on the device) and the keys it listens to are Lares' own. Each sound is made on the device as it plays; nothing is recorded or fetched. A browser lets no page sound before it has been touched, so the sound wakes at the first touch, click or key; on a touch screen also as the finger lifts, which is the moment a browser counts as the touch. Each time, until the sound runs, one silent sample is started inside the touch, which Safari and some tablets' browsers need. An iPhone or iPad set to silent keeps a web page's sounds silent; a page cannot wake a sound the device holds back.

The logo pressed, or the knot or its stone at the heart of the sphere, makes the sound Ingenium makes for its logo (Page set). On the sphere, as on Ingenium's 3D heads, the pointer ticks once as it comes onto the sphere and again on each jewel it comes onto (Key touch), and a press anywhere on the sphere taps (Key press). As Ingenium's logo does, the logo lifts a little under a mouse, sinks and draws in when pressed (in 0.08 seconds), and comes back in 0.35 seconds on Ingenium's own curve. Under a finger, a key goes down the moment it is touched and stays down at least 0.15 seconds, however quick the tap; the device answers too, where it can: the Lares app's own firm tap on an iPhone or an Android device, or a short pulse in a phone's browser that offers one to pages (the owner's words, 4 December 2026: "the buttons feel empty with no heavy press or sound").

Going through the door sounds Entering Lares (First light, unless another is chosen), as going through Ingenium's welcome door sounds; More sound choices offers it now that Lares has a door. The sound module plays it when the door goes within a second and a half of the press that crossed it; the vault's bolts take longer, so the door sounds it itself as it goes, and never twice. As in Ingenium, the door's raised keys make no key sound of their own.

## The name

Lares: the household's own. In Rome the Lares were the guardians of a household. Until 0.10 the app was called Nexus, and Display offered two other names for it, Arx and Lares; from 0.11 it has one name, Lares, the one its owner chose.

New in 0.11 (14 December 2026): Nexus is now called Lares, the household's own (the owner's words: "rename the Nexus app to "Lares" instead and remove the rename options from the display panel. Lares needs to replace the Nexus app name everywhere."). The name stands in the window, on the door, in the Guide, in the installers, in the file names and on the Releases page, and it is no longer a choice in Display or Settings. The Devices room gives its Latin name, Lares, to the app. Kept as they were, on purpose, so that the app already on a device updates in place and keeps its people, passkeys and choices: its id (`com.yannieforest.nexus`), the stores inside the page, the folder of its settings on a computer (Nexus, in Application Support on a Mac and in %APPDATA% on Windows) and the iPhone app's private address.

## Ownership

Lares belongs to its author alone. `LICENCE.txt` sets out the terms; `THIRD_PARTY_NOTICES.txt` lists the work of others it carries.
