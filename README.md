# Ameya Kshirsagar — Engineering Portfolio & CV

Interactive PCB-canvas scroll showcase (`index.html`) paired with a printable Classic CV and 14-repository verification explorer (`classic.html`), designed with zero runtime npm dependencies and no build step (`file://` and static hosting ready).

## Features

- **Interactive PCB Board Showcase ([index.html](./index.html), [js/pcb-core.js](./js/pcb-core.js), [js/pcb-app.js](./js/pcb-app.js)):**
  - Seeded copper/cyan Canvas 2D printed-circuit board (`3200 x 6600`) with signal pulses, chamfered bus routing, and `15` camera keyframes synchronized with scroll scenes (`#s-hero` through `#s-contact`).
  - Covers `Docodo` (with live `docodo.in` embed window), `NexusFlow`, `ProxiSpeak`, `Off-grid LoRa alerts` (`NLPC-2026`), Hardware & RTL Verification (`verilog-rtl-verifier`, `RTL-to-GDSII-8bit-ALU`, `rtl-uart-controller-verilog`, `rtl-to-gdsii-full-adder-synopsys`), Developer & API Tooling (`Jarves`, `api-contract-shield`, `ci-flake-triage`, `mqtt-frame-lab`), Interactive Web & 3D (`KTILP`, `Cafesample`, `Buildersample`), Experience, Skills, Education, Certifications, Contact, and 4 Canvas 2D off-duty vignettes (`Badminton`, `Chess`, `Singing`, `Swimming`) with `prefers-reduced-motion` support.
- **Classic View & Printable CV ([classic.html](./classic.html), [css/classic.css](./css/classic.css), [js/classic.js](./js/classic.js)):**
  - Searchable/filterable 14-repository grid (`Backend & SaaS`, `Test & Developer Tooling`, `Hardware & RTL`, `Web & 3D`) with collapsible command-verified evidence drawers and `@media print` CV rules.

## Project Structure

```text
AmeyaKshirsagar/
├── .github/workflows/ci.yml  # Node.js verification CI
├── .gitattributes            # Linguist language classification (HTML, CSS, JS, docs, vendored tests)
├── .gitignore
├── package.json
├── README.md
├── index.html                # Interactive PCB canvas showcase
├── classic.html              # Classic printable CV & filterable 14-project explorer
├── css/
│   ├── pcb.css               # Dark solder-mask PCB theme & responsive/print styles
│   └── classic.css           # Light printable CV & filter grid styles
├── js/
│   ├── pcb-core.js           # Pure RNG, smoothstep, trace math, and camera interpolation
│   ├── pcb-app.js            # Canvas PCB & hobby scene renderer
│   └── classic.js            # Category filters, multi-token search, and evidence toggles
└── tests/
    └── site.test.mjs         # Contract, CV, 14-repo, camera keyframe, and filter logic tests
```

## Local Preview & Verification

Requires **Node.js `>=20.0.0`** to run the automated tests, or open `index.html` / `classic.html` directly in a browser:

```powershell
npm test
```
