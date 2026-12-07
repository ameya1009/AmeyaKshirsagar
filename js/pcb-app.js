(function (root) {
  "use strict";

  var Core = root.PcbCore;
  if (!Core) {
    return;
  }

  function $(id) {
    return document.getElementById(id);
  }

  function drawChip(c, x, y, s, label, z) {
    var h = s / 2;
    var pn = Math.round(s / 34);
    var CH = "#E3BE6B";

    // 3D drop shadow & chamfered epoxy package thickness
    c.fillStyle = "rgba(0, 6, 10, 0.65)";
    c.fillRect(x - h + 18, y - h + 22, s, s);

    c.fillStyle = "#081217";
    c.fillRect(x - h, y - h, s, s);

    // Metallic bevel highlight + etched inner frame
    c.strokeStyle = "rgba(79, 209, 232, 0.25)";
    c.lineWidth = 4;
    c.strokeRect(x - h + 4, y - h + 4, s - 8, s - 8);
    c.strokeStyle = "rgba(227,190,107,.65)";
    c.lineWidth = 3;
    c.strokeRect(x - h + 14, y - h + 14, s - 28, s - 28);

    c.fillStyle = CH;
    var pw = s / (pn * 2.2);
    for (var i = 0; i < pn; i++) {
      var o = -h + (s * (i + 0.5)) / pn - pw / 4;
      c.fillRect(x + o, y - h - 34, pw / 2, 34);
      c.fillRect(x + o, y + h, pw / 2, 34);
      c.fillRect(x - h - 34, y + o, 34, pw / 2);
      c.fillRect(x + h, y + o, 34, pw / 2);
    }

    c.fillStyle = "#e9f3f4";
    c.beginPath();
    c.arc(x - h + 44, y - h + 44, 9, 0, 6.3);
    c.fill();
    c.font = "700 " + Math.round(s / 11) + "px ui-monospace,Menlo,monospace";
    c.textAlign = "center";
    c.fillText(label, x, y + s / 34);

    if (z > 1.25) {
      c.strokeStyle = "rgba(79,209,232,.26)";
      c.lineWidth = 2;
      for (var g = -h + 90; g < h - 90; g += 36) {
        c.beginPath();
        c.moveTo(x + g, y - h + 90);
        c.lineTo(x + g, y + h - 90);
        c.stroke();
        c.beginPath();
        c.moveTo(x - h + 90, y + g);
        c.lineTo(x + h - 90, y + g);
        c.stroke();
      }
    }
  }

  function drawBoardChrome(c, WW, WH) {
    c.strokeStyle = "rgba(227,190,107,.45)";
    c.lineWidth = 10;
    c.strokeRect(60, 60, WW - 120, WH - 120);

    c.fillStyle = "#E3BE6B";
    for (var fx = 900; fx <= 2300; fx += 44) {
      c.fillRect(fx, WH - 150, 22, 84);
    }

    [[180, 180, "FID1 · REV 4K"], [WW - 180, 180, "FID2 · AMEYA.PCB"]].forEach(function (fid) {
      c.strokeStyle = "#E3BE6B";
      c.lineWidth = 3;
      c.beginPath();
      c.arc(fid[0], fid[1], 24, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = "#E3BE6B";
      c.beginPath();
      c.arc(fid[0], fid[1], 9, 0, Math.PI * 2);
      c.fill();
      c.font = "700 18px ui-monospace,Menlo,monospace";
      c.textAlign = fid[0] < WW / 2 ? "left" : "right";
      c.fillText(fid[2], fid[0] + (fid[0] < WW / 2 ? 36 : -36), fid[1] + 6);
    });
  }

  function init() {
    if (root.Reels && typeof root.Reels.initReels === "function") {
      root.Reels.initReels();
    }

    var cv = $("pcb");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var small = innerWidth < 780;
    var W = 0;
    var H = 0;
    var dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
    var ptr = { x: 0, y: 0, tx: 0, ty: 0 };

    if (!reduce) {
      addEventListener(
        "mousemove",
        function (e) {
          ptr.tx = (e.clientX / Math.max(1, W) - 0.5) * 2;
          ptr.ty = (e.clientY / Math.max(1, H) - 0.5) * 2;
        },
        { passive: true }
      );
    }

    var h = $("h1");
    if (h) {
      h.innerHTML = h.textContent
        .split(" ")
        .map(function (w, i) {
          return '<span style="--i:' + i + '">' + w + "&nbsp;</span>";
        })
        .join("");
    }

    var bar = $("bar");
    addEventListener(
      "scroll",
      function () {
        var m = document.documentElement.scrollHeight - innerHeight;
        if (bar) {
          bar.style.transform = "scaleX(" + (m > 0 ? scrollY / m : 0) + ")";
        }
      },
      { passive: true }
    );

    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) e.target.classList.add("in");
        });
      },
      { threshold: 0.2 }
    );
    document.querySelectorAll(".rv,.film").forEach(function (n) {
      io.observe(n);
    });

    var toggleIframeBtn = $("toggle-docodo-live");
    var docodoWrap = $("docodo-iframe-wrap");
    var docodoIframe = $("docodo-iframe");
    if (toggleIframeBtn && docodoWrap && docodoIframe) {
      toggleIframeBtn.addEventListener("click", function () {
        var isHidden = docodoWrap.hasAttribute("hidden");
        if (isHidden) {
          if (!docodoIframe.getAttribute("src")) {
            docodoIframe.setAttribute("src", "https://docodo.in");
          }
          docodoWrap.removeAttribute("hidden");
          toggleIframeBtn.textContent = "Hide Live Preview";
          toggleIframeBtn.setAttribute("aria-expanded", "true");
        } else {
          docodoWrap.setAttribute("hidden", "");
          toggleIframeBtn.textContent = "Embed Live docodo.in";
          toggleIframeBtn.setAttribute("aria-expanded", "false");
        }
      });
    }

    var R = Core.createSeededRng(11);
    var WW = Core.BOARD_WIDTH;
    var WH = Core.BOARD_HEIGHT;
    var DX = [1, 1, 0, -1, -1, -1, 0, 1];
    var DY = [0, 1, 1, 1, 0, -1, -1, -1];
    var K = Core.DEFAULT_KEYFRAMES;
    var LM = Core.DEFAULT_CHIPS;

    var innerTraces = [];
    var traces = [];
    var comps = [];
    var ics = [];
    var NT = small ? 190 : 340;

    for (var mIdx = 0; mIdx < 90; mIdx++) {
      var ix = Math.round((R() * WW) / 40) * 40;
      var iy = Math.round((R() * WH) / 40) * 40;
      innerTraces.push([
        [ix, iy],
        [ix + (R() < 0.5 ? 240 : -240), iy],
        [ix + (R() < 0.5 ? 240 : -240), iy + 180]
      ]);
    }

    for (var i = 0; i < NT; i++) {
      var x = Math.round((R() * WW) / 20) * 20;
      var y = Math.round((R() * WH) / 20) * 20;
      var d = (R() * 8) | 0;
      var p = [[x, y]];
      var n = 3 + ((R() * 4) | 0);
      for (var k = 0; k < n; k++) {
        var l = Math.round((80 + R() * 320) / 20) * 20;
        x += DX[d] * l;
        y += DY[d] * l;
        p.push([x, y]);
        d = (d + (R() < 0.5 ? 1 : 7) + (R() < 0.2 ? 1 : 0)) % 8;
      }
      traces.push(Core.prepareTrace({ p: p, w: 6 + R() * 5, pulse: R() < 0.16, ph: R() * 1000, bus: 0 }));
    }

    var bus = [[K[1].x, K[1].y]];
    for (var j = 2; j < K.length - 1; j++) {
      if (j >= 10 && j < 14) continue;
      var a = bus[bus.length - 1];
      var b = [K[j].x, K[j].y];
      var midY = (a[1] + b[1]) / 2;
      bus.push([a[0], midY], [b[0], midY], b);
    }
    bus.push([1600, 5420], [1600, 6120]);
    traces.push(Core.prepareTrace({ p: Core.chamferPath(bus, 110), w: 16, pulse: 1, ph: 0, bus: 1 }));

    for (var q = 0; q < (small ? 120 : 240); q++) {
      comps.push({ x: R() * WW, y: R() * WH, v: R() < 0.5, s: 0.8 + R() * 0.8 });
    }
    for (q = 0; q < (small ? 10 : 24); q++) {
      ics.push({
        x: 200 + R() * (WW - 400),
        y: 200 + R() * (WH - 400),
        s: 120 + R() * 140,
        n: 5 + ((R() * 4) | 0),
        i: q
      });
    }

    var cam = { x: K[0].x, y: K[0].y, z: K[0].z, r: 0, o: 0 };
    var secs = [].slice.call(document.querySelectorAll(".scene"));
    var hudMag = $("hud-mag");
    var hudLayer = $("hud-layer");
    var hudScene = $("hud-scene");
    var railLinks = [].slice.call(document.querySelectorAll("#chapter-rail a"));

    function size() {
      W = innerWidth;
      H = innerHeight;
      small = W < 780;
      dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
      cv.width = W * dpr;
      cv.height = H * dpr;
    }
    addEventListener("resize", size);
    size();

    var CU = "#B98B3A";
    var CH = "#E3BE6B";
    var CY = "#4FD1E8";

    function frame(ts) {
      var T = reduce ? 0 : ts / 1000;
      var centers = secs.map(function (s) {
        var r = s.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      var tg = Core.computeCameraTarget(centers, H, W, K);
      var k = reduce ? 1 : 0.1;
      ["x", "y", "z", "r", "o"].forEach(function (prop) {
        cam[prop] += (tg[prop] - cam[prop]) * k;
      });
      ptr.x += (ptr.tx - ptr.x) * 0.08;
      ptr.y += (ptr.ty - ptr.y) * 0.08;

      var telem = Core.computeZoomTelemetry(tg.index, tg.progress);
      if (hudMag) hudMag.textContent = telem.magText;
      if (hudLayer) hudLayer.textContent = telem.layer;
      if (hudScene) hudScene.textContent = telem.code + " · " + telem.label;
      if (railLinks.length > 0) {
        var activeIdx = tg.progress < 0.5 ? tg.index : Math.min(secs.length - 1, tg.index + 1);
        railLinks.forEach(function (link, lIdx) {
          link.classList.toggle("is-active", lIdx === activeIdx);
        });
      }

      var c = ctx;
      var z = cam.z;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = "#051c24";
      c.fillRect(0, 0, W, H);
      c.translate(W / 2 + cam.o * W, H / 2);
      c.rotate((cam.r * Math.PI) / 180);
      c.scale(z, z);
      c.translate(-cam.x, -cam.y);

      var vr = Math.hypot(W, H) / 2 / z + 260;
      var lod = z > 0.55;
      c.lineCap = "round";
      c.lineJoin = "round";

      // Inner copper layer with true 3D depth parallax relative to camera/mouse
      var subParallax = Core.computeLayerParallax(-34, ptr.x + cam.o, ptr.y, z);
      c.save();
      c.translate(subParallax.dx, subParallax.dy);
      c.strokeStyle = "rgba(18, 92, 108, 0.25)";
      c.lineWidth = 4;
      innerTraces.forEach(function (it) {
        c.beginPath();
        c.moveTo(it[0][0], it[0][1]);
        c.lineTo(it[1][0], it[1][1]);
        c.lineTo(it[2][0], it[2][1]);
        c.stroke();
      });
      c.restore();

      if (z > 0.65) {
        c.strokeStyle = "rgba(79,209,232,.06)";
        c.lineWidth = 2;
        var x0 = Math.floor((cam.x - vr) / 200) * 200;
        var y0 = Math.floor((cam.y - vr) / 200) * 200;
        for (var gx = x0; gx < cam.x + vr; gx += 200) {
          c.beginPath();
          c.moveTo(gx, cam.y - vr);
          c.lineTo(gx, cam.y + vr);
          c.stroke();
        }
        for (var gy = y0; gy < cam.y + vr; gy += 200) {
          c.beginPath();
          c.moveTo(cam.x - vr, gy);
          c.lineTo(cam.x + vr, gy);
          c.stroke();
        }
      }

      drawBoardChrome(c, WW, WH);

      traces.forEach(function (t) {
        if (Math.hypot(t.cx - cam.x, t.cy - cam.y) > vr + t.rad) return;
        c.beginPath();
        t.p.forEach(function (pt, idx) {
          idx ? c.lineTo(pt[0], pt[1]) : c.moveTo(pt[0], pt[1]);
        });
        c.strokeStyle = CU;
        c.lineWidth = t.w;
        c.stroke();
        if (lod) {
          c.strokeStyle = "rgba(255,226,150,.35)";
          c.lineWidth = t.w * 0.3;
          c.stroke();
        }
        if (lod && !t.bus) {
          [t.p[0], t.p[t.p.length - 1]].forEach(function (pt) {
            c.fillStyle = CH;
            c.beginPath();
            c.arc(pt[0], pt[1], t.w * 1.1, 0, 6.3);
            c.fill();
            c.fillStyle = "#051c24";
            c.beginPath();
            c.arc(pt[0], pt[1], t.w * 0.45, 0, 6.3);
            c.fill();
          });
        }
        if (t.pulse) {
          var cnt = t.bus ? 12 : 2;
          var sp = t.bus ? 260 : 170;
          for (var idx2 = 0; idx2 < cnt; idx2++) {
            var pt2 = Core.sampleTracePoint(t, (T * sp + t.ph + (idx2 * t.L) / cnt) % t.L);
            c.fillStyle = "rgba(79,209,232,.24)";
            c.beginPath();
            c.arc(pt2[0], pt2[1], t.w * 2.0, 0, 6.3);
            c.fill();
            c.fillStyle = CY;
            c.beginPath();
            c.arc(pt2[0], pt2[1], t.w * 0.82, 0, 6.3);
            c.fill();
          }
        }
      });

      if (lod) {
        comps.forEach(function (o) {
          if (Math.abs(o.x - cam.x) > vr || Math.abs(o.y - cam.y) > vr) return;
          var w2 = o.v ? 24 * o.s : 50 * o.s;
          var h2 = o.v ? 50 * o.s : 24 * o.s;
          c.fillStyle = "rgba(0,0,0,0.45)";
          c.fillRect(o.x - w2 / 2 + 5, o.y - h2 / 2 + 6, w2, h2);
          c.fillStyle = "#14181b";
          c.fillRect(o.x - w2 / 2, o.y - h2 / 2, w2, h2);
          c.fillStyle = CH;
          if (o.v) {
            c.fillRect(o.x - w2 / 2, o.y - h2 / 2, w2, 9);
            c.fillRect(o.x - w2 / 2, o.y + h2 / 2 - 9, w2, 9);
          } else {
            c.fillRect(o.x - w2 / 2, o.y - h2 / 2, 9, h2);
            c.fillRect(o.x + w2 / 2 - 9, o.y - h2 / 2, 9, h2);
          }
        });

        ics.forEach(function (o) {
          if (Math.abs(o.x - cam.x) > vr + o.s || Math.abs(o.y - cam.y) > vr + o.s) return;
          var s2 = o.s;
          var h3 = s2 / 2;
          c.fillStyle = "rgba(0,0,0,0.5)";
          c.fillRect(o.x - h3 + 10, o.y - h3 + 12, s2, s2);
          c.fillStyle = "#0a1013";
          c.fillRect(o.x - h3, o.y - h3, s2, s2);
          c.fillStyle = CH;
          for (var ii = 0; ii < o.n; ii++) {
            var u = -h3 + (s2 * (ii + 0.5)) / o.n - 6;
            c.fillRect(o.x + u, o.y - h3 - 20, 12, 20);
            c.fillRect(o.x + u, o.y + h3, 12, 20);
            c.fillRect(o.x - h3 - 20, o.y + u, 20, 12);
            c.fillRect(o.x + h3, o.y + u, 20, 12);
          }
          if (z > 1) {
            c.fillStyle = "rgba(233,243,244,.55)";
            c.font = "600 22px ui-monospace,Menlo,monospace";
            c.textAlign = "center";
            c.fillText("U" + (o.i + 1), o.x, o.y + 8);
          }
        });
      }

      LM.forEach(function (m) {
        if (Math.hypot(m[0] - cam.x, m[1] - cam.y) < vr + m[3]) {
          drawChip(c, m[0], m[1], m[3], m[2], z);
        }
      });

      // Multi-metal silicon wafer metallization detail + clock wavefronts at deep magnification
      if (z > 1.75) {
        var cx = 1600;
        var cy = 5420;
        var rows = 12;
        c.save();
        for (var r = 0; r < rows; r++) {
          for (var col = 0; col < 26; col++) {
            var pulsePhase = Math.sin(T * 1.8 + r * 0.7 + col * 1.3);
            var cellX = cx - 480 + col * 37;
            var cellY = cy - 440 + r * 72;
            c.fillStyle = pulsePhase > 0.55 ? "rgba(79,209,232,.52)" : "rgba(227,190,107,.12)";
            c.fillRect(cellX, cellY, 28, 46);
            c.strokeStyle = "rgba(227,190,107,.3)";
            c.lineWidth = 1;
            c.strokeRect(cellX + 3, cellY + 4, 22, 16);
          }
        }
        c.restore();
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
