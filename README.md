# The Schwwaaa VideoSampler 10 (VS10)™

<img src="docs/vs10-icon.png" alt="VS10 icon" width="80" align="right">

A self-contained video sampler that runs entirely in the browser. Load a
local video or a YouTube link, drop cue markers on the timeline, trigger them
from ten keyboard pads, record a live jam and play it back, and save
everything as JSON.

**Try it:** [vs10-demo.schwwaaa.net](https://vs10-demo.schwwaaa.net) — free, nothing to install.
**Want more?** [VS20](https://vs20.schwwaaa.net) is the next step: 20 pads, MIDI, effects and a clean output for a second screen.

![VS10 with a clip auto-sliced into 10 pads and a 4-hit jam recorded](docs/vs10-screenshot.jpg)

Made by Agamemnon Juunes for [schwwaaa](https://schwwaaa.net).

## Quick start

1. Open [vs10-demo.schwwaaa.net](https://vs10-demo.schwwaaa.net), or download
   this repository and open `index.html` in a current desktop browser.
2. Click **Choose File** and pick a video on your computer, or paste a
   YouTube link and click **Load Link**.
3. Click **Auto-slice 10** (or add your own markers).
4. Press keys `1`–`0` to trigger the pads.
5. Press `R`, play some pads, press `R` again, then click **▶ Play Jam**.
6. Click **Save Project** to keep it all.

## Controls

| Action | Control |
|---|---|
| Play | Space, or **▶ Play** |
| Pause | `P`, or **⏸ Pause** |
| Add a marker at the playhead | `M`, or **+ Marker** |
| Add a marker somewhere else | Shift-click the timeline |
| Move a marker | Drag it on the timeline |
| Seek | Click the timeline |
| Nudge the playhead | **-1s**, **-0.1s**, **+0.1s**, **+1s** |
| Trigger pads | `1 2 3 4 5 6 7 8 9 0`, or click a pad |
| Start / stop recording a jam | `R`, or **Record Jam** |
| Play back the recorded jam | **▶ Play Jam** (**■ Stop** stops it) |

## How it works

### 1. Load a video

- **A file on your computer:** any format your browser can play. It stays on
  your computer: VS10 plays it from a temporary in-browser address and never
  uploads it.
- **A YouTube link:** `youtube.com/watch?v=…`, `youtu.be/…`, `/shorts/…`,
  `/live/…` and `/embed/…` links all work. VS10 plays it in YouTube's own
  player, so YouTube sees that you watched it.

### 2. Make markers

A marker is a cue point with a **label**, a **pad** (`1`–`0`), a **start
time** and a **duration**. Make them three ways:

- `M` or **+ Marker**: at the playhead.
- Shift-click the timeline: at that spot.
- **Auto-slice 10**: replaces all markers with ten equal slices, one per pad.

Click a marker (in the **Markers** list or on the timeline) to edit it under
**Selected Marker**: label, pad, start and duration (type a number or use
the slider), then **Save**. **Play Marker** previews it; **Delete** removes
it.

### 3. Pads

Each pad plays the marker assigned to it. A pad belongs to one marker at a
time: give a pad to a new marker and the old marker loses it.

Pressing a pad jumps to its marker and plays. Two switches change what
happens next:

- **Stop at end** (on by default): pause when the marker's duration is up.
- **Loop cue**: keep repeating the selected marker.

### 4. JamZone: record a jam

Press `R` (or **Record Jam**), play pads live, then press `R` again. VS10
keeps when you hit each pad. **Buffer** shows the result, e.g. *4 hits ·
2.835 s* and the pad order. **▶ Play Jam** replays it with the same timing.

Hits in the first 40 ms after you start recording are ignored, so the key
press that starts recording never counts as a hit.

## Saving projects

**Save Project** downloads `vs10_project.json`:

```json
{
  "version": 1,
  "videoSource": { "type": "file", "name": "clip.mp4" },
  "videoFileName": "clip.mp4",
  "markers": [],
  "sequence": [],
  "lastRecordedSequence": [],
  "jamEvents": []
}
```

It holds your markers, the recorded jam (`lastRecordedSequence`, plus the raw
`jamEvents`) and which video you used. **The video itself is not saved.**

**Load Project** opens a saved file. For a local video, VS10 then asks you to
pick the video file again (it shows the file name it expects). For a YouTube
project it reloads the link.

## Privacy

- Local videos never leave your computer.
- The page loads two things from outside: its fonts from Google Fonts, and
  YouTube's player script (used only when you load a YouTube link).

## Browser support

A current desktop browser: Chrome, Edge, Firefox or Safari. Which video
formats play depends on the browser.

## Development

VS10 is one file: `index.html` holds the markup, styles and code. Open it in
a browser to run it; there is no build step.

An automated test (`tests/smoke.mjs`) opens the page in headless Chrome and
does what a person does. It loads a 10-second test clip, auto-slices it,
records a 4-hit jam, triggers pad 3, saves the project and loads it back. It
fails on any JavaScript error. To run it you need Node.js 18+ and Google
Chrome:

```
npm install
npm test
```

Expected: eight lines starting with ✔, then `All VS10 checks passed.`

On every push to `main`, GitHub Actions runs that test, then publishes the
page to GitHub Pages only if the test passed
(`.github/workflows/static.yml`). Pull requests run the test only.

Ideas for later: waveform or thumbnail previews on the timeline, importing a
saved jam on its own, MIDI, pad colours, per-pad volume or speed, export to
EDL or CSV, saving projects in the browser.

## Licence

No licence has been chosen yet, so all rights are reserved by schwwaaa. You're
welcome to use VS10 at [vs10-demo.schwwaaa.net](https://vs10-demo.schwwaaa.net).
