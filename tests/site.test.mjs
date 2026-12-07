import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const require = createRequire(import.meta.url);

const PcbCore = require(path.join(ROOT, "js", "pcb-core.js"));
const Reels = require(path.join(ROOT, "js", "reels.js"));
const Classic = require(path.join(ROOT, "js", "classic.js"));

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripTags(html) {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function createSpyCanvasContext() {
  const ops = [];
  const noopGrad = () => ({ addColorStop() {} });
  return {
    ops,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    shadowColor: "",
    shadowBlur: 0,
    save() { ops.push("save"); },
    restore() { ops.push("restore"); },
    fillRect(...a) { ops.push(["fillRect", ...a]); },
    strokeRect(...a) { ops.push(["strokeRect", ...a]); },
    clearRect(...a) { ops.push(["clearRect", ...a]); },
    beginPath() { ops.push("beginPath"); },
    closePath() { ops.push("closePath"); },
    moveTo(...a) { ops.push(["moveTo", ...a]); },
    lineTo(...a) { ops.push(["lineTo", ...a]); },
    arc(...a) { ops.push(["arc", ...a]); },
    ellipse(...a) { ops.push(["ellipse", ...a]); },
    stroke() { ops.push("stroke"); },
    fill() { ops.push("fill"); },
    fillText(txt) { ops.push(["fillText", txt]); },
    translate() {},
    rotate() {},
    setLineDash() {},
    createLinearGradient: noopGrad,
    createRadialGradient: noopGrad
  };
}

const EXPECTED_REPOS = [
  "Docodo.in",
  "-NexusFlow-Visual-IoT-Telemetry-Rule-Engine",
  "ProxiSpeak-Geospatial-Proximity-Audio-Ecosystem",
  "KTILP",
  "Cafesample",
  "Buildersample",
  "rtl-uart-controller-verilog",
  "RTL-to-GDSII-8bit-ALU",
  "rtl-to-gdsii-full-adder-synopsys",
  "Jarves",
  "verilog-rtl-verifier",
  "api-contract-shield",
  "ci-flake-triage",
  "mqtt-frame-lab"
];

test("required files exist, local asset references resolve, and no module scripts block file:// usage", () => {
  const requiredFiles = [
    "index.html",
    "classic.html",
    "css/pcb.css",
    "css/classic.css",
    "js/pcb-core.js",
    "js/reels.js",
    "js/pcb-app.js",
    "js/classic.js",
    ".gitattributes",
    ".gitignore",
    "package.json",
    "README.md"
  ];
  for (const relPath of requiredFiles) {
    const abs = path.join(ROOT, relPath);
    assert.equal(fs.existsSync(abs), true, `Missing required file: ${relPath}`);
    assert.ok(fs.statSync(abs).size > 0, `File is empty: ${relPath}`);
  }

  for (const htmlFile of ["index.html", "classic.html"]) {
    const html = readText(htmlFile);
    assert.doesNotMatch(
      html,
      /<script[^>]*type=["']module["']/i,
      `${htmlFile} must avoid type="module" so file:// opens cleanly`
    );

    const localRefs = [...html.matchAll(/(?:^|\s)(?:href|src)="([^"]+)"/g)]
      .map((m) => m[1].split("#")[0])
      .filter(
        (target) =>
          target.length > 0 &&
          !target.startsWith("http://") &&
          !target.startsWith("https://") &&
          !target.startsWith("mailto:") &&
          !target.startsWith("tel:")
      );

    for (const relTarget of localRefs) {
      assert.equal(
        fs.existsSync(path.join(ROOT, relTarget)),
        true,
        `Broken local reference "${relTarget}" in ${htmlFile}`
      );
    }
  }
});

test("PCB index.html scenes align with PcbCore keyframes/telemetry and include all 14 repos, 7 project reels, and hobby cinema deck", () => {
  const html = readText("index.html");
  const text = stripTags(html);

  const sceneMatches = [...html.matchAll(/<section\s+class="scene\b/g)];
  assert.equal(
    sceneMatches.length,
    PcbCore.DEFAULT_KEYFRAMES.length,
    `Expected ${PcbCore.DEFAULT_KEYFRAMES.length} .scene sections matching DEFAULT_KEYFRAMES, got ${sceneMatches.length}`
  );
  assert.equal(PcbCore.LAYER_TELEMETRY.length, sceneMatches.length);

  for (const id of ["pcb", "hud-mag", "hud-layer", "hud-scene", "chapter-rail", "hobby-deck", "hobby-master-canvas", "h1c", "h2c", "h3c", "h4c"]) {
    assert.match(html, new RegExp(`id="${id}"`), `Missing element #${id}`);
  }

  for (const projReel of Reels.PROJECT_REELS) {
    assert.match(html, new RegExp(`data-reel="${projReel.id}"`), `Missing project reel canvas for ${projReel.id}`);
  }

  for (const repo of EXPECTED_REPOS) {
    const expectedUrl = `https://github.com/ameya1009/${repo}`;
    assert.ok(html.includes(expectedUrl), `PCB index.html missing GitHub repo link: ${expectedUrl}`);
  }

  assert.doesNotMatch(html, /dashboardsample/i, "Empty dashboardsample repo must not appear");

  for (const cvFact of [
    "Ameya Kshirsagar",
    "ameyakshirsagar02@gmail.com",
    "+91 9284310604",
    "MMCOE",
    "NLPC-2026",
    "HiveMQ MQTT Associate",
    "Badminton",
    "Chess",
    "Singing",
    "Swimming",
    "Classic view"
  ]) {
    assert.ok(text.includes(cvFact), `Missing CV/portfolio fact in index.html: ${cvFact}`);
  }
});

test("classic.html includes printable CV sections and all 14 verified project cards", () => {
  const html = readText("classic.html");
  const text = stripTags(html);
  const cardMatches = [...html.matchAll(/<article\s+class="project-card card"[^>]*data-repo="([^"]+)"/g)].map(
    (m) => decodeHtmlEntities(m[1])
  );

  assert.equal(cardMatches.length, 14, `Expected 14 project cards in classic.html, found ${cardMatches.length}`);
  for (const repo of EXPECTED_REPOS) {
    assert.ok(cardMatches.includes(repo), `classic.html missing card for ${repo}`);
  }
  assert.match(html, /href="index\.html"/, "classic.html must link back to PCB index.html");
  assert.match(html, /id="print-cv-btn"/, "classic.html must include Print CV button");
  assert.ok(text.includes("Ameya Shailesh Kshirsagar"));
  assert.ok(text.includes("Software Engineering Intern — Team Lead"));
  assert.ok(text.includes("RTL to GDSII using Synopsys EDA"));
});

test("PcbCore math and telemetry helpers compute deterministic traces, zooms, and transition curves", () => {
  const r1 = PcbCore.createSeededRng(11);
  const r2 = PcbCore.createSeededRng(11);
  assert.equal(r1(), r2());
  assert.equal(PcbCore.clampMotionSpeed(true), 0);
  assert.equal(PcbCore.clampMotionSpeed(false), 1);
  assert.equal(PcbCore.computeTransitionBlend(0), 0);
  assert.ok(Math.abs(PcbCore.computeTransitionBlend(0.5) - 1) < 1e-6);

  const telem0 = PcbCore.computeZoomTelemetry(0, 0);
  assert.equal(telem0.magText, "0.4x");
  assert.equal(telem0.layer, "SOLDER MASK");

  const telem13 = PcbCore.computeZoomTelemetry(13, 0);
  assert.equal(telem13.magText, "54.0x");
  assert.equal(telem13.layer, "WAFER DIE MAX");

  const trace = PcbCore.prepareTrace({ p: [[0, 0], [100, 0], [100, 100]], w: 8, pulse: true, ph: 0, bus: 0 });
  assert.equal(trace.L, 200);
  assert.deepEqual(PcbCore.sampleTracePoint(trace, 50), [50, 0]);
  assert.deepEqual(PcbCore.sampleTracePoint(trace, 150), [100, 50]);

  const front = PcbCore.project3D({ x: 100, y: 0, z: -100 }, { x: 0, y: 0, z: -500, pitch: 0, yaw: 0 }, 800, 600, 400);
  const back = PcbCore.project3D({ x: 100, y: 0, z: 100 }, { x: 0, y: 0, z: -500, pitch: 0, yaw: 0 }, 800, 600, 400);
  assert.ok(front.scale > back.scale, "3D perspective projection must shrink deeper points");

  const par = PcbCore.computeLayerParallax(-34, 0.5, -0.5, 1.0);
  assert.ok(par.dx > 0 && par.dy < 0, "Sub-layer parallax must shift opposite pointer tilt");

  const targetMobile = PcbCore.computeCameraTarget([0, 1000], 800, 375);
  assert.equal(targetMobile.o, 0);
});

test("Reels render all 7 project visualizers, 4 hobby sequences, and crossfade transitions cleanly", () => {
  assert.equal(Reels.PROJECT_REELS.length, 7);
  assert.equal(Reels.HOBBY_REELS.length, 4);
  assert.equal(Reels.getNextChapterId("badminton", 1), "chess");
  assert.equal(Reels.getNextChapterId("swimming", 1), "badminton");
  assert.equal(Reels.getNextChapterId("badminton", -1), "swimming");
  assert.equal(Reels.formatTimecode(65.5), "00:01:05:12");

  for (const angle of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
    const centerPt = Reels.projectScenePoint(0, 0, 0, 500, 230, 380, angle, 0.35, 70);
    assert.ok(
      Math.abs(centerPt.x - 250) < 1 && Math.abs(centerPt.y - 115) < 1,
      `3D origin must remain centered at yaw=${angle}, got (${centerPt.x}, ${centerPt.y})`
    );
  }

  for (const reel of Reels.PROJECT_REELS) {
    const spy = createSpyCanvasContext();
    Reels.renderProjectFrame(reel.id, spy, 460, 200, 1.25);
    assert.ok(spy.ops.length > 5, `Project reel "${reel.id}" emitted too few canvas draw calls`);
  }

  for (const hobby of Reels.HOBBY_REELS) {
    const spy = createSpyCanvasContext();
    Reels.renderHobbyFrame(hobby.id, spy, 960, 400, 1.25);
    assert.ok(spy.ops.length > 10, `Hobby reel "${hobby.id}" emitted too few canvas draw calls`);
  }

  const xfadeSpy = createSpyCanvasContext();
  Reels.renderCrossfadeTransition(xfadeSpy, 960, 400, 0.5);
  assert.ok(xfadeSpy.ops.some((op) => Array.isArray(op) && op[0] === "fillRect"));
});

test("Classic.filterProjects and toggleEvidenceState filter categories and search tokens cleanly", () => {
  const sample = [
    { repo: "Jarves", category: "Test & Developer Tooling", stack: "TypeScript, CLI", description: "Workflow CLI", evidence: "12 passed" },
    { repo: "RTL-to-GDSII-8bit-ALU", category: "Hardware & RTL", stack: "Verilog, SDC", description: "8-bit ALU", evidence: "33 links" }
  ];

  assert.equal(Classic.filterProjects(sample, "All", "").length, 2);
  assert.equal(Classic.filterProjects(sample, "Hardware & RTL", "").length, 1);
  assert.equal(Classic.filterProjects(sample, "All", "verilog 33").length, 1);
  assert.equal(Classic.filterProjects(sample, "All", "unknown-token").length, 0);
  assert.equal(Classic.toggleEvidenceState(false), true);
  assert.equal(Classic.toggleEvidenceState(true), false);
});
