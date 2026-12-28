# Changelog

All changes to the Printer Buddy web UI, newest first.

################################2026-12-28 intensivecarebear80 print/filament-check-review-2################################

## Filament check, preheat and History details: the second review

- **Filament check:** an MMU lane counts as loaded only when it says so: an AFC lane needs both `load` and `prep`, and a Happy Hare gate with status -1 ("unknown") gets a warning instead of "looks right". A lane that reports no filament type gets a warning too (its grams are still checked). The check uses the printer the dialog will print to, even if the page has moved to another printer meanwhile.
- **Preheat then print:** the Spoolman spool chosen in the dialog is set only once the printer has taken the preheat, so a refused preheat leaves the spool as it was.
- **Preheat and Alerts dialogs:** if you switch printer while one is loading, it doesn't open; if you switch while it's open, Save/Preheat stops and asks you to open it again, so settings never go to the wrong printer.
- **Stop / Close on the preheat bar** is aimed at the run shown (`?since=`), so it can't stop a newer preheat.
- **History details:** the print's details show at once, and the tool-change rows are added when that lookup answers; an answer for an earlier opening of the dialog is ignored.

*Why:* CodeRabbit's review of the upstream print-helpers PR.

Lines changed:
- `core/core.js` — 149–154, 167, 174, 176, 204, 207, 210, 214, 225 lane readiness, unknown type or status, the spool after the preheat, the dialog's printer
- `panels/control/thermals/thermals.js` — 114, 131, 140–142, 165, 205 the printer check around the Preheat and Alerts dialogs, Stop aimed at the run
- `panels/print/history/details.js` — 31, 38–40, 42–43, 45–50 show the details first, then the tool changes, for this opening only

################################end of entry################################

################################2026-12-27 intensivecarebear80 print/review-fixes################################

## Filament family match, preheat keeps the timelapse choice, no preheat while printing

From Sterling's review of the upstream PRs. The filament check compares types by family: "PLA+" and "PLA Matte" count as PLA, but a fibre fill doesn't ("PLA-CF", "PETG GF" are not plain PLA or PETG). "Preheat the chamber first" sends the dialog's timelapse choice. The Preheat chamber button and that option don't show while the printer is printing or paused. *Why:* review.

Lines changed:
- `core/core.js` — 125–133, 135–136, 202, 222 the filament family match; the timelapse choice; no preheat option while printing
- `panels/control/thermals/thermals.js` — 142–143 no Preheat button while printing

################################end of entry################################

################################2026-12-17 intensivecarebear80 print/preheat-start-finish-stop################################

## Chamber preheat: Start, When warm, Stop and Give up after

Thermals → Preheat chamber has Start, When warm and Stop commands and a Give up after time (minutes), saved per printer, with an explanation of why Start should return at once. While preheating, the button reads Stop when a stop command is set, and runs it. *Why:* so stopping a preheat actually stops the printer's heat-up.

Lines changed:
- `panels/control/thermals/thermals.js` — 117–125, 131–132, 153–154 the new fields and their explanation, send them, Stop runs the stop command

################################end of entry################################

################################2026-12-17 intensivecarebear80 cameras/picker-stack-back################################

## Camera picker back to the stack top left

This fork's camera picker goes back to the vertical stack of camera buttons (each camera, then Grid) top left under the fps readout, with the camera panel's Cameras edit button under it, in place of Sterling's single camera button and dropdown taken on 2026-12-02. Sterling's Stop on the overlay, the speed slider and answering the AI stay. *Why:* one tap to switch camera, as before.

Lines changed:
- `index.html` — 257–261, 263–269, 1170, 1172–1174, 1176, 1179–1181 the stacked picker's look and code, in place of the dropdown's
- `panels/camera/camera/camera.js`, `panels/camera/camera/camera.css` — the Cameras edit button under the picker again

################################end of entry################################

################################2026-12-09 intensivecarebear80 print/preheat-bed################################

## Bed temperature in the chamber preheat

Thermals → Preheat chamber adds a Bed temperature (empty leaves the bed to the macro), saved with the target and command; the bed is set to it before the macro runs. `{bed}` can be used in the command. The progress line shows the bed, and the print dialog's preheat option says the bed temperature too. *Why:* so a print after the preheat doesn't wait for a bed the macro ran hotter to cool down.

Lines changed:
- `panels/control/thermals/thermals.js` — 116, 118–121, 126–127, 142–143 the Bed field, what it does, send it, the bed on the progress line
- `core/core.js` — 192–193, 217 the print dialog's preheat option sends and shows the bed

################################end of entry################################

################################2026-12-08 intensivecarebear80 thermals/alert-per-filament################################

## Pick a filament for a temperature alert

Thermals → Alerts… adds a filament list after "only while printing" (any filament, the common types, and whatever the printer has loaded), enabled while that box is ticked. A rule with a filament only alerts while that filament is printing. *Why:* to set limits that only matter for one material.

Lines changed:
- `panels/control/thermals/thermals.js` — 12–13 `FILAMENTS`; 151–156 the filament list; 161 on each alert; 165–166 what it does; 171–175 enabled with "only while printing"; 186–188 save it
- `panels/control/thermals/thermals.css` — 69–70 its look

################################end of entry################################

################################2026-12-04 intensivecarebear80 mmu/grams-bar-colour################################

## The grams-left bar is coloured by how full the spool is

The bar under each MMU slot showing how much filament is left now goes from red (10 % or less) through yellow (50 %) to green (90 % or more), instead of the filament's colour, and no longer needs the outline added earlier today. *Why:* to see at a glance which spools are running low.

Lines changed:
- `panels/control/mmu/mmu.js` — 46–47 `_leftColor()`, red to green by how full; 61 colour each slot's bar with it
- `panels/control/mmu/mmu.css` — 28 the bar takes the colour from mmu.js (no outline)

################################end of entry################################

################################2026-12-04 intensivecarebear80 mmu/grams-bar-outline################################

## The grams-left bar shows for dark filaments

The bar under each MMU slot that shows how much filament is left is drawn in the filament's colour; it now has a light outline, so a black or very dark filament's bar still shows on a dark card. *Why:* with the U1's slots now showing grams from Spoolman, the bars of black spools were invisible.

Lines changed:
- `panels/control/mmu/mmu.css` — 28 outline the bar

################################end of entry################################

################################2026-12-03 intensivecarebear80 cameras/control-colours-follow-theme################################

## Camera button, camera list and Stop follow the theme again

Replaces the 2026-12-03 control-colours-over-themes change: a theme's own button colours (Vice Neon's neon buttons and its glowing highlight for the selected camera) now apply to the camera controls again. Without such a theme they keep their dark colours over the page's button colours and the light theme's hover. *Why:* the camera list should look like the rest of the theme, with its highlight.

Lines changed:
- `index.html` — 267–275 the camera controls' own colours, below a theme's

################################end of entry################################

################################2026-12-03 intensivecarebear80 cameras/control-colours-over-themes################################

## Camera button, camera list and Stop keep their colours under any theme

A theme's button colours (Vice Neon's neon buttons) were still drawn over the camera button, the camera list and the overlay's Stop, on the printer page and the dashboard. Those rules now outweigh any theme's button rules, on every page. *Why:* the camera list showed the theme's purple and pink buttons and Stop lost its red.

Lines changed:
- `index.html` — 267–276, 278 the camera controls' colours over the page's and themes' button colours

################################end of entry################################

################################2026-12-02 intensivecarebear80 cameras/sterling-picker-keep-speed################################

## Cameras: Sterling's camera button and Stop, keeping the speed slider and AI answer

Switches this fork to Sterling's camera picker (#25: one small camera button at the top right opening the camera list with Grid and Edit cameras…) and his overlay Stop code, in place of the fork's top-left camera stack, its separate Cameras edit button and its own Stop. The speed slider and answering the AI from its box stay. On the printer page the general button colours (and the light theme's hover colour) were drawn over the camera button, the camera list and Stop; those controls sit on the dark picture, so they now keep their own colours. *Why:* to follow Sterling's version and keep only what it doesn't have.

Lines changed:
- `index.html` — 257–259, 261–276 Sterling's camera button and list, and their colours on the printer page, Stop's too; 1175–1176, 1178–1198, 1200, 1203–1208 Sterling's camera list code; 1371–1394 Sterling's Stop, and the speed slider wired on its own; 1404 wire both; 1409 the speed slider in the overlay
- `panels/camera/camera/camera.js`, `panels/camera/camera/camera.css` — Sterling's versions (Edit cameras… in the camera list)

################################end of entry################################

################################2026-12-02 intensivecarebear80 cameras/stop-per-printer################################

## Camera overlay Stop: armed for one printer, and a one-second guard

Merges Sterling's camera overlay (#25) while keeping this fork's camera picker, speed slider and AI answer menu, and brings over its Stop fix: an armed Stop remembers its printer, switching the overlay to another printer disarms it, and a tap for a different printer arms Stop again instead of cancelling. A second tap within a second of arming is ignored, so a double tap can't cancel. *Why:* an armed Stop could cancel the next printer's print with one tap.

Lines changed:
- `index.html` — 1355–1356, 1358–1359 remember the printer Stop was armed for, and disarm; 1361–1363, 1366–1368 re-arm for another printer, ignore a tap under a second, cancel the armed printer; 1378 disarm when the overlay changes printer

################################end of entry################################

################################2026-12-01 intensivecarebear80 print/filament-check-preheat-alerts-toolchanges-sound-backgrounds################################

## Filament check, chamber preheat, temperature alerts, tool-change stats, a finish sound and backgrounds per tab or print state

- **Filament check before a print**: the Start this print dialog compares what the file needs from each tool (Moonraker's `filament_type`, `filament_weights`, `referenced_tools`) with what's loaded (MMU/AFC lanes matched by their T mapping, or the printer's per-nozzle materials) and the grams left on each spool. It lists each tool used and warns, in red, on a type mismatch ("slice says ASA, PLA is loaded"), too little filament or an empty lane; amber when a spool is tight (within 10 % + 5 g) or a tool has nothing reported.
- **Chamber preheat**: on printers with a chamber sensor, Thermals has a Preheat chamber button (target and the printer's own heat-up command, saved per printer; `{target}` in the command is replaced) and, while it runs, a progress bar from the starting temperature to the target with Stop waiting. The print dialog adds "Preheat the chamber to N°C first", which preheats and then starts the file.
- **Temperature alerts**: Thermals → Alerts… edits per-sensor limits (over / under, only while printing), sent through the Notifications settings; the page shows a message when one fires or a preheat is ready.
- **Tool-change stats**: the print status shows tool changes so far this print, the time in them and the purge; a print's History details add tool changes per tool, time in changes (average and longest) and purge.
- **Finish sound**: Settings → Theme → Sound when a print finishes: upload a sound to the box, Play, Delete, and an "on this device" switch; it plays when a print finishes (browsers only play sound once the page has been clicked).
- **Background per tab and per print state** (this device): Settings → Theme adds While printing and For a tab video links (same kinds of link as the background video, or `box` for the uploaded one). The open printer printing uses the "while printing" video, else the open tab's own, else the default.
- The page announces print events (`pb-printevent`) and tab changes (`pb-tabchange`) for extras, and exposes the page's tabs (`PB.pageTabs()`, `PB.pageTab()`) and printers (`window.pbPrinters()`).

*Why:* to catch the wrong or too-little filament before a print, warm an enclosure before printing, hear about hot drivers or a cooling chamber, tune tool-change purges, and make the dashboard your own.

Lines changed:
- `core/core.js` — 122–167 `filamentCheck()`; 191–196 preheat then print; 202, 207–208, 212–219 the check's box and the preheat option in the print dialog
- `core/builder.js` — 582 announce tab changes; 593 `PB.pageTabs()` and `PB.pageTab()`
- `core/extras/theme.js` — 30, 44–53, 55, 80–87 the background chosen by print state and tab, the finish sound; 125 the sound's name from the box; 148–154 the While printing, For a tab and sound rows; 292–331 their controls
- `index.html` — 1242 `window.pbPrinters()`; 1249–1252 announce print events, messages for temperature alerts and preheat
- `panels/control/thermals/thermals.js` — 24–27 the Preheat and Alerts buttons and the preheat bar; 103–177 the preheat dialog and progress, and the alerts dialog; 199 update the preheat bar; 246 remove the dialog with the panel
- `panels/control/thermals/thermals.css` — 51–68 their look
- `panels/print/status/status.js` — 41 the Tool changes row; 162–165 fill it
- `panels/print/history/details.js` — 37–46 a print's tool-change stats
- `styles/builder.css` — 369–370 the filament check's rows

################################end of entry################################

################################2026-12-01 intensivecarebear80 layout/sidebar-links################################

## Custom links in the side bar

The printer page's side bar can hold links to any web page, under the tabs: another printer's Fluidd, a wiki, a shop, anything. In Edit layout an **Add link** button asks for a name and a web address; clicking a link in Edit layout removes or edits it. Outside Edit layout a link opens its page in a new browser tab. Links are saved with the layout on the box, so every device sees them. Only http and https addresses are accepted (an address without one gets https://), so a link can't run script or open local files; up to 30 links. *Why:* quick access to the other sites used alongside Printer Buddy.

Lines changed:
- `core/builder.js` — 101–110 check addresses and ask for a link's name and address; 122–124 keep only valid links when the layout loads; 377–394 draw the links and the Add link button
- `styles/builder.css` — 61 the line between the tabs and the links
################################2026-12-03 intensivecarebear80 cameras/control-colours################################

## Camera button, camera list and Stop keep their colours on the printer page

On the printer page the page's general button colours (and the light theme's hover colour) were drawn over the camera button, the camera list from #25 and the overlay's Stop: the list showed light buttons with white text, and Stop lost its red. Those controls sit on the dark picture, so they now keep their own colours there. A theme's own button colours still apply to them (these rules don't use `!important`), so the camera list matches the theme. *Why:* the camera list was hard to read on the printer page.

Lines changed:
- `index.html` — 256–264 the camera controls' own colours on the printer page

################################end of entry################################

################################2026-12-02 sterling m control/cool-down-all-nozzles################################

## Cool down turns off every nozzle

The simple control view's "Cool down" preset now turns off every nozzle (`extruder`, `extruder1`…) and the bed, instead of only the nozzle in use; PLA, PETG and ABS still heat the nozzle in use. *Why:* on a printer with several nozzles, the others stayed hot after Cool down.

Lines changed:
- `index.html` — 1621–1623 Cool down sends a target of 0 to every nozzle

################################end of entry################################

################################2026-11-28 intensivecarebear80 control/active-nozzle################################

## Nozzle Set, Off and presets act on the nozzle in use

The simple control view's Nozzle "Set" and "Off" buttons and the temperature presets now set the active extruder, the nozzle the "Nozzle" reading shows, instead of always the first one. *Why:* with the core's `nozzle` now following the active extruder, the buttons had to match it; on a Snapmaker U1 printing with T3 they heated T0.

Lines changed:
- `index.html` — 1614–1615 `activeExt()`; 1616, 1618 Set and Off use it; 1622 presets use it

################################end of entry################################

################################2026-12-02 sterling m cameras/picker-stop-fixes################################

## Camera list fits the camera, and an armed Stop belongs to one printer

The camera list is limited to the room left in the camera and scrolls when it has more items than fit, so Grid and Edit cameras… can't be cut off on a small camera. An armed overlay Stop now remembers its printer: switching the overlay to another printer (Quick view or the printer page) clears it, and a tap for a different printer arms Stop again instead of cancelling. *Why:* review of the camera picker and overlay Stop; an armed Stop could cancel the next printer's print with one tap.

Lines changed:
- `index.html` — 251 the list scrolls; 1157 limit the list to the camera's height; 1340–1347 remember which printer Stop was armed for and re-arm for another; 1362 clear the arming when the overlay changes printer

################################end of entry################################

################################2026-11-29 sterling m cameras/picker-button################################

## Cameras: one small camera button opens the camera list

The row of camera buttons on a camera is replaced by a small camera button at the top right (next to full screen on the printer page) that opens a list of the printer's cameras and Grid; the camera panel's "Cameras" edit button is now the last item in that list ("Edit cameras…"), so on the printer page the button also shows for a printer with one camera or none. The list closes on a pick, a click outside it, or Escape. *Why:* the camera buttons and the edit button took up space on the picture; Fluidd and Mainsail also switch cameras from one small menu button.

Lines changed:
- `index.html` — 246–256 the camera button and its list; 1143–1177 build the list, open and close it, Edit cameras…
- `panels/camera/camera/camera.js` — 27–28 the panel lets the camera button offer Edit cameras… instead of adding its own button; 35 undo that when the panel is removed
- `panels/camera/camera/camera.css` — 18 the old edit button's styles removed

################################end of entry################################

################################2026-11-29 intensivecarebear80 cameras/overlay-chamber-stop################################

## Camera overlay: chamber temperature and Stop, and a plain camera on the printer page

The camera overlay shows the chamber temperature under Nozzle and Bed when the printer has a chamber sensor (the core's `chamber` / `chamber_target`). While printing or paused it has a small Stop button: the first tap arms it ("Tap again") for 4 s and a second tap cancels the print, but only once it has been armed for 1 s, so an accidental double tap can't cancel; there is no pop-up, which would drop you out of full screen. The printer page's camera card is now a plain camera, with the overlay only in full screen (the panels around it show the same things); Quick view keeps its overlay. *Why:* to see the chamber and stop a print from the camera in full screen without leaving it.

Lines changed:
- `index.html` — 202 the printer page's camera card without the overlay; 203–205 the Stop button, hidden when idle; 221 a hidden temperature row stays hidden; 1332–1353 the Chamber row, the Stop button and its arming; 1357–1358 wire Stop once and remember the printer; 1367–1368 show the chamber temperature

################################end of entry################################

################################2026-11-29 sterling m thermals/humidity-pressure-gas################################

## Thermals: humidity, pressure and gas under a sensor's temperature

A temperature sensor with a humidity, pressure or gas reading (AHT10/1x/2x/3x, BME280, HTU21D, SHT3x, SGP40…) now shows each one on its own small line under the temperature: humidity in %, pressure in hPa, and gas as a VOC index on an SGP40 or as a resistance (Ω, kΩ, MΩ) on the others. *Why:* Fluidd and Mainsail show these too, and Printer Buddy only showed the temperature.

Lines changed:
- `panels/control/thermals/thermals.js` — 36 format a resistance; 146–150 the extra lines under the temperature

################################end of entry################################

################################2026-11-29 intensivecarebear80 thermals/nozzle-0################################

## Thermals: "Nozzle 0" on printers with several nozzles

With more than one nozzle the first is named "Nozzle 0", in line with Nozzle 1, 2… and the T0, T1… tools; a printer with one nozzle still shows "Extruder". The rows follow the core's new order (nozzles, bed, chamber, other heaters, other sensors such as stepper drivers). *Why:* on a Snapmaker U1 the list read "Extruder, Heater Bed, Cavity, Nozzle 1, Nozzle 2, Nozzle 3".

Lines changed:
- `panels/control/thermals/thermals.js` — 36 the first nozzle's name; 106 know the sensor order before naming the graph's lines

################################end of entry################################

################################2026-11-29 intensivecarebear80 mmu/refill-undo-on-reject################################

## Auto-refill boxes go back to the printer's setting when it rejects a change

When the printer rejects an Auto-refill or Allow different colours change, both boxes now go back to what the firmware last reported, instead of keeping a setting the firmware didn't take. Each box is greyed out while its change is being sent, and Allow different colours stays enabled only while Auto-refill is actually on. To make that possible, the page's shared `gcode()` now resolves `true` when the printer accepted the script and `false` when it didn't (still showing why); callers that ignore the result behave as before. *Why:* a box showing Auto-refill on while the firmware had it off could start a print without refill (found by CodeRabbit).

Lines changed:
- `panels/control/mmu/mmu.js` — 161–178 disable while sending, and restore the firmware's values if the printer rejects the change

################################end of entry################################

################################2026-11-29 intensivecarebear80 camera/dashboard-plain-camera################################

## The dashboard's camera card is a plain camera

On the dashboard the camera card no longer draws the overlay (state, progress, time, temperatures, speed and Stop), because the dashboard's own panels already show all of it. Full screen keeps the overlay, as do Quick View and the other camera views. *Why:* the overlay covered most of the small camera card while repeating what's on screen next to it.

Lines changed:
- `index.html` — 202–203 hide the overlay on the dashboard's camera card unless it's full screen

################################end of entry################################

################################2026-11-29 intensivecarebear80 ai/answer-from-box################################

## Answer the AI from its red box

The label on the AI's red box on the printer page's camera (such as "warping 90%") can be clicked, or reached with the keyboard. It opens a small menu on the camera: **Yes, it's a problem**, **No, it's fine (false alarm)**, or **It's actually…** followed by spaghetti, warping, first layer, stringing, blob or other failure. During an alert the answer labels the alert's photo, the same as the alert's Yes/No buttons, so it trains the AI and counts toward how often it's right on your printers; otherwise the camera view is saved with that label, the same as "Save for AI…". The menu stays inside the camera, closes on Escape, a click outside it, or when the box goes away, and taps on it don't reach the camera's zoom or detection-area drawing. *Why:* to tell the AI what it's looking at without leaving the camera.

Lines changed:
- `index.html` — 327–337 the clickable label and the menu's look; 1846–1885 `openAIAsk()` and `closeAIAsk()`: the menu, its placement and sending the answer; 1895 close the menu when the box goes; 1903–1910 make the label a button and remember what the AI saw

################################end of entry################################

################################2026-11-29 intensivecarebear80 camera/edit-button-top-left################################

## The camera panel's Cameras button sits under the camera picker

The camera panel's **Cameras** (edit) button moves from the bottom right, where it covered the camera overlay, to the top left: under the fps readout, and under the camera picker when there is one. The page records the picker's height in `--pb-camsw-h` on the camera box, so the button follows it whatever the number of cameras. *Why:* at the bottom right it sat on top of the overlay's Stop button.

Lines changed:
- `index.html` — 1155–1160 clear `--pb-camsw-h` when there's no picker; set it from the picker's height as it changes
- `panels/camera/camera/camera.css` — 19–20 the button's new place

################################end of entry################################

################################2026-11-29 intensivecarebear80 camera/picker-vertical################################

## The camera picker stacks top left, under the fps readout

With two or more cameras, the camera buttons (each camera's name and Grid) now sit in a vertical stack at the top left of the camera, just under the fps readout, on the printer page, in full screen and in Quick View (at the very top left on the control page, where the fps readout is elsewhere). Their position is fixed with `!important`, so they no longer end up over the camera overlay at the bottom. *Why:* at the bottom they covered the overlay's print progress.

Lines changed:
- `index.html` — 263–267 the stack's position and layout

################################end of entry################################

################################2026-11-29 intensivecarebear80 camera/overlay-speed-stop################################

## Speed slider and Stop on the camera overlay

While a print runs, the camera overlay (page camera, full screen and Quick View) has a **Speed** slider, 50–200% in 5% steps with the value shown beside it, and a red **Stop** button. The slider follows the printer's current speed and sets it with M220 when released (Klipper printers only; hidden for Bambu and Elegoo). Stop cancels the print after a second tap within 4 seconds, confirmed inside the overlay so full screen isn't lost to a pop-up. Taps and drags on them don't reach the camera's zoom or detection-area handling. *Why:* to slow a print down or stop it while watching the camera, without leaving it.

Lines changed:
- `index.html` — 202–213 hide them when idle and their look, larger in full screen; 1312–1313 the slider and button; 1314–1341 `wireCamOverlay()`: the slider sends M220, two-tap Stop sends cancel; 1345–1346 wire them once and remember the overlay's printer; 1359–1364 keep the slider on the printer's speed

################################end of entry################################

################################2026-11-29 intensivecarebear80 camera/overlay-chamber################################

## Chamber temperature on the camera overlay

The camera overlay's temperatures now include **Chamber** under Nozzle and Bed when the printer has a chamber sensor (on a Snapmaker U1, its cavity sensor), with its target when the chamber is heated or fan-controlled. Printers without one show Nozzle and Bed as before. Needs the printer-buddy change "The printer view includes the chamber temperature". *Why:* to see the enclosure temperature on the camera while printing.

Lines changed:
- `index.html` — 219–220 hide the row when there's no sensor and keep the labels lined up when it shows; 238 the same on narrow screens; 1299 the Chamber row; 1313–1315 fill it in

################################end of entry################################

################################2026-11-28 intensivecarebear80 themes/background-video-clean################################

## Background video replaces the theme's animated background

With a background video on, the theme's own animated layers (such as Vice Neon's floating bubbles, or an imported theme's overlay) are switched off, so the video shows on its own instead of with the old background drawn over it. Turning the video off brings them back. *Why:* the theme's layers sat above the video.

Lines changed:
- `core/extras/extras.css` — 69–71 hide the page's `::before`/`::after` layers and animations while a video plays

################################end of entry################################

################################2026-11-28 intensivecarebear80 themes/background-video-any################################

## Background video: Vimeo, video files, other sites, and uploads

Besides YouTube videos and playlists, the background video now plays: a Vimeo video (in Vimeo's muted, looping background mode, private links with their hash included); a link to a video file (MP4, WebM, Ogg, MOV, M4V, or HLS `.m3u8` where the browser plays it) online or on your network, in a muted, looping, cropped-to-fill `<video>`; the file uploaded to the box; or any other http(s) page, such as another site's embed link, in a sandboxed frame that can't navigate, open popups or submit forms. "Or a video file" uploads a video from this device to the box with a progress readout ("Upload from this device…"), "Use it" switches this device to the uploaded file and "Delete" removes it from the box. Each device still picks its own background. `javascript:`, `file:` and other non-web links are refused. *Why:* to play any video, online or on your own network, not just YouTube.

Lines changed:
- `core/extras/theme.js` — 19–69 recognise the link (YouTube, Vimeo, video file, the box's upload, other pages) and build the matching player; 107 read the box's upload at load; 125–129 the link row, upload row and note; 225–262 Use, Off, upload with progress, Use it and Delete
- `core/extras/extras.css` — 65 a video file fills the window

################################end of entry################################

################################2026-11-28 intensivecarebear80 themes/background-video-playlist################################

## Background video: YouTube playlists too

The background video box also takes a playlist link (`…/playlist?list=…`, including YouTube Music playlists) and plays the whole playlist muted, looping back to the start; a video link that carries a playlist (`watch?v=…&list=…`) starts at that video and plays on through the list. Only youtube.com, youtu.be and youtube-nocookie.com links are read, plus a bare video ID. *Why:* to play several trailers or clips in turn behind the dashboard.

Lines changed:
- `core/extras/theme.js` — 20–27 read a video and/or playlist from the link; 31 key the layer on both; 37–39 embed a playlist (`videoseries?list=` or `<video>?list=`) or a single looped video; the link field, message and note mention playlists

################################end of entry################################

################################2026-11-28 intensivecarebear80 themes/background-video################################

## Settings → Theme: a YouTube video as the background

"Background video" takes a YouTube link (watch, youtu.be, shorts, live or embed links, or a bare video ID) and plays that video muted and looped behind the dashboard through YouTube's privacy-enhanced player (`youtube-nocookie.com`), cropped to cover the window. "Video dimming" (0 to 90%, 40% to start) darkens it for readability, and "Off" removes it. While it plays, the page and theme backgrounds are made transparent so it shows through; panels, overlays and the theme's other styles stay. It's saved on this device only. *Why:* a moving background (for example a game trailer) without packaging a video file in a theme.

Lines changed:
- `core/extras/theme.js` — 19–37 read the link, build and dim the video layer, apply it at load; 93–189 the link row, dimming slider and note; 190–198 Use, Off and the slider
- `core/extras/extras.css` — 62–67 the link field, the full-window video layer and its dimming, and transparent page backgrounds while it plays

################################end of entry################################

################################2026-11-28 intensivecarebear80 control/active-nozzle################################

## Nozzle Set, Off and presets act on the nozzle in use

The simple control view's Nozzle "Set" and "Off" buttons and the temperature presets now set the active extruder, the nozzle the "Nozzle" reading shows, instead of always the first one. *Why:* with the core's `nozzle` now following the active extruder, the buttons had to match it; on a Snapmaker U1 printing with T3 they heated T0.

Lines changed:
- `index.html` — 1550–1551 `activeExt()`; 1552, 1554 Set and Off use it; 1558 presets use it

################################end of entry################################

################################2026-11-28 intensivecarebear80 thermals/nozzle-0################################

## Thermals: "Nozzle 0" on printers with several nozzles

With more than one nozzle the first is named "Nozzle 0", in line with Nozzle 1, 2… and the T0, T1… tools; a printer with one nozzle still shows "Extruder". The rows follow the core's new order (nozzles, bed, chamber, other heaters, other sensors such as stepper drivers). *Why:* on a Snapmaker U1 the list read "Extruder, Heater Bed, Cavity, Nozzle 1, Nozzle 2, Nozzle 3".

Lines changed:
- `panels/control/thermals/thermals.js` — 36–37 the first nozzle's name; 107 know the sensor order before naming the graph's lines

################################end of entry################################

################################2026-11-28 intensivecarebear80 tool/hide-virtual-tools################################

## Tool panel: hide the virtual tools

A "Hide virtual" button in the Tool panel's title strip hides the virtual tool buttons, the `T<n>` macros numbered past the printer's physical extruders (T4 to T31 on a Snapmaker U1), leaving the physical toolheads; it then reads "Show virtual" to bring them back. Only the buttons are hidden, on this device (saved in the browser): the tools stay set up in Klipper and still work from G-code, macros and the slicer. The button only shows when there are virtual tools, and never for a real toolchanger. *Why:* on the U1 the 28 virtual tools crowd out the four real ones.

Lines changed:
- `panels/control/tool/tool.js` — 46 the button; 149–151 remember the choice and redraw on click; 245 the tool list can be filtered; 248–252 find the virtual tools, set the button, filter
- `panels/control/tool/tool.css` — 83 hide the button when unused; 135 style it like Motors off

################################end of entry################################

################################2026-11-28 intensivecarebear80 themes/custom-logo################################

## Settings → Theme: your own logo

A "Your own logo" row with "Choose a picture…" uploads a picture from this device (PNG, JPEG, GIF, WebP or SVG, up to 5 MB) as the logo on every device, and "Remove" takes it off again. Your logo shows instead of any theme's logo, in the top bar and behind the dashboard when that's ticked, and stays when you pick or import another theme. *Why:* a logo of your own without packaging a theme. Needs the core's `/api/ui/logo`.

Lines changed:
- `core/extras/theme.js` — 14 `mine`, your logo; 42 the logo to show is yours, else the theme's; 46–53 use it; 56 read it with the theme; 69–71 the logo row; 142–166 upload and remove it

################################end of entry################################

################################2026-11-28 intensivecarebear80 themes/fluidd-import-logo################################

## Settings → Theme: the Fluidd/Mainsail import leaves the logo out unless asked

An "Include its logo" tick box, unticked by default, sits next to Import; the import only copies the theme's logo picture when it's ticked. *Why:* the logo in a printer's Fluidd folder is usually Fluidd's or the printer maker's, and looked wrong next to Printer Buddy's name.

Lines changed:
- `core/extras/theme.js` — 65–66 the tick box; 126 send it with the import

################################end of entry################################

################################2026-11-28 intensivecarebear80 themes/fluidd-import################################

## Settings → Theme: import the theme from a printer's Fluidd or Mainsail

Under the theme list, "Or use the theme from a printer's Fluidd / Mainsail on <printer>" with an Import button (Klipper printers only) asks the box to import and translate that printer's theme, then applies it on every device, switches to its dark or light mode, and says what came across: how many page backgrounds, overlays, animations, panel and bar styles, button styles, title styles and fonts were kept, how many files were copied and how many rules were left out. The "Using …" line shows the imported theme's name. *Why:* reuse a Fluidd or Mainsail theme without packaging it for the theme list. Needs the core's `/api/printers/{id}/theme/import`.

Lines changed:
- `core/extras/theme.js` — 63–66 the import row and its report line; 77 the "Using …" line uses the theme's name; 107–136 list printers, import, apply and report
- `core/extras/extras.css` — 58–59 the import row's styles

################################end of entry################################

################################2026-11-28 intensivecarebear80 release/fork-publishes-itself################################

## A fork publishes its UI builds to its own releases

The release workflow publishes into the main Printer Buddy repo with `MAIN_REPO_TOKEN` only when it runs in `printer-buddy/print-buddy-ui`; in a fork it publishes to the fork's own releases with the workflow's built-in token, so a fork needs no secrets. *Why:* a Printer Buddy box can now take its UI from a fork's releases (`PB_UI_REPO` in the core), so a fork can run its own UI changes.

Lines changed:
- `.github/workflows/release.yml` — 51–53 `MAIN_REPO` and `GH_TOKEN` depend on which repo the workflow runs in

################################end of entry################################

################################2026-11-28 intensivecarebear80 mmu/u1-auto-refill################################

## MMU / AMS on a Snapmaker U1: Auto-refill switches instead of "Runout to"

On a Snapmaker U1, a lane's menu now shows an "Auto-refill" tick box and an "Allow different colours" tick box (greyed out while Auto-refill is off) in place of the "Runout to" menu. They show the firmware's current setting and change it with `SET_PRINT_PREFERENCES AUTO_REPLENISH_FILAMENT` and `REPLENISH_IGNORE_COLOR`; the setting is the same for every lane. Other AFC printers keep "Runout to". *Why:* the U1's AFC Lite has no `SET_RUNOUT`, so picking a lane under "Runout to" did nothing; the U1 instead switches to another toolhead loaded with the same filament.

Lines changed:
- `panels/control/mmu/mmu.js` — 81–83 the Auto-refill tick boxes when the printer reports `refill`, otherwise "Runout to"; 161–163 send the setting when a tick box changes

################################end of entry################################

################################2026-11-26 sterling m cameras/overlay-see-through################################

## Settings → Theme: how see-through the camera overlay is

A "Camera overlay see-through" slider (0 to 100%) under the themes sets how much of the camera picture shows through the camera overlay bar and the camera switcher, on the printer page and in Quick View. It's saved on this device and applies as it moves; it starts at 18%, the same as before. *Why:* the dark bar can cover the part of the print you want to watch.

Lines changed:
- `index.html` — 200, 242 the overlay and switcher backgrounds use the setting
- `core/extras/theme.js` — 16–18 read and apply the setting at load; 64 the slider; 67–70 save and apply it as it moves
- `core/extras/extras.css` — 58–59 the slider's layout

################################end of entry################################

################################2026-11-26 sterling m themes/list################################

## Settings → Theme: pick a theme from the theme list

The "Theme from Fluidd or Mainsail" box is replaced by a grid of the themes in the theme list (loaded when it scrolls into view, with a "Try again" button if loading fails), each a card with its preview picture or colour swatch, name and author. Clicking a card applies that theme to every device, and switches this device to its dark or light mode if the theme sets one; the picked card is outlined. A theme now also sets every colour (separately for dark and light), a text font and a monospace font, and its own `theme.css`. The text under the grid says which theme is in use, including a Fluidd or Mainsail theme copied before, and "Back to Printer Buddy's own look" and the background-logo tick box stay. *Why:* anyone can add a theme to the list with a pull request, and a theme can restyle all of Printer Buddy.

Lines changed:
- `core/extras/theme.js` — 13–17 drop the copy box's part names, add the theme's stylesheet link; 26–39 apply the theme's colours, fonts and stylesheet; 54–99 the theme grid with "Try again" after a failed load (73–78), picking a theme and the "in use" text, replacing the copy box
- `core/extras/extras.css` — 58–66 theme card styles, replacing the copy box's
- `panels/settings/settings.js` — 53 the Theme panel's description
- `core/extras/README.txt` — 9 what theme.js does

################################end of entry################################

################################2026-11-26 sterling m cameras/overlay-bar################################

## Camera overlay: a full-width bar, always on

The camera overlay is now a bar across the bottom of the camera instead of a small card, and it shows on the printer page camera (normal and full screen) and in Quick View whenever the camera picture is showing, not only in full screen while printing. When not printing it's a small pill in the bottom-left with the printer's state and nozzle and bed temperatures with their targets; while printing or paused it's the full-width bar, which adds a big percent, time left, the layer, a progress bar, elapsed time, the estimated finish time, and the gcode thumbnail with the printer name. It's larger in full screen; on screens up to 760px wide it's two short rows (state, percent and temperatures; then time left, layer and the progress bar) without the thumbnail, name, elapsed and finish time, so it fits a phone's camera. The multi-camera switcher now works like the camera card's Cameras button: hidden until the mouse is over the camera (or a switcher button has focus) and drawn above the overlay, so the overlay never moves for it; on touch screens it's shown at 80% at the top centre of the camera, clear of the overlay. *Why:* the card squeezed every stat onto one small line of text, and it was only visible in full screen and Quick View during a print.

Lines changed:
- `index.html` — 199–230 the bar's style (replacing the card's), shown in every view, a pill with the print-only parts hidden when not printing; 231–241 the compact phone layout; 242–245 the camera switcher shows on hover, above the overlay, and at the top centre on touch screens; 589, 757 the printer page and Quick View overlays start empty; 1294–1322 add `CAM_OVL`, and `setCamOverlay` shows the bar while the camera picture shows and fills the print parts only while printing or paused; 1337, 1397 pass whether the camera picture shows

################################end of entry################################

################################2026-11-25 sterling m security/box-id################################

## Show the box ID in the Printer Buddy menu, and why share links don't work from outside

The Printer Buddy menu (the three-lines button on the printers page) has a **Box ID** section under Updates showing this box's share ID, the number to use with `/register` in the Printer Buddy Discord. *Why:* registering a box needs its ID, and it wasn't shown anywhere in the UI.

The Share window shows a line in orange when Printer Buddy can't run the share tunnel, with the reason from the share server (for example that another box on the network is already sharing, and how to register this box) or that Remote access isn't finished. It checks again 8 seconds after a link is made, and only the answer to the newest load is used, so an older answer arriving late can't bring back a revoked link or show another printer's list. *Why:* a refused tunnel only showed in Printer Buddy's log, so share links just didn't work with no explanation.

Lines changed:
- `core/extras/system-drawer.js` — 126–127 add the Box ID section to the menu; 129 fill it from `/api/share/user-id`
- `index.html` — 674 add the share warning line; 1661 add `shareLoad`; 1664–1668 fill it from the share list's `tunnel_error`, using only the answer to the newest load; 1690 check again after a link is made

################################end of entry################################

################################2026-11-24 sterling m ai/photos################################

## AI photos: set how many to keep

The AI panel's "Photos for AI" box has a "Keep this many photos" number box (10 to 500) that saves with the other AI settings, and the empty-list text says photos are only collected while sending photos to the Printer Buddy project is on. *Why:* photos are now only kept while sharing is on, and the number kept is a setting instead of a fixed 500.

Lines changed:
- `index.html` — 490 add the `ai_keep` number box; 1965 reword the "No photos yet" text; 2007 fill it from the AI settings; 2021 send it when the AI settings are saved

################################end of entry################################

################################2026-11-24 sterling m cameras/screen################################

## Iframe cameras show the printer's page, like Fluidd

A camera with `service: iframe` (such as ZMOD's or Snapmaker U1 Extended firmware's touchscreen) now shows its `stream_url` page in an iframe in the quick view, the printer page and its full screen, and the Control page camera, the same way Fluidd shows it, so the printer's own page handles the picture and touches. Overview cards keep their snapshots. The page loads straight from the printer, so it shows only where the browser can reach the printer. The iframe is removed while its picture is hidden (printer offline, grid view, quick view closed) or the tab is in the background, and a WebRTC video is stopped before the iframe shows. *Why:* touches on ZMOD's screen worked in Fluidd but not in Printer Buddy.

Lines changed:
- `index.html` — 264 add the `.pb-camframe` overlay style; 1028 in `camTick`, remove iframes whose picture is hidden; 1044–1051 show an iframe camera's page in big views instead of the picture, stopping WebRTC first

################################end of entry################################

################################2026-11-24 sterling m mmu/lane-actions################################

## MMU card: per-lane actions like Fluidd and Mainsail

Clicking a lane or gate on the MMU card now opens a menu for that lane instead of loading it straight away. AFC lanes get Load or Unload (`CHANGE_TOOL` / `TOOL_UNLOAD LANE=`), Eject (`LANE_UNLOAD LANE=`, also on an empty lane when prep is detected), a Tool picker (`SET_MAP`), a Runout-to picker (`SET_RUNOUT`) and Edit filament (colour, material, weight, sending only what changed with `SET_COLOR` / `SET_MATERIAL` / `SET_WEIGHT`). Happy Hare gates get Select, Preload, Eject, Change tool (`MMU_SELECT` / `MMU_PRELOAD` / `MMU_EJECT` / `MMU_CHANGE_TOOL GATE=`) and Edit gate (name, material, colour, temperature, available, as one `MMU_GATE_MAP GATE=… QUIET=1`). The Happy Hare footer now has Load and Unload (`MMU_LOAD` / `MMU_UNLOAD`, instead of `MMU_EJECT`) and Select bypass when the unit has one. Actions are greyed out by the same rules as Fluidd and Mainsail (while printing, lane not ready, already selected, no crossload), filament moves still ask to confirm, and every motion command re-checks the printer isn't printing or paused before it's sent. Values in commands are always double-quoted with backslashes escaped, so a name like `O'Reilly` doesn't make Klipper reject the command. Saving the edit form sends a colour only if the colour picker was touched, so editing just the material or weight of a lane with no colour doesn't turn it grey. Switching to another printer closes the menu and editor, so a Save can't write one printer's gate data to another. While the editor is open the card still redraws on each update, keeping only the fields that were edited and the focus (untouched fields show the printer's latest values, so a Save can't send back a stale material or name). *Why:* the card could only load a slot and unload; per-lane control needed Fluidd or Mainsail.

Lines changed:
- `panels/control/mmu/mmu.js` — 45–46 add `_q` (quotes values with spaces for Klipper, strips comment characters) and `_hex`; 47–48 panel description; 52–66 lanes open the menu (no longer disabled when empty), selected lane outlined; 67–100 add `menu()` with the AFC and Happy Hare actions and edit forms; 101–135 add `act()` sending the commands; 136–161 `draw()` adds the menu, the Happy Hare footer buttons and their handlers; 164–165 skip redraws while editing
- `panels/control/mmu/mmu.css` — 32–42 styles for the selected lane, the menu, its rows and the edit form
- `panels/control/mmu/mmu.js`, review fixes — 44–45 `_q` always quotes and escapes backslashes; 54 add `busyNow`; 104, 159–162 re-check `busyNow()` before sending motion commands; 114, 130 send the colour only when touched; 156 mark every edit field as touched on input or change; 164–177 add `redrawKeepingForm`, restoring only touched fields; 179 `open()` clears the selected lane and editor; 180–187 `update()` redraws while editing via `redrawKeepingForm`

################################end of entry################################

################################2026-11-23 sterling m cameras/overlay-card################################

## Print info card over the camera in full screen and Quick View

Full-screening the printer-page camera, or opening Quick View, now overlays a card in the bottom-left with the gcode thumbnail, printer name, progress %, layer, time left and nozzle/bed temps — so the print stats stay visible when the rest of the page is hidden. It shows only while printing or paused. *Why:* full screen left just the video with no stats.

Lines changed:
- `index.html` — 550, 717 add the `.cam-ovl` card to the page and Quick View cameras; 199–207 its style (shown only in `#pgCam:fullscreen` or the Quick View; 202 shifts it to the right when the multi-camera switcher shares the bottom-left); 188 pins the camera FPS badge top-left; 1245 add `setCamOverlay` (gcode thumbnail via `/api/printers/<id>/thumbnail`, retried after a failed load; name, %/layer/time/temps); 1274, 1334 populate it each render

################################end of entry################################

################################2026-11-23 sterling m overview/layer################################

## Show the current layer on the printers overview

A printing card on the printers overview now shows `Layer <n> / <total>` next to the status/filename, using the layer Printer Buddy already reports (from `SET_PRINT_STATS_INFO` or derived from Z height). *Why:* the overview showed progress percent but not which layer the print was on.

Lines changed:
- `index.html` — 856–858 append `Layer n / total` to a printing card's status line when the layer is known

################################end of entry################################

################################2026-11-23 sterling m cameras/snapshot-per-layer################################

## Refresh overview camera thumbnails once per layer

On the multi-printer overview, a printing card's camera snapshot now refreshes when the print's layer advances instead of every 5 seconds, with a 45s fallback for idle prints or files with no layer info. *Why:* a timed snapshot caught the toolhead at a random spot each time so the thumbnails jumped around; layers change at a repeatable toolhead position, so a per-layer frame looks calm and also cuts the snapshot load.

Lines changed:
- `index.html` — 1041–1050 refresh an overview card's snapshot on `p.layer` change (with a 45s idle fallback and an immediate first frame); the focused "big" view keeps its timed refresh

################################end of entry################################

################################2026-11-23 sterling m thermals/flame-colour################################

## Tint each extruder flame with its loaded filament's colour

On a printer with an MMU/AFC, each extruder row's flame icon on the Thermals panel takes the colour of the filament loaded in that nozzle, so a loaded red PLA shows a red flame. On a multi-nozzle toolchanger each nozzle is matched to the lane loaded into it (via the lane's `extruder`/`tool_loaded` from core); it falls back to the one active slot for a single nozzle, and to the usual orange when nothing is loaded or there's no MMU. *Why:* the flame was always orange and gave no hint of what's loaded. (A U1/AFC user's idea.)

Lines changed:
- `panels/control/thermals/thermals.js` — 44–49 add `loadedColor` (the colour of the lane loaded into a given extruder, with a single-nozzle fallback); 147 tint every `extruder*` flame with it each tick (DOM property; falls back to the palette colour)

################################end of entry################################

################################2026-11-23 sterling m mmu/spool-art################################

## Draw the MMU/AMS slots as real filament spools

Each slot now renders an SVG filament spool — a translucent flange with a spoke hub and the filament wound as a ring in the slot colour that recedes toward the hub as the slot empties — in place of the flat gradient dot. Applies to every MMU/AMS type (AFC, Happy Hare, CFS, Bambu AMS); an empty slot shows a bare spool. *Why:* the flat dot didn't read as filament or show how full a slot is at a glance.

Lines changed:
- `panels/control/mmu/mmu.js` — 12–41 add `_spool` (the filament-spool SVG) with small colour helpers `_px`/`_mix`; 59 render it per slot in place of the flat `<span class="pb-mmu-spool">`
- `panels/control/mmu/mmu.css` — 22 size the spool SVG (replaces the flat-circle `.pb-mmu-spool` background/border rules)

################################end of entry################################

################################2026-11-21 sterling m mmu/spool-look################################

## Nicer filament spools and a remaining bar

The MMU/AMS slots now show a bigger reel-style spool (filament colour wound on a hub) and a full-width remaining bar in the filament colour, labelled with the grams left (when the printer reports a weight, e.g. AFC) and the percent, instead of a flat 30px dot and a thin grey line. Applies to every MMU type (AFC, Happy Hare, CFS, Bambu AMS). *Why:* the slots were small and plain; a roll graphic + grams/percent reads at a glance.

Lines changed:
- `panels/control/mmu/mmu.css` — 22–24 reel-style spool (52px, radial gradient hub/filament/rim); 25 empty-slot spool; 28–29 full-width remaining bar filled in the filament colour; 30 add the `.pb-mmu-pct` label
- `panels/control/mmu/mmu.js` — 21–23 label the bar with the grams left (when known) and the percent remaining

################################end of entry################################

################################2026-11-21 sterling m theme/logo-background################################

## Show the logo faintly behind the dashboard

A per-device "Show the logo faintly behind the dashboard" toggle in the theme settings renders the configured logo as a faint centered watermark, like Fluidd's "Show logo on background". *Why:* Printer Buddy only used the copied logo in the header; the watermark is a Fluidd setting (not custom.css), so copying a theme never brought it across.

Lines changed:
- `core/extras/theme.js` — 17 read the `pb-logobg` device flag; 41–45 render/remove a `.pb-bglogo` element using `theme.logo`; 58, 60 add the toggle to the theme panel and persist it
- `core/extras/extras.css` — 52 add the `.pb-bglogo` watermark style (fixed, faint, centered, behind panels)

################################end of entry################################

################################2026-11-21 sterling m machine/other-files################################

## Add an "Other files" panel (logs, docs, config examples)

A new read-only file browser for the logs, docs and config-examples roots, like Fluidd's "Other Files"; it reuses the Config panel's browser (list, preview, download) and shows on the Configure page under Config files. It carries the two hidden file `<input>`s and the `data-drop` mark the shared config actions (`PB.parts.cfgActions`) expect, since building the panel without them threw and blanked the dashboard. *Why:* those roots could only be reached piecemeal (logs via Print → Files, docs/examples via Config files), not in one place.

Lines changed:
- `panels/machine/otherfiles/otherfiles.js` — new: the "Other files" panel (roots logs/docs/config_examples, read-only, reusing `PB.parts.cfg*`); 27 `data-drop` on `.pb-cwrap`; 28 the hidden `data-u="files"`/`data-u="dir"` file inputs
- `panels/machine/config/browse.js` — 14 add `logs: "Logs"` to the shared `ROOTS` labels
- `core/builder.js` — 49 add the panel to the default Configure page (second row)
- `index.html` — load `otherfiles.js`

################################end of entry################################

################################2026-11-21 sterling m ui/firmware-restart################################

## Add Firmware Restart to the Klippy-disconnected card

The "Klippy: disconnected" error card now offers Firmware Restart alongside Restart Klipper, like the other Klippy error states. *Why:* the disconnected state only showed Restart Klipper, so Firmware Restart was missing there.

Lines changed:
- `core/extras/error-card.js` — 52 add the `data-k="fw"` Firmware Restart button to the `disconnected` branch (handler already wired)

################################end of entry################################

################################2026-11-21 sterling m ui/dropdowns################################

## Theme the dropdowns that weren't styled

Added a base `select` style so dropdowns outside a specially-styled toolbar (e.g. the Config files folder picker) use the theme colours instead of the browser's white default. *Why:* only container-scoped `select` rules existed, so any other `<select>` rendered white with invisible text in the dark theme.

Lines changed:
- `index.html` — 92–93 add base `select` and `select option` theming (`background: var(--card)`, `color: var(--text)`)

################################end of entry################################

################################2026-11-21 sterling m mmu/spacing################################

## MMU: more room per filament slot

Widened the filament-slot tiles and gave them more padding so the slots (e.g. the U1's four nozzles) aren't squished together. *Why:* at `minmax(64px)` with tight padding the slots were cramped.

Lines changed:
- `panels/control/mmu/mmu.css` — 16 widen the slot grid to `minmax(88px, 1fr)` and gap 6→8; 17 pad each slot `12px 8px 10px` and gap 3→6

################################end of entry################################

################################2026-11-21 sterling m cameras/webrtc################################

## Live WebRTC cameras on the local network

A WebRTC camera (go2rtc, camera-streamer or MediaMTX) now plays live when you're on the same network, instead of only showing snapshots; it falls back to snapshots on any failure, including over a share link. The signalling goes to Printer Buddy (same origin) rather than straight to the camera, since the camera sends no CORS header. Zoom/pan scales the video the same as an MJPEG picture, the video doesn't cover the full-screen button and FPS badge, and the camera tick calls the player through `window.PB?.` so it can't throw before `PB` exists. *Why:* the camera editor offered WebRTC but the viewer never rendered it.

Lines changed:
- `core/extras/webrtc.js` — 1–172 new: `PB.webrtc` with the three handshakes (go2rtc WebSocket, camera-streamer POST, MediaMTX WHEP), overlaying a `<video>` on the camera and tearing it down on failure
- `index.html` — 251 add the `.pb-camvid` overlay style; 1012, 1016 stop/prune WebRTC videos each tick; 1026–1030 play WebRTC for a `webrtc`-mode camera, else the snapshot path; 2078 load `webrtc.js`
- `core/extras/webrtc.js`, follow-ups — 20 `go2rtc` takes a ready WebSocket URL; 48 `camerastreamer` posts to a given URL; 76 `mediamtx` builds its WHEP/session URLs from the proxy base and uses the rewritten `Location`; 136–157 `play` points every service at `/api/printers/<id>/webrtc…` (go2rtc at `/webrtc-ws`)
- `index.html`, follow-ups — 251 drop `z-index: 1` from the `.pb-camvid` rule; 1014, 1018, 1030, 1032 call the WebRTC player through `window.PB?.`
- `core/extras/camzoom.js` — 37–38 in `apply()`, mirror the zoom `scale`/`translate` onto the `.pb-camvid` video overlay when one is present (cleared on reset via the same path)

################################end of entry################################

################################2026-11-20 sterling m security/ai################################

## Security: remove the dead push-notification control

The share chat options no longer offer "Notify me with a push", and the section is now just "Blocked words". *Why:* chat and flags no longer leave the box, so that control did nothing.

Lines changed:
- `index.html` — 669 drop the push `<select>` and its hint and rename the section to "Blocked words"; 1597, 1601 stop reading/sending the `alert` setting

## AI: detection-area hint, pause-pending note, drop "as crack"

Nudges you to draw a detection area (the AI reads a cropped print far better), shows when an alert is waiting to confirm an auto-pause, and drops the retired "crack" label. *Why:* a whole-picture view reads small prints weakly; an alert that may still auto-pause wasn't shown; "crack" is no longer collected.

Lines changed:
- `index.html` — 108–109 add the `.ai-hint` styles; 555 reword the "Detection area" tooltip; 560 remove "as crack" from Save-for-AI; 566 add the hint banner; 1749–1752 add the ask-for-an-area logic; 1771–1773 reword the alert note for `pause_pending`

################################end of entry################################
