# My Pet Doris

A magic-prank app: photograph a spectator's
palm, lay the phone on their hand, wave — and a cockroach (or spider, or earthworm)
scuttles across their palm on screen. Wave again and it doesn't come back... because
it's now a plastic one sitting on the back of their hand.

The main menu shows only the name and a Scan button. Creature settings sit behind the
faint gear icon at the bottom right.

## The routine

1. **Scan** – rear camera opens with a live hand-tracking skeleton (pure show).
   Line the spectator's palm up with the dashed **framing guide** and press the
   shutter. By default the guide is drawn from the spectator's side (*Orientation:
   Spectator's view*): fingers toward the bottom of the screen, wrist at the top,
   palm a little wider than the screen (*Performer's view* turns it round). Creature entry sides (Left / Top…) are then also as the spectator
   sees the screen.
   The rear camera is always used, and the light comes on by itself; the button at
   the bottom right switches it off and on. (Only one of a phone's back lenses may
   own the light, so the app looks for that one and remembers it.) The screen shows
   no text, only a message if something goes wrong. The guide can be turned off
   under *Framing guide on camera*.
2. The photo now fills the screen with no UI. Place the phone on their palm.
3. Run the **sequence** (Settings → Sequence). Default:
   1. **Cockroach**, started by a wave over the phone. It walks in, crosses the
      palm (pausing on it) and leaves.
   2. **Finger**, 0.4 s after the roach has gone (see below).
   After the last step nothing more happens: wave again and it doesn't come back.
4. Put the phone on your own hand, have them wave… and they find the plastic bug.

**Sequence:** a list of steps, each a creature (cockroach / spider / earthworm)
or the finger. Each step has its own start signal: *Wave*, *Tap*, *2× tap*,
*3× tap* or *Time* (seconds after the photo, or after the previous step ends).
Add, remove and reorder steps; *Reset to default* restores the two above.

**Hidden controls on the photo screen**

| Gesture | Action |
|---|---|
| Wave over the phone | Starts a *Wave* step (arms after the phone has lain still ~1 s) |
| 1 / 2 / 3 quick taps | Starts a *Tap* / *2× tap* / *3× tap* step (2 taps also stand in for a wave if there is no front camera) |
| 5 quick taps in one place | Back to the main menu (also on the camera screen) |
| Any other touch: resting, swiping, several fingers, Android's back gesture | Nothing |
| Tap while the creature is visible | Finger scratches its back (*Finger scratches creature: On tap*) |

**Finger step:** a few pixels of fingertip peek in at the right screen edge (lower
third) for about a second. That's your cue: slide your real finger in under the
phone from that side, palm side up, at the same speed as the screen finger, which
travels diagonally up into the screen, so it looks like you're seeing your finger
through the phone. Cue length, slide time and entry point (left / right edge,
bottom-left / bottom / bottom-right) are in Settings. The finger is a real photo,
palm side by default (*Finger shows → Nail* for the back), tinted with *Skin
tone*: cut from ["Human-Hands-Front-Back.jpg"](https://commons.wikimedia.org/wiki/File:Human-Hands-Front-Back.jpg)
by Evan-Amos, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
(`assets/finger_pad.webp` and `assets/finger_nail.webp` are under the same
licence; rebuild with `tools/cut_finger.py`). Or use *Finger look → Use my
finger*: photograph your own index finger inside the outline, palm side to the
camera, against a plain non-skin background.

## Settings

Sequence, wave sensitivity, delay after wave / tap, creature entry side, size and
speed, finger scratch, finger entry / timing / look / size, footstep vibration
(Android), hand-tracking overlay on/off. **Preview** plays the whole sequence (each
step half a second after the last) over the last photo, or a fake skin backdrop.

## How the creatures work

No video files: each creature is drawn procedurally every frame so it really walks
*over your photo*.

- **Cockroach:** a rigged, textured 3D model rendered in Blender (Cycles) as a
  16-frame top-down walk cycle (`assets/roach.webp`). The cycle advances with
  distance travelled so planted feet don't slide, with leg motion blur at speed.
  Model: ["Cockroach"](https://sketchfab.com/3d-models/cockroach-cead55b8aa8643d48d67240bad028592)
  by xcellf, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
  (antennae re-posed to lie flat). Rebuild with `tools/roach_model.py` (run inside
  Blender, model unzipped in `tools/models/xcellf`) and `tools/pack_sprites.py`.
  `tools/roach_blender.py` is the older fully procedural roach.
- **Spider (and roach fallback):** feet are planted in world space and only lift during their
  swing phase (alternating tripod gait for the roach, alternating tetrapod for the
  spider), with IK-solved legs, so nothing slides. Darting/pausing behaviour, probing
  antennae, twitching palps.
- **Earthworm:** follow-the-leader body with a travelling peristaltic wave, a wet
  specular streak, segment rings and clitellum.
- Two-layer shadow (soft cast + tight contact) and automatic darkening/tint to match
  the photo's exposure.

Hand tracking uses MediaPipe Hand Landmarker (loaded from CDN, cached by the service
worker after first use).

## Running it

It's a static PWA, no build step.

```bash
node serve.js
```

Then open http://localhost:8080. Cameras only work on **HTTPS or localhost**, so to
use it on a phone, host the folder on any static HTTPS host and open it there.

**Live at https://calmyjane.com/mypetdoris/**: the `calmyjane-website` repo's
deploy pulls this (public) repo in at build time and uploads it with the site,
including a folder `.htaccess` that allows the camera (the site blocks it
elsewhere). New Doris versions go live on the website's next deploy: daily, on any
website push, or via *Run workflow* in that repo's Actions tab. **Raise `VERSION` in
`sw.js` with every change**: phones start from their cached copy and only fetch the
new files when that number changes (then on the next start, without any action). The GitHub Pages
copy at https://calmyjane.github.io/MyPetDoris/ also keeps working.

## Android app

There is one app, the web app; the APK is only a thin shell around it (`android/`, a
Trusted Web Activity). It opens https://calmyjane.com/mypetdoris/ in the phone's browser,
full screen from the first moment and without any browser bar. So there is nothing to
maintain twice: a change to the web app reaches the APK by itself. A new APK is only
needed when the shell changes (name, icon, address, splash screen).

Install: download `MyPetDoris.apk` from the
[latest release](https://github.com/CalmyJane/MyPetDoris/releases/latest) on the phone,
open it and allow the installation. Runs in the phone's default browser if that supports it
(Chrome and Brave do).

Build (JDK 17+ and the Android SDK, both come with Android Studio):

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd android; .\gradlew assembleRelease
```

Result: `android/app/build/outputs/apk/release/app-release.apk`. Raise `versionCode` in
`android/app/build.gradle` for every APK you hand out.

- **Signing key:** `~/.android-keys/doris/` (`doris.jks` and `key.properties`), not in
  the repo. Back it up: without it an installed Doris can't be updated.
- **Link to the website:** `public/.well-known/assetlinks.json` in the website repo
  holds the key's fingerprint. If it is missing or wrong, Chrome shows an address bar.

On an iPhone (or without the APK) use "Add to Home Screen": it then also starts full
screen without browser bars.

Notes:
- Android shows a "swipe to exit full screen" hint at the bottom for a few seconds
  after going full screen; the camera buttons sit higher so it doesn't cover them.
  As an APK or from the home screen, the app starts full screen and the hint never shows.
- Wave detection uses the front camera; some phones show a camera-in-use dot.
  Switch to Tap or Timer mode if you'd rather avoid that.
- Vibration footsteps work on Android only (iOS doesn't expose vibration to web apps).
