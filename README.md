# Golden Minutes

A first aid game: walk a neighbourhood, spot people in distress on a minimap, and help them before it is too late.

**Event:** Game for Good 2026 (CMRIT x Intel). **Track:** 3, Humanity XP: Open Innovation (healthcare).
**Deadline:** 15 December 2026, 12:00 PM IST.
**Hosted / Local Modes:** Deploy `web/` statically (`vercel.json` -> `outputDirectory: "web"`) for Space-bar CPR, or launch locally via `run.bat` for real-time Intel OpenVINO webcam CPR tracking.

---

## 1. What was built (step by step)

All paths are relative to the project root `golden-minutes/`.

1. **Read the plan** (`Idea-GameForGood.pdf`) and the laptop spec (IdeaPad Slim 3 15IRH10, Core i5-13420H, 16 GB RAM, Intel UHD Graphics, Windows 11 64-bit). That CPU has no NPU, so on this laptop the device will be **GPU, or CPU as fallback**.
2. **Read the frontend design guidance**, then chose a look: a muted paper map, a dark navy interface and one signal red for distress. No external fonts or libraries, so the local version works offline.
3. **Created the folder structure** exactly as in the plan, plus a few extra files (listed in section 2).
4. **`web/levels.js`**: all five emergencies as data (Collapse, Choking, Heavy bleeding, Burn, Low blood sugar), the trap objects, the crowd's bad advice, and a one-line explanation for every wrong choice.
5. **`web/world.js`**: the 960x560 top-down map (market, tea stall, construction site, street, park, kitchen, office), WASD/arrow movement, drawing of people, objects, the crowd and the blinking red ring, and the minimap (bottom right, blinking red dot).
6. **`web/actions.js`**: keyboard input. `held(code)` for held keys (movement, H) and `onPress(code, fn)` for single presses. Number keys 1 to 4 pick choices.
7. **`web/game.js`**: menu screen (states which mode is running), the timer, step engine, CPR challenge, results screen, final summary, and the WebSocket link to the local server.
8. **`web/index.html`** and **`web/style.css`**: page shell and styling. Timer turns amber, then red. Keyboard focus is visible. Reduced motion is respected.
9. **`counter.py`**: webcam reading with OpenCV, pose model through OpenVINO, device choice (NPU, then GPU, then CPU, with fallback if a device fails), and `CompressionCounter`, the ordinary code that turns shoulder height into compressions and a rate.
10. **`server.py`**: FastAPI app that serves `web/` and a `/ws` WebSocket sending `{"count","rate","device","latency_ms","visible"}`. The camera starts only when the game connects and is released when it disconnects.
11. **`test_counter.py`**: tests the counting logic with a fake shoulder signal.
12. **Tested** what could be tested here (section 4).
13. **Added** `requirements.txt`, `vercel.json`, `.gitignore`, and `LICENSE` (AGPL-3.0, required because Ultralytics is AGPL-3.0).
14. **Wrote this README.**

## 2. File map

| Path | Purpose |
|---|---|
| `web/index.html` | Page shell, loads the scripts in order |
| `web/style.css` | All styling |
| `web/levels.js` | Emergency data, objects and traps (edit here to add levels) |
| `web/world.js` | Map, movement, drawing, minimap |
| `web/actions.js` | Keyboard helpers |
| `web/game.js` | Game state, timer, steps, CPR, results, WebSocket client |
| `counter.py` | Webcam, OpenVINO pose model, compression counter |
| `server.py` | Web server plus WebSocket |
| `test_counter.py` | Tests for the counter logic |
| `requirements.txt` | Python dependencies |
| `vercel.json` | Tells Vercel to serve the `web/` folder |
| `.gitignore` | Ignores `.venv`, model files, caches |
| `LICENSE` | AGPL-3.0 text |
| `README.md` | This file |

## 3. How the game works

**Flow:** menu, then walk to the red dot, press E, make decisions, results screen, next emergency. After five emergencies there is a summary.

**Controls:** WASD or arrows move. E helps, picks up, or uses an object on the person. Q puts down. C calls 112 or 108. H (hold) keeps pressure or cooling. B then T for back blows then abdominal thrusts. Space is the CPR press in the hosted mode only. 1 to 4 pick answers.

**Step types** (in `levels.js`): `choice`, `call`, `use` (carry the right object to the person), `hold` (hold H; letting go counts as a wrong choice), `bt` (B x5 then T x5, repeated), `cpr`.

**Traps:** pressing E on a person while carrying a trap object (water, turmeric, ice and so on) counts as a wrong choice with an explanation.

**Timer:** each emergency has a time limit. Each wrong choice costs 10 seconds. During CPR the timer becomes the ambulance countdown (shortened for the game).

**CPR:** in the local mode a "Get ready" message pauses things until the webcam sees both shoulders. Health rises while the rate is 100 to 120 per minute with no pause over 2 seconds, and falls otherwise. The timer is amber for a wrong rate and red for a pause over 2 seconds.

**Two modes:** if the page is opened from `127.0.0.1` and the WebSocket connects, it is **Local (webcam)**. Anything else (for example Vercel) is **Hosted (space bar)**. The menu states which one is running. If the socket drops mid-game it falls back to the space bar.

## 4. What was tested, and what was not

**Tested (Linux sandbox, no webcam):**
- `node --check` passes on all four JS files.
- `python test_counter.py`: counts and rates are right at 60, 110 and 120 per minute; jitter is ignored; the rate drops to 0 after a 2 second stop.
- `server.py` with a fake counter: `GET /` and `GET /game.js` return 200 and the WebSocket sends the JSON message.

**NOT tested yet (do these first):**
- The game in a real browser. The JavaScript was syntax-checked but **never actually played**, so expect small bugs.
- Installing `requirements.txt` and exporting the model on the laptop.
- The model name `yolo26n-pose`. `counter.py` falls back to `yolo11n-pose` if it cannot be loaded; check the console message `[counter] model=... device=...`.
- OpenVINO device selection (`intel:gpu` / `intel:cpu` strings) on this laptop.
- Real webcam counting. The thresholds in `CompressionCounter` (`thr=0.06` shoulder widths, smoothing 0.5) are guesses from a synthetic signal and will probably need tuning.
- NPU support (this laptop has none; the plan says not to claim it without testing).
- Vercel deploy.
- The medical wording in `levels.js` has **not** been reviewed by anyone. Have a trained first aider check it.

## 5. Setup (Windows terminal)

```bash
git clone <your-repo-url>
cd golden-minutes
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python test_counter.py
uvicorn server:app --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000`. The first time the game connects, `counter.py` downloads and exports the model automatically (needs internet once). To export manually: `yolo export model=yolo26n-pose.pt format=openvino`. Python 3.11 is the planned version.

Place the laptop so your head, shoulders and arms are visible while kneeling at a cushion.

**Hosted version:** deploy the repository to Vercel (`vercel.json` serves `web/`). It runs in space bar mode.

## 6. Known gaps and simplifications

- **Depth, hand position and chest recoil are not measured.** Only rate and pauses are.
- **Burn:** there is no real tap on the map. The "hold H" step stands in for cooling.
- **Low blood sugar:** the "cannot swallow" branch is only a question, not a separate playable path.
- **Collapse:** CPR runs 45 seconds, then the AED question. In reality CPR continues until help takes over.
- **No walls or collisions** on the map. No sounds. No art beyond simple shapes.
- **No scoring or stars**, only the results table.
- The "Proof for judges" (device name and latency) is shown bottom right in local mode (`#dbg`). Make it more prominent for the demo video.
- Future levels from the plan (snakebite, electric shock, seizure, stroke, heart attack and so on) are not built. Add them as new objects in `levels.js`.
- The 112 / 108 numbers are used as in the plan.

## 7. What to do next

1. Run the setup above on the Intel laptop and play all five emergencies. Fix bugs.
2. Check the console for the model and device line. Try CPR with a cushion and tune `thr` in `counter.py`.
3. Have the medical wording reviewed.
4. Improve visuals and the "proof for judges" display.
5. Create the public GitHub repository and push (the repo must stay public because of AGPL-3.0).
6. Deploy to Vercel.
7. Test setup from a fresh clone.
8. Record the demo video (OBS or Xbox Game Bar) showing the **webcam version**.
9. Tick the submission checklist before 15 December 2026, 12:00 PM IST: team registered, public repo, hosted link, tested setup, models and dependencies documented, demo video.
10. Remove the HANDOVER STATUS block at the top of this file.

## 8. Safety

A learning game, not a certified first aid course. Practise compressions only on a cushion, never on a person. Lighting and camera angle affect the count.

## 9. Licence

AGPL-3.0 (see `LICENSE`), matching Ultralytics.

## 10. Version 2 changes (3D rebuild, feedback round 1)

Feedback from the first run on the Intel laptop, and what was done for each point:

1. **More interactive:** objects bob and glow when you are near, a yellow ring marks the thing you can interact with, a hint line says what E will do, the crowd gestures and reacts to shouting (V), the victim visibly falls, shakes or clutches their throat, and the player kneels and pumps during CPR and pressure steps.
2. **3D:** the world is now three.js r149 (`web/vendor/three.min.js`, vendored so it works offline). Game logic still uses map pixels (960x560); `K = 0.05` in `web/world.js` converts to 3D units.
3. **More controls:** Shift (run), mouse drag (turn camera), mouse wheel (zoom), R (reset camera), V (shout for help), P or Esc (pause), X (skip webcam during CPR). Existing: WASD or arrows, E, Q, C, H, B, T, Space, 1 to 4.
4. **Camera permission:** the cause was that `server.py` opened the webcam itself through OpenCV, so the browser never asked. Now the **browser** calls `getUserMedia` (this shows the permission prompt), shows a preview during CPR, and sends 320x240 JPEG frames to `/ws` only while a CPR step is active. `counter.py` now has a `Pose` class that processes each frame. Nothing is saved.
5. **Warning screen:** before the level menu, a screen explains kneeling and cushion use and offers "Use my webcam" or "Skip: use the space bar". If permission is denied or the server is unreachable it falls back to the space bar with a message.
6. **More scenarios and levels:** 10 scenarios in 3 levels (see `TIERS` at the bottom of `web/levels.js`). Level 1: collapse, choking, bleeding. Level 2: burn, low blood sugar, fainting, nosebleed. Level 3: seizure, heat stroke, asthma attack. Time limits shrink 10% per level.
7. **Visual fainting and more:** poses are set in `POSE` in `levels.js` (`faint`, `shake`, `throat`, `hurt`, `sway`) and animated in `update3D` in `web/world.js`. The choking victim also collapses when CPR starts.
8. **Covered view fixed, and must not come back:** the old version drew the prompt panel, minimap and debug text on top of the map, and object labels overlapped zone labels. Now the HUD is a top bar and a bottom dock **outside** the 3D view; the minimap is its own canvas in the dock; zone names are painted on the floor; object names appear only in the hint line when you are near. The camera follows the player so the player is always centred. **Rule: never position UI over `#gl`** (only the short `#toast` and the menu screens may).
9. **Terminal warning:** `'device=intel:gpu' is deprecated, use 'xpu'`. `counter.py` now tries `xpu`/`npu`/`cpu` first and falls back to the old names, and it filters the repeated warning. The `Pose` class loads the model once per server run.

### Files changed or added in version 2
`web/world.js` (rewritten, 3D), `web/game.js` (rewritten), `web/index.html`, `web/style.css` (new layout), `web/levels.js` (5 scenarios, tiers, poses appended), `web/vendor/three.min.js` (new), `counter.py` (`frames()` replaced by `Pose`), `server.py` (receives frames instead of opening the camera). `web/actions.js` is unchanged.

### Not tested in version 2 / known gaps
- Never played in a browser after the 3D rebuild: expect small bugs (camera angles, prop overlap, step flow).
- The `xpu` device name with an OpenVINO model is untested; check the console line `[counter] model=... device=... (arg ...)`.
- CPR counting thresholds still need tuning with a real cushion (`thr` in `counter.py`).
- No collisions (the player can walk through props). Props are simple boxes. No sound.
- Medical wording for the five new scenarios is unreviewed.
- Not built: remaining "future levels" from the plan (snakebite, electric shock, stroke, heart attack, broken bone, severe headache), real tap in the burn scene, branching "cannot swallow" path.
- README sections 3 to 6 above describe version 1 in places (2D map, `world.js` description); section 10 is the current truth.

## 11. Version 3 changes (feedback round 2: map, exploring, black decision screen, first person)

Built from the user's description of a reference video (the video itself could not be opened: a pause on a black screen with options at 1:07, and an immersive first-person view at 4:00). **If it should look or behave differently, check the video and adjust.**

New flow: Warning screen, **location map**, explore, **black decision screen**, **first-person help**, results, back to the map.

- **Location map** (`mapScreen()` in `web/game.js`): a clickable SVG built from `ZONES`. Locations and their scenarios are listed in `LOCS` in `web/world.js` (Market: nosebleed; Tea stall: choking; Construction site: bleeding, heat stroke; Street: collapse, seizure; Park: fainting; Home: burn; Office: low blood sugar, asthma). Finished locations show "(done)". The old level picker was replaced; difficulty still scales with the scenario's tier (`TIERS` in `levels.js`).
- **Exploring** (`enterLoc()`, `start()`): the player spawns at the location's `spawn` point, is limited to that location plus a 60 px margin (`BND`), and bystanders wander around. Low walls with door gaps (`WALLS`) block movement. The victim has **no beacon or red dot**: you come across them. A victim falls when you get within 220 px (`run.seen`).
- **Decision screen** (`decide()`): within `SPOT` (75 px) the game freezes on a pure black screen with the alert and three options (help / call and stay back / walk on). Options 2 and 3 cost 10 seconds and explain why; they can also be chosen with keys 1 to 3. The timer only starts after "Go to them and help".
- **First person** (`setFP()`, `fpLook()` in `web/world.js`): camera at eye height with hands in view, head bob, a dark vignette (CSS `#view.fp::after`), and a lower view when kneeling for CPR. Drag the mouse to look; WASD still moves. Pointer lock was deliberately not used so the mouse stays free for clicking answers.
- **Other changes:** "Time to reach the person" became "Time to find the person" (time spent exploring). The minimap shows the red dot only during the emergency steps. `run.phase` is now `explore`, `decide`, `steps` or `done`.

### Not tested / gaps in version 3
- Only syntax-checked. Never played. Wall positions, spawn points and the 75 px / 220 px distances are guesses.
- Locations are small: exploring is short. The "buildings" are low walls and boxes, not rooms with interiors or doors that open. Next step: bigger locations, real interiors, props to inspect, more bystanders.
- Wandering bystanders do not collide with walls.
- First person has no body, sounds or voice. Hands are plain boxes.
- Fixed positions per scenario: replaying a location always finds the victim in the same place.

## 12. Version 4 changes (feedback round 3: Bengaluru map and first-person fix)

**Bug fixed: patient not visible after choosing to help.** Version 3 removed the red beacon so players would find victims by exploring, and never restored it for the help phase. Also, the first-person camera was placed at a fixed offset that could end up inside the crowd. Now: the red beacon and yellow ring come on once you choose to help (`beam.visible = run.phase === "steps"` in `web/world.js`; the ring is set in `update()` in `web/game.js`), and `fpSpot()` in `web/world.js` picks a free spot beside the patient away from the crowd and walls. The beacon stays hidden while exploring on purpose. If you want it during exploring too, set `beam.visible = true` for the `explore` phase. The cause of the bug was inferred from the code and **not reproduced**, so confirm it is fixed.

**Map now uses the Bengaluru locations supplied by the user.** The 3D areas are still the same seven zones; they were renamed, and the street zone is shared by two map entries. Mapping (see `LOCS` in `web/world.js`):

| Map location | 3D zone | Scenarios |
|---|---|---|
| MG Road & Central Bengaluru | Street (left half) | collapse, seizure |
| Monsoon-specific risks (citywide) | Street (right half) | electric shock (new) |
| Indiranagar & Koramangala | former Home (kitchen) | burn |
| Whitefield & Electronic City | former Construction site | bleeding |
| Jayanagar & HSR Layout | former Tea stall | choking |
| Old Market Areas | former Market | nosebleed |
| Cubbon Park | Park | fainting, heat stroke (moved here), snake bite (new) |
| Victoria Hospital | former Office | low blood sugar, asthma, panic attack (new) |

- Clicking a location shows the user-supplied notes (popular for, medical risks, precautions, nearby hospitals) in a side card, then "Explore here". The emergency numbers (108, 100/112, 101, 1091, 1077) are shown under the map. The text lives in `LOCS`.
- **Victoria Hospital** is dim with fog, its lights flicker, and a faint ghost figure appears now and then (`ghost`, `hemi` in `web/world.js`). It is only atmosphere.
- New scenarios in `web/levels.js`: snake bite (Cubbon Park), electric shock (flooded street), panic attack (Victoria Hospital). Added to `TIERS` and `POSE`.
- The floor labels are wider so the longer names fit.

### Gaps in version 4
- Only syntax-checked, not played. Spawn points, trigger distances and the new scenarios' positions are guesses.
- Areas are still the small schematic zones, not realistic maps of the real places. The map is schematic.
- The monsoon location has only one scenario; the monsoon illnesses (dengue, leptospirosis and so on) are described on the card but not playable.
- Victoria Hospital has no hospital facts beyond the rumours note, because none were supplied.
- Medical wording for the three new scenarios is unreviewed.
- The precaution text was supplied by the user from third-party web pages; its accuracy was not checked.

## 13. How to check you are running the latest version

A user ran an older copy by mistake (screenshots showed the version 2 screens and a webcam error caused by an old `server.py`). Now: the terminal prints `Golden Minutes server v4 started`, the first game screen says "Version 4", the server sends `Cache-Control: no-store`, and `web/index.html` loads files with `?v=4`. If any of these is missing, the old files are being used. Bump the `?v=` number in `web/index.html` and the version text in `menu()` in `web/game.js` whenever you release a new version.

## 14. Version 5 changes (feedback round 4)

- **UI:** the top bar and bottom dock are gone. All instructions are in a **right-hand side panel** (`#side` in `web/index.html`): location and timer, the current task in a larger card, answer buttons, one calm hint line, minimap, and a permanent controls list. Pickup no longer pops a message; the only toasts left are wrong answers, calling, and shouting. Objects no longer bob or spin, the ring and beacon no longer pulse, and the first-person vignette is softer.
- **Controls:** W A S D and the arrow keys always both work, and move relative to the view in both third and first person. The controls list never changes. The user reported being thrown off by "WASD in Cubbon Park"; the likely cause (movement becoming view-relative in first person) was inferred, not confirmed.
- **Webcam diagnostics:** the game now calls `/health` first and reports "server not running or OLD server.py" separately from other failures. `server.py` sends `{"status":"error","message":...}` and prints the full traceback when the model or device fails, and the game shows that message. **The real cause of the user's webcam failure is still unknown**: read the message and the `[server]` / `[counter]` lines in the terminal.
- **People:** `person()` in `web/world.js` now has rounded capsule limbs, a neck-less rounded torso, hair, eyes, hands, shoes, and varied skin, hair and trouser colours.
- **Places:** each location has stylised landmark props (see `PROPS`): metro station, glass IT towers, shopping complex, market stalls, cafes, old hospital with clock tower, red-brick building. **These are NOT real street views.** Real imagery or photogrammetry of these streets was not available (no map or street-view data, and Google imagery has licence limits). Options: Google Photorealistic 3D Tiles (needs an API key and a licence check), OpenStreetMap building footprints, or a team member modelling landmarks.
- Version stamp is now 5: `/health` returns 5, the terminal prints `Golden Minutes server v5 started`, the first screen says "Version 5", files load with `?v=5`.
- **Not done:** the reference UI videos (Antidote, YouTube short) could not be opened, so the UI follows general good practice, not those videos. Not played or tested in a browser.

## 15. Version 6 changes (feedback round 5)

- **Webcam cause found:** the server was started with the system Python 3.10 (no `(.venv)` in the prompt), which has no `openvino`: `[server] error: No module named 'openvino'`. New `run.bat` creates or reuses `.venv`, installs missing packages and starts the server with that environment. `/health` now lists missing packages and the game shows a plain message about it.
- **Immersive UI:** the 3D view is full screen. The HUD is small and in the corners: location chip and objective top-left, timer top-right, minimap bottom-left, camera preview top-right, a collapsed Controls button bottom-right. **Decisions appear on a dark overlay** (like the black pause screen), not in a panel. Wrong answers explain themselves on that overlay.
- **Items:** each item is now a small model (cup of water, cloth, jars, ice, toothpaste, insulin pen, spoon, jacket, pills, inhaler, knife, rope; see `makeObj` in `web/world.js`) with a **floating name tag** that fades in as you approach and shows an E key badge when you are in reach. The patient gets a "Needs help" tag once you commit to helping. "Glass of water" is now "Cup of water".
- The reference videos still could not be opened. The layout follows common game HUD practice, not those videos.
- Version is now 6 (`/health`, terminal line, first screen, `?v=6`).
- Not played or tested in a browser. Tag sizes, model proportions and HUD positions are untested.

## 16. Version 7 changes (freeze fix, calming UI, real Bengaluru street views, interactivity)

- **Freeze & stuck-controls bug fixed (`web/game.js`):** Removed stale `$("choices")` references left over from v5 (which threw a `TypeError` in `start()`, `showStep()`, and `finish()`, hiding choice modals, locking movement, and freezing the timer at `0 s`). Also fixed `summary()` calling `tiers` instead of `mapScreen`, and added `clearKeys()` in `web/actions.js` on modals, pause, and tab blur so movement keys never stay stuck.
- **Calming UI (`web/style.css`, `web/index.html`, `web/game.js`):** Replaced stark black/bright-red overlays with frosted deep slate-teal glass surfaces, rounded cards, a breathing guidance cue, a softer vignette, a gentle warm-amber victim beacon, and a live countdown inside choice overlays (`#dtimer`).
- **Real-world Bengaluru street views (`web/assets/streets/`, `web/world.js`):** Added offline CC-licensed Wikimedia Commons street photographs for all 8 Bengaluru locations (`mg_road.jpg`, `monsoon.jpg`, `indiranagar.jpg`, `whitefield.jpg`, `jayanagar.jpg`, `market.jpg`, `cubbon.jpg`, `victoria.jpg` — see `web/assets/streets/credits.json`), rendered as a 360° panoramic horizon & street vista panels in Three.js, procedural asphalt/paver/park ground textures, Namma Metro viaduct, Bengaluru auto-rickshaws, Victoria Hospital ambulance & clock tower, monsoon rain & sparking cable, plus street-view thumbnails and a `Street photo (M)` modal with Google Street View links.
- **More interactive (`web/game.js`, `web/world.js`):** Added an interactive clickable bottom action dock (`#actbar`), clickable/holdable buttons alongside keyboard controls, visual 5-B / 5-T choking pips (`#btpips`), a live 100–120 BPM CPR rhythm target bar (`#rhythm`), crowd directing (`V` animates a bystander running for the AED and calms the myth bubbles), `F` to toggle 1st/3rd person view, and zero-dependency Web Audio chimes & CPR metronome beat (with mute toggle).
- Version is now 7 (`/health`, terminal line, first screen, `?v=7`).

## 17. Version 8 changes (animated Bengaluru streets, enterable buildings & transit, coins, shop, process log, 19 emergencies)

- **Designed & animated Bengaluru streets (`web/world.js`):** Each of the 10 Bengaluru locations now renders its own full-scale animated 3D street instead of flat boxes: moving Namma Metro Purple Line trains on elevated viaducts, moving BMTC 500D buses, moving auto-rickshaws, swaying Cubbon Park trees, shimmering Ulsoor Lake water, steaming Jayanagar chai stall, Victoria Hospital 108 ambulance beacon, and monsoon rain + sparks.
- **Enterable buildings & transit (`web/world.js`, `web/game.js`):** Press `E` at doors/boarding bays to step inside full 3D interiors (Namma Metro Coach, BMTC Bus 500D, 100ft Road Cafe & Kitchen, Whitefield Workshop & Lab, Jayanagar Clinic, Victoria Hospital Waiting Hall) and discover hidden emergencies, talk to NPCs, and inspect AED/first-aid cabinets.
- **19 emergencies (`web/levels.js`):** Added Heart Attack (Namma Metro), Stroke FAST check (BMTC Bus), Broken Bone (Whitefield), Severe Allergic Reaction / Anaphylaxis (Indiranagar Cafe), Chemical Eye Splash (Workshop Lab), and Water Rescue / Drowning (Ulsoor Lake) alongside the original 13 scenarios.
- **Coins, Outfits & Medical Gear Shop (`web/levels.js`, `web/game.js`):** Earn coins for discovering emergencies, inspecting AED/first-aid kits, talking to citizens, and completing rescues cleanly. Spend coins on 6 visible 3D responder outfits (Casual Citizen, Campus First-Aider, Safety Volunteer, 108 Paramedic Scrubs, Monsoon Rescue Parka, Emergency Physician with stethoscope & clinical coat) and 6 active medical gear upgrades (`Pocket First-Aid Pouch`, `Digital Pulse Oximeter`, `CPR Rhythm Pro`, `AED Locator Beacon`, `Trauma & Burn Gel Kit`, `Glucose & Epi Pack`), persisted in `localStorage`.
- **Recorded Rescue Process Log (`web/game.js`):** Every emergency logs a step-by-step action timeline, mistakes, timestamps, grade (`S`/`A`/`B`/`C`), and CPR metrics to the Results screen and the permanent Process Log tab (with Copy Report).
- **Improved Bengaluru City Map (`web/game.js`, `web/style.css`):** Custom SVG city map with Outer/Inner Ring Roads, Namma Metro Purple & Green lines, Cubbon Park, Ulsoor Lake, and 10 interactive location pins.
- **More realistic characters (`web/world.js`):** Articulated neck, collar, nose/eyebrows/hairstyles, reflective vests, clinical coats, stethoscopes, and hard hats.
- Version is now 8 (`/health`, terminal line, first screen, `?v=8`).

## 18. Version 9 changes (GTA-style walk-through spaces, realistic CPR perspective, OpenVINO skeleton & pillow fix, haunted Victoria Hospital, 23 non-repetitive emergencies)

- **GTA-style seamless walk-through buildings, shopping malls, bus & metro (`web/world.js`):** Walk directly through open doorways into MG Road Shopping Mall, Namma Metro Purple Coach, BMTC Bus 500D, Indiranagar Cafe Dining/Kitchen/Bakery, Whitefield Lab/Workshop, Jayanagar Clinic, Bazaar Side Alley, and Victoria Hospital's Haunted Wing — building roofs fade smoothly (`opacity -> 0`) when inside and an area banner announces entry.
- **Realistic hands-on-chest CPR perspective (`web/world.js`, `web/game.js`):** When CPR begins, the camera frames your kneeling 3D responder leaning forward with both hands placed directly on the victim's chest, pumping down with chest recoil on every compression.
- **CPR clearing & OpenVINO pillow recognition fixed (`counter.py`, `web/game.js`):** Lowered `CompressionCounter` threshold (`thr=0.028` with baseline drift recovery, `0.24s` debounce, and single-shoulder / nose fallback), added a live **Intel OpenVINO Pose Skeleton** canvas overlay (`#camov`) + setup screen calibration tester (`Enable & Test Webcam`), and fixed Spacebar CPR health so active tapping clears reliably without dying from slight tempo fluctuations.
- **Ulsoor Lake water Z-fighting glitch fixed (`web/world.js`):** Separated lake water (`y=0.08`, strictly `z < -2.3`) from the raised wooden pier (`y=0.22`) and ground (`y=-0.22`).
- **Spooky Victoria Hospital & Jumpscares (`web/world.js`, `web/game.js`):** Dim flickering corridor lights, drifting translucent ghosts, and timed playful jumpscares (`BOO!`) with humorous Bengaluru messages.
- **23 varied, non-repetitive emergencies (`web/levels.js`, `web/game.js`):** Added **Road Accident (Helmet Rule)**, **Kitchen Gas Leak**, **Dog Bite (Rabies Protocol)**, and **Ankle Sprain (R.I.C.E.)**, plus interactive **AED Pad Placement & Shock (`aed`)**, **Stroke F-A-S-T Clinical Check (`fast`)**, and **Guided Paced Breathing (`breathe`)** steps.
- Version is now 9 (`/health`, terminal line, first screen, `?v=9`).

## 19. Version 10 changes (username sign-in, walkable 3D stairs & 2nd floors, PBR lighting & shadows, multi-joint realistic characters, live ECG)

- **Username sign-in & isolated profiles (`web/game.js`):** Replaced shared global storage with a responder sign-in page (`menu()`), where each username gets a completely fresh, isolated save (`gm_user_v10_<name>`) starting at `0` rescued and `40` coins, plus a `Switch User` button in the Hub.
- **Walkable 3D staircases & multi-story buildings (`web/world.js`, `web/levels.js`):** Added vertical elevation (`P.h`), stepped 3D staircases with handrails (`addStaircase`), and elevated platforms (`addPlatform`): climb stairs up to the 2nd-floor MG Road Shopping Mall Food Court (`+3.2 m`), elevated Namma Metro Station & Coach (`+4.0 m`), BMTC Skywalk (`+3.0 m`) & bus steps (`+0.45 m`), Indiranagar 2F Rooftop Kitchen (`+3.2 m`), Whitefield 2F Testing Lab (`+3.2 m`), Cubbon Library terrace steps (`+0.45 m`), and Victoria Hospital 2F Haunted Ward (`+3.2 m`).
- **Realistic PBR visuals, soft shadows & sky dome (`web/world.js`):** Enabled `PCFSoftShadowMap` shadows, ACES Filmic tone mapping, procedural gradient sky dome, distant Bengaluru skyline towers, and `MeshStandardMaterial` roughness/metalness textures.
- **Multi-joint articulated characters (`web/world.js`):** Rebuilt `person()` with pelvis, tapered waist/chest, shoulders, elbow joints + forearms + hands, hip/knee joints + calves + sneakers, jawline, ears, sclera+iris eyes, eyebrows, and layered hair.
- **Live ECG monitor & responder ranks (`web/game.js`, `web/index.html`):** Added `#ecg` animated waveform monitor during emergencies/CPR and 6 progression ranks (`RANKS`).
- Version is now 10 (`/health`, terminal line, first screen, `?v=10`).

## 20. Version 11 changes (modern UI overhaul, 120m x 80m spacious locations, fluid locomotion & animations)

- **UI Overhaul (`web/style.css`, `web/game.js`, `web/index.html`):** Centered two-column hero Sign-In screen, glassmorphic setup card, polished `.shell` command hub with segmented pill tabs, slimmer non-intrusive HUD (`#tl` `315px`), floating capsule action dock (`#actbar`), and glowing medical status badges.
- **6.25x Larger Location Footprint (`web/world.js`, `web/levels.js`):** Expanded every Bengaluru location from `960x560` (`48m x 28m`) to `2400x1600` (`120m x 80m`) with multi-lane boulevards, spacious malls, elevated metro stations, and large parks.
- **Fluid Realistic Animations (`web/world.js`):** Added hip/pelvis twist, elbow flexion, stair-climbing knee lift, idle breathing/glancing, 6 wandering animated pedestrians per neighbourhood, 2-way moving vehicles, smooth camera lerping across stairs, and 2-stage victim collapse with breathing & distress animations.
- Version is now 11 (`/health`, terminal line, first screen, `?v=11`).

## 21. Version 12 changes (low-poly synthwave sunset style across all locations & understated smooth UI)

- **Low-Poly Synthwave Sunset Style (`web/world.js`):** Applied a unified low-poly twilight visual direction matching the reference artwork across all 10 Bengaluru locations: twilight violet-magenta starry sky dome, striped glowing sunset disc on the horizon, jagged low-poly cobalt-violet valley ridges (`buildSynthwaveMountains`), dual-tone cobalt/magenta rim lighting, subtle grid terrain, glowing road lines, and flat-shaded low-poly trees, vehicles, buildings, and articulated characters.
- **Smooth, Understated UI (`web/style.css`, `web/game.js`, `web/index.html`):** Stripped away glowing SaaS dots, marketing bullet cards, and badge clutter in favor of a calm, restrained twilight-rose palette (`#0b0813`, `#d93870`, `#38bdf8`) with clean hairline borders, compact Sign-In card, smooth `cubic-bezier` transitions, and matching twilight map styling.
- Version is now 12 (`/health`, terminal line, first screen, `?v=12`).

## 22. Version 13 changes (cozy diorama style, chibi sculpted characters & Jayanagar CPR table fix)

- **Cozy Diorama Visual Style (`web/world.js`, `web/style.css`, `web/game.js`):** Redesigned all 10 Bengaluru locations into a smooth, storybook cozy-game aesthetic (Animal Crossing / Petit Planet vibe) featuring lush rounded puff-canopy trees (`leaf`, `apple`, `sakura`, `pine`), garden hedges, flower clusters, classic warm post lanterns, clover grass & cobblestone plazas, rolling horizon hills, serene sunlit skies for daytime locations, and starry crescent-moon + floating firefly skies for evening/lake/haunted scenes.
- **Stylized Cozy Characters (`web/world.js`):** Rebuilt `person()` with expressive chibi proportions, large catchlight eyes, blush cheeks, 5 sculpted volumetric hairstyles, and cozy outfits (plus a canvas satchel backpack for the player) while preserving full shoulder/elbow/hip/knee articulation for CPR, climbing stairs, and walking.
- **Jayanagar Chai Stall CPR Glitch Fix (`web/world.js`, `web/levels.js`):** Moved the Jayanagar Chai Tapri counter back behind the courtyard (`z = -2.2`) with a solid `sceneWalls` obstacle collider (`[665, 730, 110, 50]`), placing the choking patient (`[720, 910]`) out on the open cobblestone plaza so victim and rescuer never clip under the stall table during CPR.
- Version is now 13 (`/health`, terminal line, first screen, `?v=13`).

## 23. Version 14 changes (tactical game-frame home & modals, illustrated location art, Two Point Hospital Victoria wing)

- **Game-Frame Home Screen & Modals (`web/game.js`, `web/style.css`):** Replaced the bare login box and overflowing tall cards with a frosted coral-trimmed **Load Responder** game frame (thumbnail profile slots, rank/coins/rescued badges, hotkey caps), chamfered compact decision modals (`choice-btn` with number badges over a semi-transparent backdrop), and a single-screen horizontal **Patient Stabilized** debrief with Grade shield badge, 4-column metric bar, 2-column process grid, and unified action footer.
- **Illustrated Location Previews & 3D Landmarks (`web/assets/streets/`, `web/world.js`):** Integrated stylized artwork for Metro (`metro.jpg`), Monsoon (`monsoon.jpg`), MG Road (`mg_road.jpg`), Cubbon Park (`cubbon.jpg`), and Victoria Hospital (`victoria.jpg`), plus matching Ghibli/anime artwork for `bus_hub.jpg`, `indiranagar.jpg`, `whitefield.jpg`, `jayanagar.jpg`, `market.jpg`, and `ulsoor.jpg`.
- **Two Point Hospital Wing + Spooky Victoria Vibe (`web/world.js`):** Added checkered hospital tile floors, mint-blanket hospital beds, reception desk, bedside stands, and potted plants inside Victoria Hospital while keeping flickering lights, violet fog, ghosts, and jumpscares. Added MG Road church spire & yellow-edge Metro columns, Monsoon `3:14` station shelter clock & suitcase bench, and Cubbon Park gazebo & floral arch.
- Version is now 14 (`/health`, terminal line, first screen, `?v=14`).

## 24. Version 15 changes (calm home UI restoration, dedicated Namma Metro station & train, distinct glass buildings, real Bus 500D, real 2F Mall & interactive world props)

- **Restored Calm UI (`web/style.css`, `web/game.js`):** Restored the peaceful, uncluttered teal-slate home screen (`signin-box`) and calm modal palette while preserving compact single-screen debriefs and keycap-numbered choice options.
- **Dedicated Namma Metro Station & Walk-In Coach (`web/world.js`, `web/levels.js`):** Added **Namma Metro Purple Line** (`LOCS[10]`, `metro.jpg`) with interactive AFC ticket gates, elevated station platform staircases (`h = 2.4m`), yellow tactile warning strip, and a walk-in 3-car Metro Train (`buildMetroCoach`) housing the Heart Attack emergency (`pos: [1620, 385], h: 2.6`).
- **Distinct Storefront Buildings, Real Bus 500D & 2F Mall (`web/world.js`):** Replaced blank walls with transparent glass window fronts (`addRoom(..., glass=true)`), rebuilt `BMTC Bus 500D` with wheels, windshield, steering wheel, headlights, and route LED board (`buildBMTC500D`), populated MG Road Mall with 1F retail boutiques + 2F Food Court stalls & tables, added Cubbon Bamboo Grove stalks, Ulsoor moored rowboat, clinic exam rooms, and interactive `sceneProps` (`addInteract`).
- Version is now 15 (`/health`, terminal line, first screen, `?v=15`).

## 25. Version 16 changes (horizon camera angle, saturated natural lighting & grass, dense floral Cubbon Park trail & wisteria trees)

- **Horizon-Framing Camera & Rich Contrast (`web/world.js`):** Lowered default 3rd-person camera pitch (`cam3.pitch` `0.68 -> 0.28`, `dist` `12.2 -> 8.6`, look target `+1.45m`) so the upper sky dome, clouds/crescent moon, tall canopies, gazebo, and buildings remain visible instead of staring straight down at the floor. Balanced lighting (`hemi` `0.60`, `sunLight` `1.12`, `toneMappingExposure` `0.98`) so colors stay saturated instead of bleached.
- **Lush Natural Turf, Dense Flower Borders & Wisteria Canopies (`web/world.js`):** Reworked `grassTex` into rich deep grass blades (`46x32` repeat, removing washed-out dots), upgraded `makeTree` with taller multi-sphere canopies and hanging purple `wisteria` blossom clusters, upgraded `makeFlowerBed`, `makeParkGazebo`, and `makeFloralArch` with multi-colored petals, and lined the Cubbon Park stone trail continuously with vibrant flower borders on both edges.
- Version is now 16 (`/health`, terminal line, first screen, `?v=16`).
