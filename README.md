# Ameya Kshirsagar — 4K PCB Cinema Portfolio & Printable CV

Interactive 3D multi-layer PCB-canvas scroll showcase (`index.html`) featuring **11 distinct realistic `4K` (`3840x2160`) MP4 video reels** across every engineering topic and hobby plus a **`39.0s` combined `4K` master showreel** (`assets/showreel-combined.mp4`) stitched with `ffmpeg` crossfades, paired with a printable Classic CV and 14-repository explorer (`classic.html`).

## Video Assets (`assets/`)

All 12 `.mp4` files in `assets/` are transcoded to `3840x2160` (`4K UHD`, H.264 `yuv420p`, `24 fps`, `-movflags +faststart`) via `ffmpeg` from royalty-free Mixkit stock footage (`1080p` / `720p` landscape sources):

- **7 Project Reels (`4.0s` each):** `docodo.mp4`, `nexusflow.mp4`, `proxispeak.mp4`, `lora.mp4`, `silicon.mp4`, `tooling.mp4`, `web3d.mp4`
- **4 Off-Duty Hobby Reels (`4.0s` each):** `badminton.mp4`, `chess.mp4`, `singing.mp4`, `swimming.mp4`
- **Combined 4K Master Showreel (`39.0s`):** `showreel-combined.mp4` (all 11 clips stitched sequentially with `0.5s` `xfade` crossfade transitions)

## Features

- **3D Multi-Layer PCB Showcase ([index.html](./index.html), [js/pcb-core.js](./js/pcb-core.js), [js/reels.js](./js/reels.js), [js/pcb-app.js](./js/pcb-app.js)):**
  - Deep-zoom Canvas 2D printed-circuit board (`3200 x 6600`) with pointer-tracked 3D inner ground-plane parallax (`project3D`, `computeLayerParallax`), ENIG gold edge connectors, fiducial crosshairs (`FID1`, `FID2`), beveled 3D IC packages, and silicon die cell grids (`0.4x` -> `54.0x`).
  - Live Cinema Telemetry HUD (`● 4K PCB | <mag> | <layer> | <scene>`) and interactive 15-scene scrubber rail.
  - **Combined & Off-Duty Cinema Stage (`#hobby-deck`):** Switches seamlessly between `00 Combined 4K Reel` (`showreel-combined.mp4`) and `01 Badminton`–`04 Swimming` with optical transition effects and live video timecode.
- **Classic View & Printable CV ([classic.html](./classic.html), [css/classic.css](./css/classic.css), [js/classic.js](./js/classic.js)):**
  - Searchable/filterable 14-repository matrix (`Backend & SaaS`, `Test & Developer Tooling`, `Hardware & RTL`, `Web & 3D`) with collapsible Verification Evidence drawers and `@media print` CV rules.

## Project Structure

```text
AmeyaKshirsagar/
├── .github/workflows/ci.yml  # Node.js verification CI
├── .gitattributes            # Binary .mp4 & Linguist language classification
├── .gitignore
├── package.json
├── README.md
├── index.html                # Interactive 3D PCB zoom & 12-clip 4K video showcase
├── classic.html              # Classic printable CV & filterable 14-project explorer
├── assets/                   # 11 individual 3840x2160 clips + showreel-combined.mp4
├── css/
│   ├── pcb.css               # Dark solder-mask PCB theme, HUD, chapter rail, and cinema deck styles
│   └── classic.css           # Light printable CV & filter grid styles
├── js/
│   ├── pcb-core.js           # Pure RNG, smoothstep, 3D perspective, trace math, telemetry, and camera interpolation
│   ├── reels.js              # Project & hobby 4K video orchestrator and chapter transition switcher
│   ├── pcb-app.js            # Multi-layer 3D PCB & HUD orchestrator
│   └── classic.js            # Category filters, multi-token search, and evidence toggles
└── tests/
    └── site.test.mjs         # Contract, CV, 14-repo, 12-MP4 asset, telemetry, 3D math, and filter tests
```

## Local Preview & Verification

Requires **Node.js `>=20.0.0`** to run tests, or serve over any static HTTP server / open `index.html` directly:

```powershell
npm test
```
