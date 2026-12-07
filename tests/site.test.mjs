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

test("PCB index.html scenes align with PcbCore keyframes and include all 14 GitHub repos, hobbies, and CV facts", () => {
  const html = readText("index.html");
  const text = stripTags(html);

  const sceneMatches = [...html.matchAll(/<section\s+class="scene\b/g)];
  assert.equal(
    sceneMatches.length,
    PcbCore.DEFAULT_KEYFRAMES.length,
    `Expected ${PcbCore.DEFAULT_KEYFRAMES.length} .scene sections matching DEFAULT_KEYFRAMES, got ${sceneMatches.length}`
  );

  for (const canvasId of ["pcb", "h1c", "h2c", "h3c", "h4c"]) {
    assert.match(html, new RegExp(`id="${canvasId}"`), `Missing canvas #${canvasId}`);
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

test("PcbCore math helpers compute deterministic traces, chamfered corners, and viewport camera interpolation", () => {
  const r1 = PcbCore.createSeededRng(11);
  const r2 = PcbCore.createSeededRng(11);
  assert.equal(r1(), r2(), "Seeded RNG must be reproducible");

  assert.equal(PcbCore.smoothstep(-1), 0);
  assert.equal(PcbCore.smoothstep(0.5), 0.5);
  assert.equal(PcbCore.smoothstep(2), 1);

  const trace = PcbCore.prepareTrace({ p: [[0, 0], [100, 0], [100, 100]], w: 8, pulse: true, ph: 0, bus: 0 });
  assert.equal(trace.L, 200);
  assert.equal(trace.cx, 50);
  assert.equal(trace.cy, 50);
  assert.deepEqual(PcbCore.sampleTracePoint(trace, 50), [50, 0]);
  assert.deepEqual(PcbCore.sampleTracePoint(trace, 150), [100, 50]);

  const chamfered = PcbCore.chamferPath([[0, 0], [100, 0], [100, 100]], 20);
  assert.equal(chamfered.length, 4);
  assert.deepEqual(chamfered[1], [80, 0]);
  assert.deepEqual(chamfered[2], [100, 20]);

  const targetDesktop = PcbCore.computeCameraTarget([450, 1450], 900, 1440);
  assert.equal(targetDesktop.x, PcbCore.DEFAULT_KEYFRAMES[0].x);
  assert.equal(targetDesktop.y, PcbCore.DEFAULT_KEYFRAMES[0].y);

  const targetMid = PcbCore.computeCameraTarget([0, 1000], 1000, 1150);
  assert.equal(targetMid.x, (PcbCore.DEFAULT_KEYFRAMES[0].x + PcbCore.DEFAULT_KEYFRAMES[1].x) / 2);

  const targetMobile = PcbCore.computeCameraTarget([0, 1000], 800, 375);
  assert.equal(targetMobile.o, 0, "Mobile viewport must zero horizontal camera offset");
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
