(function (root) {
  "use strict";

  var BOARD_WIDTH = 3200;
  var BOARD_HEIGHT = 6600;

  function createSeededRng(seed) {
    var a = seed | 0;
    return function nextRandom() {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function smoothstep(t) {
    var clamped = Math.max(0, Math.min(1, t));
    return clamped * clamped * (3 - 2 * clamped);
  }

  function prepareTrace(trace) {
    if (!trace || !Array.isArray(trace.p) || trace.p.length === 0) {
      throw new Error("Trace must contain at least one point.");
    }
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    var cumulative = [0];
    var totalLen = 0;

    for (var i = 0; i < trace.p.length; i++) {
      var pt = trace.p[i];
      if (pt[0] < minX) minX = pt[0];
      if (pt[0] > maxX) maxX = pt[0];
      if (pt[1] < minY) minY = pt[1];
      if (pt[1] > maxY) maxY = pt[1];
      if (i > 0) {
        var prev = trace.p[i - 1];
        totalLen += Math.hypot(pt[0] - prev[0], pt[1] - prev[1]);
        cumulative.push(totalLen);
      }
    }

    return {
      p: trace.p,
      w: trace.w,
      pulse: trace.pulse,
      ph: trace.ph,
      bus: trace.bus,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      rad: Math.hypot(maxX - minX, maxY - minY) / 2 + 20,
      c: cumulative,
      L: totalLen
    };
  }

  function sampleTracePoint(trace, distance) {
    var d = Math.max(0, Math.min(trace.L, distance));
    var i = 1;
    while (i < trace.c.length - 1 && trace.c[i] < d) {
      i++;
    }
    var a = trace.p[i - 1];
    var b = trace.p[i] || a;
    var segLen = trace.c[i] - trace.c[i - 1];
    var u = segLen > 0 ? (d - trace.c[i - 1]) / segLen : 0;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  }

  function chamferPath(points, radius) {
    if (!Array.isArray(points) || points.length <= 2) {
      return Array.isArray(points) ? points.slice() : [];
    }
    var out = [points[0]];
    for (var i = 1; i < points.length - 1; i++) {
      var a = points[i - 1];
      var b = points[i];
      var next = points[i + 1];
      var d1 = Math.hypot(a[0] - b[0], a[1] - b[1]);
      var d2 = Math.hypot(next[0] - b[0], next[1] - b[1]);
      if (d1 === 0 || d2 === 0) {
        out.push(b);
        continue;
      }
      var l1 = Math.min(radius, d1 / 2.5);
      var l2 = Math.min(radius, d2 / 2.5);
      out.push(
        [b[0] + ((a[0] - b[0]) / d1) * l1, b[1] + ((a[1] - b[1]) / d1) * l1],
        [b[0] + ((next[0] - b[0]) / d2) * l2, b[1] + ((next[1] - b[1]) / d2) * l2]
      );
    }
    out.push(points[points.length - 1]);
    return out;
  }

  var DEFAULT_KEYFRAMES = [
    { x: 1600, y: 800, z: 0.4, r: 0, o: 0 },     // 0. s-hero
    { x: 780, y: 1380, z: 1.3, r: -2, o: 0.2 },  // 1. s-docodo
    { x: 2420, y: 1850, z: 1.3, r: 2, o: -0.2 }, // 2. s-nexus
    { x: 800, y: 2350, z: 1.3, r: -1.5, o: 0.2 },// 3. s-proxi
    { x: 2400, y: 2850, z: 1.3, r: 1.5, o: -0.2},// 4. s-lora
    { x: 820, y: 3350, z: 1.25, r: -1, o: 0.2 }, // 5. s-alu (Hardware & RTL)
    { x: 2380, y: 3850, z: 1.25, r: 1.2, o: -0.2},// 6. s-tooling (CLI & Backend Tooling)
    { x: 860, y: 4320, z: 1.15, r: -0.8, o: 0.2},// 7. s-web (Web & 3D Showcase)
    { x: 1920, y: 4680, z: 0.9, r: 0, o: -0.18}, // 8. s-path (Experience & Education)
    { x: 1280, y: 4980, z: 0.85, r: 0, o: 0.18}, // 9. s-skills
    { x: 1600, y: 5420, z: 2.4, r: 0, o: 0 },    // 10. s-h1 (Badminton)
    { x: 1560, y: 5420, z: 3.1, r: 2, o: 0 },    // 11. s-h2 (Chess)
    { x: 1640, y: 5420, z: 3.8, r: -2, o: 0 },   // 12. s-h3 (Singing)
    { x: 1600, y: 5420, z: 4.6, r: 0, o: 0 },    // 13. s-h4 (Swimming)
    { x: 1600, y: 6120, z: 0.7, r: 0, o: 0.15 }  // 14. s-contact
  ];

  var DEFAULT_CHIPS = [
    [780, 1380, "DOCODO", 500],
    [2420, 1850, "NEXUSFLOW", 500],
    [800, 2350, "PROXISPEAK", 500],
    [2400, 2850, "LORA·ESP32", 500],
    [820, 3350, "RTL·VERILOG", 480],
    [2380, 3850, "CLI·SHIELD", 480],
    [860, 4320, "WEB·THREE", 460],
    [1600, 5420, "OFF·DUTY", 1300]
  ];

  function computeCameraTarget(sectionCenters, viewportHeight, viewportWidth, keyframes) {
    var kf = keyframes || DEFAULT_KEYFRAMES;
    if (!Array.isArray(sectionCenters) || sectionCenters.length < 2 || kf.length < 2) {
      return { x: kf[0].x, y: kf[0].y, z: kf[0].z, r: kf[0].r, o: kf[0].o };
    }

    var vc = viewportHeight / 2;
    var i = 0;
    while (i < sectionCenters.length - 2 && sectionCenters[i + 1] < vc) {
      i++;
    }
    var span = sectionCenters[i + 1] - sectionCenters[i];
    var f = span !== 0 ? Math.max(0, Math.min(1, (vc - sectionCenters[i]) / span)) : 0;
    var s = smoothstep(f);
    var a = kf[Math.min(i, kf.length - 1)];
    var b = kf[Math.min(i + 1, kf.length - 1)];
    var scaleFactor = Math.max(0.62, Math.min(1.3, viewportWidth / 1150));
    var isSmall = viewportWidth < 780;

    return {
      x: a.x + (b.x - a.x) * s,
      y: a.y + (b.y - a.y) * s,
      z:
        Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * s) *
        scaleFactor *
        (1 - 0.22 * Math.sin(Math.PI * s)),
      r: a.r + (b.r - a.r) * s,
      o: isSmall ? 0 : a.o + (b.o - a.o) * s
    };
  }

  var api = {
    BOARD_WIDTH: BOARD_WIDTH,
    BOARD_HEIGHT: BOARD_HEIGHT,
    DEFAULT_KEYFRAMES: DEFAULT_KEYFRAMES,
    DEFAULT_CHIPS: DEFAULT_CHIPS,
    createSeededRng: createSeededRng,
    smoothstep: smoothstep,
    prepareTrace: prepareTrace,
    sampleTracePoint: sampleTracePoint,
    chamferPath: chamferPath,
    computeCameraTarget: computeCameraTarget
  };

  root.PcbCore = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
