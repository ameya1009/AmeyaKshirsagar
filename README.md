# Ameya Kshirsagar — 4K PCB Cinema Portfolio & Printable CV

Interactive multi-layer PCB-canvas scroll showcase (`index.html`) paired with a printable Classic CV and 14-repository verification explorer (`classic.html`), designed with zero runtime npm dependencies and no build step (`file://` and static hosting ready).

## Features

- **4K Multi-Layer PCB Showcase ([index.html](./index.html), [js/pcb-core.js](./js/pcb-core.js), [js/reels.js](./js/reels.js), [js/pcb-app.js](./js/pcb-app.js)):**
  - Deep-zoom Canvas 2D printed-circuit board (`3200 x 6600`) with inner ground-plane parallax traces, top chamfered copper routing, ENIG gold edge connectors, fiducial crosshairs (`FID1`, `FID2`), IC packages, and silicon die macro cell zooms (`0.4x` -> `54.0x`).
  - Live Cinema Telemetry HUD (`● 4K PCB | <mag> | <layer> | <scene>`) and interactive right-edge 15-chapter scrubber rail.
  - **7 Live Animated Project Visual Reels** embedded directly inside project panels (`docodo`, `nexusflow`, `proxispeak`, `lora`, `silicon`, `tooling`, `web3d`) plus an optional on-demand live embed toggle for `docodo.in`.
  - **4 Off-Duty Cinema Reels & Transition Deck (`#hobby-deck`):** `Badminton`, `Chess`, `Singing`, and `Swimming` rendered in `2.39:1` widescreen Canvas 2D with interactive chapter switching, optical cyan/solder-mask scan transitions, timecode telemetry, play/pause controls, `prefers-reduced-motion` support, and optional `assets/*.mp4` replacement over HTTP(S).
- **Classic View & Printable CV ([classic.html](./classic.html), [css/classic.css](./css/classic.css), [js/classic.js](./js/classic.js)):**
  - Searchable/filterable 14-repository matrix (`Backend & SaaS`, `Test & Developer Tooling`, `Hardware & RTL`, `Web & 3D`) with collapsible Verification Evidence drawers and `@media print` CV rules.

## Project Structure

```text
AmeyaKshirsagar/
├── .github/workflows/ci.yml  # Node.js verification CI
├── .gitattributes            # Linguist language classification (HTML, CSS, JS, docs, vendored tests)
├── .gitignore
├── package.json
├── README.md
├── index.html                # Interactive 4K PCB zoom & cinema reel showcase
├── classic.html              # Classic printable CV & filterable 14-project explorer
├── css/
│   ├── pcb.css               # Dark solder-mask PCB theme, HUD, chapter rail, and cinema deck styles
│   └── classic.css           # Light printable CV & filter grid styles
├── js/
│   ├── pcb-core.js           # Pure RNG, smoothstep, trace math, telemetry, and camera interpolation
│   ├── reels.js              # Project visualizers, 4 hobby cinema renderers, and crossfade transition deck
│   ├── pcb-app.js            # Multi-layer PCB & HUD orchestrator
│   └── classic.js            # Category filters, multi-token search, and evidence toggles
└── tests/
    └── site.test.mjs         # Contract, CV, 14-repo, telemetry, canvas reel, and filter tests
```

## Local Preview & Verification

Requires **Node.js `>=20.0.0`** to run the automated tests, or open `index.html` / `classic.html` directly in a browser:

```powershell
npm test
```
