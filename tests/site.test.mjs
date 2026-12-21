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

const EXPECTED_VIDEOS = [
  "assets/docodo.mp4",
  "assets/nexusflow.mp4",
  "assets/proxispeak.mp4",
  "assets/lora.mp4",
  "assets/silicon.mp4",
  "assets/tooling.mp4",
  "assets/web3d.mp4",
  "assets/badminton.mp4",
  "assets/chess.mp4",
  "assets/singing.mp4",
  "assets/swimming.mp4",
  "assets/showreel-combined.mp4"
];

test("required files and all 12 4K MP4 videos exist cleanly without module script blockers", () => {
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
    "README.md",
    ...EXPECTED_VIDEOS
  ];
  for (const relPath of requiredFiles) {
    const abs = path.join(ROOT, relPath);
    assert.equal(fs.existsSync(abs), true, `Missing required file: ${relPath}`);
    const sz = fs.statSync(abs).size;
    assert.ok(sz > 0, `File is empty: ${relPath}`);
    if (relPath.endsWith(".mp4")) {
      assert.ok(sz > 100000, `MP4 file unexpectedly small (<100KB): ${relPath} (${sz} bytes)`);
      assert.ok(sz < 50 * 1024 * 1024, `MP4 file exceeds 50MB warning limit: ${relPath} (${sz} bytes)`);
    }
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

test("PCB index.html scenes align with PcbCore keyframes/telemetry and wire all 12 distinct 4K videos + 14 repos", () => {
  const html = readText("index.html");
  const text = stripTags(html);

  const sceneMatches = [...html.matchAll(/<section\s+class="scene\b/g)];
  assert.equal(
    sceneMatches.length,
    PcbCore.DEFAULT_KEYFRAMES.length,
    `Expected ${PcbCore.DEFAULT_KEYFRAMES.length} .scene sections matching DEFAULT_KEYFRAMES, got ${sceneMatches.length}`
  );
  assert.equal(PcbCore.LAYER_TELEMETRY.length, sceneMatches.length);

  for (const id of ["pcb", "hud-mag", "hud-layer", "hud-scene", "chapter-rail", "hobby-deck", "hobby-master-video", "h1v", "h2v", "h3v", "h4v"]) {
    assert.match(html, new RegExp(`id="${id}"`), `Missing element #${id}`);
  }

  for (const vidPath of EXPECTED_VIDEOS) {
    assert.ok(html.includes(`src="${vidPath}"`), `index.html missing <video src="${vidPath}">`);
  }

  assert.doesNotMatch(html, /<video[^>]*\shidden[\s>]/i, "Showcase videos must not be hidden");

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

test("PcbCore math, 3D perspective, and telemetry helpers compute deterministic results", () => {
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

  const front = PcbCore.project3D({ x: 100, y: 0, z: -100 }, { x: 0, y: 0, z: -500, pitch: 0, yaw: 0 }, 800, 600, 400);
  const back = PcbCore.project3D({ x: 100, y: 0, z: 100 }, { x: 0, y: 0, z: -500, pitch: 0, yaw: 0 }, 800, 600, 400);
  assert.ok(front.scale > back.scale, "3D perspective projection must shrink deeper points");

  const par = PcbCore.computeLayerParallax(-34, 0.5, -0.5, 1.0);
  assert.ok(par.dx > 0 && par.dy < 0, "Sub-layer parallax must shift opposite pointer tilt");
});

test("Reels chapter metadata and switcher cover all 7 project MP4s, 4 hobbies, and combined showreel", () => {
  assert.equal(Reels.PROJECT_REELS.length, 7);
  assert.equal(Reels.HOBBY_REELS.length, 5);
  assert.equal(Reels.getChapterById("combined").src, "assets/showreel-combined.mp4");
  assert.equal(Reels.getNextChapterId("combined", 1), "badminton");
  assert.equal(Reels.getNextChapterId("badminton", 1), "chess");
  assert.equal(Reels.getNextChapterId("swimming", 1), "combined");
  assert.equal(Reels.getNextChapterId("combined", -1), "swimming");
  assert.equal(Reels.formatTimecode(65.5), "00:01:05:12");

  const centerPt = Reels.projectScenePoint(0, 0, 0, 500, 230, 380, Math.PI / 2, 0.35, 70);
  assert.ok(Math.abs(centerPt.x - 250) < 1 && Math.abs(centerPt.y - 115) < 1);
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

test("PCB index.html and pcb.css provide skip-link, main-content target, and labeled chapter-rail dots", () => {
  const html = readText("index.html");
  const css = readText("css/pcb.css");

  assert.match(
    html,
    /<a\b[^>]*class="skip-link"[^>]*href="#main-content"[^>]*>Skip to main content<\/a>/,
    "index.html must include .skip-link pointing to #main-content"
  );
  assert.match(
    html,
    /<main\b[^>]*id="main-content"/,
    "index.html <main> must expose id=\"main-content\""
  );
  assert.match(css, /\.skip-link\s*\{/, "css/pcb.css must define .skip-link styles");
  assert.match(css, /\.skip-link:focus\s*\{/, "css/pcb.css must define .skip-link:focus styles");

  const railMatch = html.match(/<nav\b[^>]*id="chapter-rail"[^>]*>([\s\S]*?)<\/nav>/);
  assert.ok(railMatch, "index.html must include #chapter-rail nav");
  const dotLinks = [...railMatch[1].matchAll(/<a\b([^>]*)>/g)].map((m) => m[1]);
  assert.equal(dotLinks.length, PcbCore.DEFAULT_KEYFRAMES.length, "Every scene must have a #chapter-rail dot");

  for (const attrs of dotLinks) {
    const titleMatch = attrs.match(/\btitle="([^"]+)"/);
    const ariaMatch = attrs.match(/\baria-label="([^"]+)"/);
    assert.ok(titleMatch && titleMatch[1].trim().length > 0, `Chapter rail link missing title: <a ${attrs}>`);
    assert.ok(ariaMatch && ariaMatch[1].trim().length > 0, `Chapter rail link missing aria-label: <a ${attrs}>`);
    assert.equal(
      ariaMatch[1],
      titleMatch[1],
      `Chapter rail aria-label "${ariaMatch[1]}" must match title "${titleMatch[1]}"`
    );
  }
});
