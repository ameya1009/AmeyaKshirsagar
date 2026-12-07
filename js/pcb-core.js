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

  function clampMotionSpeed(reducedMotion) {
    return reducedMotion ? 0 : 1;
  }

  function computeTransitionBlend(progress) {
    var p = Math.max(0, Math.min(1, Number(progress) || 0));
    return Math.sin(p * Math.PI);
  }

  /**
   * Projects a 3D world point {x, y, z} into 2D screen coordinates {x, y, scale, depth}
   * using perspective foreshortening and dual-axis rotation (pitch/yaw).
   */
  function project3D(point, camera, viewportW, viewportH, fov) {
    var focal = Number(fov) > 0 ? Number(fov) : 720;
    var pitch = (camera && camera.pitch) || 0;
    var yaw = (camera && camera.yaw) || 0;

    var dx = point.x - ((camera && camera.x) || 0);
    var dy = point.y - ((camera && camera.y) || 0);
    var dz = point.z - ((camera && camera.z) || 0);

    // Yaw rotation around Y axis
    var cosY = Math.cos(yaw);
    var sinY = Math.sin(yaw);
    var rx = dx * cosY + dz * sinY;
    var rz1 = -dx * sinY + dz * cosY;

    // Pitch rotation around X axis
    var cosP = Math.cos(pitch);
    var sinP = Math.sin(pitch);
    var ry = dy * cosP - rz1 * sinP;
    var rz = dy * sinP + rz1 * cosP;

    var denom = focal + rz;
    var safeDenom = denom > 40 ? denom : 40;
    var scale = focal / safeDenom;

    return {
      x: viewportW / 2 + rx * scale,
      y: viewportH / 2 + ry * scale,
      scale: scale,
      depth: rz
    };
  }

  /**
   * Computes layered 3D parallax offset for sub-board copper planes (wz != 0)
   * relative to the current camera look-angle and optical magnification.
   */
  function computeLayerParallax(layerZ, tiltX, tiltY, zoom) {
    var zVal = Number(layerZ) || 0;
    var tx = Math.max(-1, Math.min(1, Number(tiltX) || 0));
    var ty = Math.max(-1, Math.min(1, Number(tiltY) || 0));
    var zClamp = Math.max(0.4, Number(zoom) || 1);
    return {
      dx: -zVal * tx * (1.2 / Math.sqrt(zClamp)),
      dy: -zVal * ty * (1.2 / Math.sqrt(zClamp))
    };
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
    { x: 1600, y: 800, z: 0.44, r: 0, o: 0 },     // 0. s-hero
    { x: 780, y: 1380, z: 1.32, r: -2, o: 0.24 }, // 1. s-docodo
    { x: 2420, y: 1850, z: 1.38, r: 2, o: -0.24}, // 2. s-nexus
    { x: 800, y: 2350, z: 1.35, r: -1.5, o: 0.24},// 3. s-proxi
    { x: 2400, y: 2850, z: 1.4, r: 1.5, o: -0.24},// 4. s-lora
    { x: 820, y: 3350, z: 1.75, r: -1, o: 0.25 }, // 5. s-alu
    { x: 2380, y: 3850, z: 1.65, r: 1.2, o: -0.25},// 6. s-tooling
    { x: 860, y: 4320, z: 1.35, r: -0.8, o: 0.25},// 7. s-web
    { x: 1920, y: 4680, z: 1.0, r: 0, o: -0.22},  // 8. s-path
    { x: 1280, y: 4980, z: 0.95, r: 0, o: 0.22},  // 9. s-skills
    { x: 1600, y: 5420, z: 2.5, r: 0, o: 0 },     // 10. s-h1
    { x: 1560, y: 5420, z: 3.3, r: 2, o: 0 },     // 11. s-h2
    { x: 1640, y: 5420, z: 4.1, r: -2, o: 0 },    // 12. s-h3
    { x: 1600, y: 5420, z: 5.1, r: 0, o: 0 },     // 13. s-h4
    { x: 1600, y: 6120, z: 0.68, r: 0, o: 0.16 }  // 14. s-contact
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

  var LAYER_TELEMETRY = [
    { id: "s-hero", code: "00", label: "MAIN BOARD", layer: "SOLDER MASK", mag: 0.4 },
    { id: "s-docodo", code: "01", label: "DOCODO SAAS", layer: "TOP COPPER", mag: 2.8 },
    { id: "s-nexus", code: "02", label: "NEXUSFLOW IOT", layer: "SIGNAL BUS", mag: 3.4 },
    { id: "s-proxi", code: "03", label: "PROXISPEAK 3D", layer: "DSP ROUTING", mag: 3.2 },
    { id: "s-lora", code: "04", label: "LORA ESP32 RF", layer: "SUB-GHZ TRACE", mag: 3.8 },
    { id: "s-alu", code: "05", label: "RTL SILICON LAB", layer: "SILICON DIE", mag: 12.5 },
    { id: "s-tooling", code: "06", label: "CLI VERIFIERS", layer: "GATE ARRAY", mag: 9.6 },
    { id: "s-web", code: "07", label: "WEB 3D SHADERS", layer: "DISPLAY BUS", mag: 4.5 },
    { id: "s-path", code: "08", label: "TRACK RECORD", layer: "BACKPLANE", mag: 1.8 },
    { id: "s-skills", code: "09", label: "TECH MATRIX", layer: "TESTBENCH I/O", mag: 1.5 },
    { id: "s-h1", code: "10", label: "BADMINTON", layer: "CORE CELL A1", mag: 24.0 },
    { id: "s-h2", code: "11", label: "CHESS", layer: "CORE CELL B2", mag: 34.0 },
    { id: "s-h3", code: "12", label: "SINGING", layer: "CORE CELL C3", mag: 42.0 },
    { id: "s-h4", code: "13", label: "SWIMMING", layer: "WAFER DIE MAX", mag: 54.0 },
    { id: "s-contact", code: "14", label: "I/O HEADER", layer: "EDGE FINGERS", mag: 0.7 }
  ];

  function computeZoomTelemetry(sectionIndex, progress) {
    var idx = Math.max(0, Math.min(LAYER_TELEMETRY.length - 1, sectionIndex | 0));
    var nextIdx = Math.min(LAYER_TELEMETRY.length - 1, idx + 1);
    var a = LAYER_TELEMETRY[idx];
    var b = LAYER_TELEMETRY[nextIdx];
    var s = smoothstep(progress || 0);
    var mag = a.mag + (b.mag - a.mag) * s;
    var active = s < 0.5 ? a : b;
    return {
      code: active.code,
      label: active.label,
      layer: active.layer,
      magText: mag.toFixed(1) + "x"
    };
  }

  function computeCameraTarget(sectionCenters, viewportHeight, viewportWidth, keyframes) {
    var kf = keyframes || DEFAULT_KEYFRAMES;
    if (!Array.isArray(sectionCenters) || sectionCenters.length < 2 || kf.length < 2) {
      return { x: kf[0].x, y: kf[0].y, z: kf[0].z, r: kf[0].r, o: kf[0].o, index: 0, progress: 0 };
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
      o: isSmall ? 0 : a.o + (b.o - a.o) * s,
      index: i,
      progress: f
    };
  }

  var api = {
    BOARD_WIDTH: BOARD_WIDTH,
    BOARD_HEIGHT: BOARD_HEIGHT,
    DEFAULT_KEYFRAMES: DEFAULT_KEYFRAMES,
    DEFAULT_CHIPS: DEFAULT_CHIPS,
    LAYER_TELEMETRY: LAYER_TELEMETRY,
    createSeededRng: createSeededRng,
    smoothstep: smoothstep,
    clampMotionSpeed: clampMotionSpeed,
    computeTransitionBlend: computeTransitionBlend,
    project3D: project3D,
    computeLayerParallax: computeLayerParallax,
    prepareTrace: prepareTrace,
    sampleTracePoint: sampleTracePoint,
    chamferPath: chamferPath,
    computeZoomTelemetry: computeZoomTelemetry,
    computeCameraTarget: computeCameraTarget
  };

  root.PcbCore = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
