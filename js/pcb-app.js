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

    c.fillStyle = "#091217";
    c.fillRect(x - h, y - h, s, s);
    c.strokeStyle = "rgba(227,190,107,.55)";
    c.lineWidth = 3;
    c.strokeRect(x - h + 14, y - h + 14, s - 28, s - 28);

    c.fillStyle = CH;
    var pw = s / (pn * 2.2);
    for (var i = 0; i < pn; i++) {
      var o = -h + (s * (i + 0.5)) / pn - pw / 4;
      // Offset horizontal x+o for top/bottom pins so pins attach to each chip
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

    if (z > 1.8) {
      c.strokeStyle = "rgba(79,209,232,.22)";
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

  function init() {
    var cv = $("pcb");
    if (!cv) return;
    var ctx = cv.getContext("2d");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var small = innerWidth < 780;
    var W = 0;
    var H = 0;
    var dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);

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
      { threshold: 0.25 }
    );
    document.querySelectorAll(".rv,.film").forEach(function (n) {
      io.observe(n);
    });

    // Seeded PCB topology
    var R = Core.createSeededRng(11);
    var WW = Core.BOARD_WIDTH;
    var WH = Core.BOARD_HEIGHT;
    var DX = [1, 1, 0, -1, -1, -1, 0, 1];
    var DY = [0, 1, 1, 1, 0, -1, -1, -1];
    var K = Core.DEFAULT_KEYFRAMES;
    var LM = Core.DEFAULT_CHIPS;

    var traces = [];
    var comps = [];
    var ics = [];
    var NT = small ? 190 : 330;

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
      traces.push(Core.prepareTrace({ p: p, w: 6 + R() * 5, pulse: R() < 0.14, ph: R() * 1000, bus: 0 }));
    }

    var bus = [[K[1].x, K[1].y]];
    for (var j = 2; j < K.length - 1; j++) {
      if (j >= 10 && j < 14) continue;
      var a = bus[bus.length - 1];
      var b = [K[j].x, K[j].y];
      var m = (a[1] + b[1]) / 2;
      bus.push([a[0], m], [b[0], m], b);
    }
    bus.push([1600, 5420], [1600, 6120]);
    traces.push(Core.prepareTrace({ p: Core.chamferPath(bus, 110), w: 15, pulse: 1, ph: 0, bus: 1 }));

    for (var q = 0; q < (small ? 120 : 230); q++) {
      comps.push({ x: R() * WW, y: R() * WH, v: R() < 0.5, s: 0.8 + R() * 0.8 });
    }
    for (q = 0; q < (small ? 10 : 22); q++) {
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

      var c = ctx;
      var z = cam.z;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.fillStyle = "#06222B";
      c.fillRect(0, 0, W, H);
      c.translate(W / 2 + cam.o * W, H / 2);
      c.rotate((cam.r * Math.PI) / 180);
      c.scale(z, z);
      c.translate(-cam.x, -cam.y);

      var vr = Math.hypot(W, H) / 2 / z + 260;
      var lod = z > 0.55;
      c.lineCap = "round";
      c.lineJoin = "round";

      if (z > 0.7) {
        c.strokeStyle = "rgba(79,209,232,.05)";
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
            c.fillStyle = "#06222B";
            c.beginPath();
            c.arc(pt[0], pt[1], t.w * 0.45, 0, 6.3);
            c.fill();
          });
        }
        if (t.pulse) {
          var cnt = t.bus ? 10 : 2;
          var sp = t.bus ? 240 : 160;
          for (var idx2 = 0; idx2 < cnt; idx2++) {
            var pt2 = Core.sampleTracePoint(t, (T * sp + t.ph + (idx2 * t.L) / cnt) % t.L);
            c.fillStyle = "rgba(79,209,232,.22)";
            c.beginPath();
            c.arc(pt2[0], pt2[1], t.w * 1.9, 0, 6.3);
            c.fill();
            c.fillStyle = CY;
            c.beginPath();
            c.arc(pt2[0], pt2[1], t.w * 0.8, 0, 6.3);
            c.fill();
          }
        }
      });

      if (lod) {
        comps.forEach(function (o) {
          if (Math.abs(o.x - cam.x) > vr || Math.abs(o.y - cam.y) > vr) return;
          var w2 = o.v ? 24 * o.s : 50 * o.s;
          var h2 = o.v ? 50 * o.s : 24 * o.s;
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

      if (z > 1.8) {
        var cx = 1600;
        var cy = 5420;
        var rows = 12;
        c.save();
        for (var r = 0; r < rows; r++) {
          for (var col = 0; col < 26; col++) {
            var on = Math.sin(T * 1.6 + r * 0.7 + col * 1.3) > 0.55;
            c.fillStyle = on ? "rgba(79,209,232,.55)" : "rgba(227,190,107,.12)";
            c.fillRect(cx - 480 + col * 37, cy - 440 + r * 72, 28, 46);
          }
        }
        c.restore();
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    function stage(canvasEl, fn) {
      if (!canvasEl) return;
      var c = canvasEl.getContext("2d");
      var w = 0;
      var hh = 0;
      var d = Math.min(devicePixelRatio || 1, 2);
      var vis = false;
      var on = false;

      function rs() {
        var r = canvasEl.getBoundingClientRect();
        w = r.width;
        hh = r.height;
        canvasEl.width = w * d;
        canvasEl.height = hh * d;
        c.setTransform(d, 0, 0, d, 0, 0);
        dr(0);
      }

      function dr(t) {
        if (!w || !hh) return;
        c.clearRect(0, 0, w, hh);
        fn(c, w, hh, t);
      }

      function lp(ts) {
        if (!vis) {
          on = false;
          return;
        }
        dr(ts / 1000);
        if (!reduce) requestAnimationFrame(lp);
        else on = false;
      }

      new IntersectionObserver(function (e) {
        vis = e[0].isIntersecting;
        if (vis && !on) {
          on = true;
          requestAnimationFrame(lp);
        }
      }).observe(canvasEl);
      addEventListener("resize", rs);
      rs();
    }

    stage($("h1c"), function (c, w, hh, t) {
      var g = c.createLinearGradient(0, 0, 0, hh);
      g.addColorStop(0, "#0a3b35");
      g.addColorStop(1, "#04201f");
      c.fillStyle = g;
      c.fillRect(0, 0, w, hh);
      c.strokeStyle = "rgba(255,255,255,.4)";
      c.lineWidth = 2;
      c.strokeRect(w * 0.07, hh * 0.12, w * 0.86, hh * 0.76);
      c.beginPath();
      c.moveTo(w * 0.5, hh * 0.12);
      c.lineTo(w * 0.5, hh * 0.88);
      c.moveTo(w * 0.07, hh * 0.5);
      c.lineTo(w * 0.93, hh * 0.5);
      c.stroke();
      c.fillStyle = "rgba(255,255,255,.6)";
      c.fillRect(w * 0.5 - 3, hh * 0.28, 6, hh * 0.5);

      var P = 0.95;
      var ph = Math.floor(t / P);
      var f = (t % P) / P;
      var L = w * 0.16;
      var Rr = w * 0.84;
      var a = ph % 2 ? Rr : L;
      var b = ph % 2 ? L : Rr;
      var by = hh * 0.76;
      var arcH = hh * 0.62;

      function sp(u) {
        return [a + (b - a) * u, by - 4 * arcH * u * (1 - u)];
      }
      for (var i = 12; i > 0; i--) {
        var u = Math.max(0, f - i * 0.025);
        var tp = sp(u);
        c.fillStyle = "rgba(255,255,255," + (0.04 + (0.03 * (12 - i)) / 12) + ")";
        c.beginPath();
        c.arc(tp[0], tp[1], 5, 0, 6.3);
        c.fill();
      }
      var p = sp(f);
      var q2 = sp(Math.min(1, f + 0.02));
      var ang = Math.atan2(q2[1] - p[1], q2[0] - p[0]);
      c.save();
      c.translate(p[0], p[1]);
      c.rotate(ang);
      c.fillStyle = "#fff";
      c.beginPath();
      c.moveTo(-22, 0);
      c.lineTo(-4, -9);
      c.lineTo(-4, 9);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(2, 0, 6, 0, 6.3);
      c.fill();
      c.restore();

      [[L, ph % 2 ? 0 : 1], [Rr, ph % 2 ? 1 : 0]].forEach(function (r) {
        var sw = r[1] ? Math.max(0, 1 - f * 6) * -1.1 : 0;
        c.save();
        c.translate(r[0], by + 14);
        c.rotate((r[0] < w / 2 ? -0.5 : 0.5) + sw * (r[0] < w / 2 ? 1 : -1));
        c.strokeStyle = "#e7eef0";
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(0, -46, 18, 26, 0, 0, 6.3);
        c.stroke();
        c.beginPath();
        c.moveTo(0, -20);
        c.lineTo(0, 18);
        c.stroke();
        c.restore();
      });
    });

    stage($("h2c"), function (c, w, hh, t) {
      c.fillStyle = "#10161a";
      c.fillRect(0, 0, w, hh);
      var s = Math.min(hh * 0.86, w * 0.5);
      var sq = s / 8;
      var x0 = (w - s) / 2;
      var y0 = (hh - s) / 2;
      for (var r = 0; r < 8; r++) {
        for (var q2 = 0; q2 < 8; q2++) {
          c.fillStyle = (r + q2) % 2 ? "#5a4630" : "#cdb98f";
          c.fillRect(x0 + q2 * sq, y0 + r * sq, sq, sq);
        }
      }
      var path = [[1, 0], [2, 2], [4, 3], [6, 4], [5, 6], [3, 5], [1, 4], [0, 2]];
      var n = path.length;
      var ph = Math.floor(t / 1.1) % n;
      var f = (t % 1.1) / 1.1;
      var a = path[ph];
      var b = path[(ph + 1) % n];
      for (var i = 0; i < n; i++) {
        var pp = path[i];
        c.fillStyle = "rgba(79,209,232," + (i === ph ? 0.5 : 0.14) + ")";
        c.fillRect(x0 + pp[0] * sq, y0 + pp[1] * sq, sq, sq);
      }
      c.font = Math.round(sq * 0.8) + 'px "Segoe UI Symbol","Apple Symbols","Noto Sans Symbols 2",serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "rgba(20,20,20,.9)";
      [["♜", 0, 7], ["♚", 4, 7], ["♛", 3, 7], ["♟", 2, 6], ["♟", 5, 6], ["♝", 2, 7], ["♟", 6, 5]].forEach(function (o) {
        c.fillText(o[0], x0 + (o[1] + 0.5) * sq, y0 + (o[2] + 0.55) * sq);
      });
      var x = a[0] + (b[0] - a[0]) * f;
      var y = a[1] + (b[1] - a[1]) * f - Math.sin(Math.PI * f) * 0.9;
      c.fillStyle = "#fff";
      c.shadowColor = "#000";
      c.shadowBlur = 14;
      c.font = Math.round(sq * 1.1) + 'px "Segoe UI Symbol","Apple Symbols","Noto Sans Symbols 2",serif';
      c.fillText("♞", x0 + (x + 0.5) * sq, y0 + (y + 0.55) * sq);
      c.shadowBlur = 0;
    });

    stage($("h3c"), function (c, w, hh, t) {
      var g = c.createRadialGradient(w / 2, hh / 2, 10, w / 2, hh / 2, w * 0.6);
      g.addColorStop(0, "#26143f");
      g.addColorStop(1, "#07060f");
      c.fillStyle = g;
      c.fillRect(0, 0, w, hh);
      for (var k = 0; k < 3; k++) {
        var u = (t * 0.45 + k / 3) % 1;
        c.strokeStyle = "rgba(227,190,107," + (1 - u) * 0.5 + ")";
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(w / 2, hh / 2, u * w * 0.4, u * hh * 0.48, 0, 0, 6.3);
        c.stroke();
      }
      var N = 64;
      var bw = (w * 0.8) / N;
      var env = 0.35 + 0.65 * Math.pow(Math.sin(t * 0.9), 2);
      for (var i = 0; i < N; i++) {
        var m = (i - N / 2) / (N / 2);
        var a = (Math.sin(t * 3 + i * 0.35) + Math.sin(t * 5.3 + i * 0.17) + Math.sin(t * 1.7 - i * 0.5) + 3) / 6;
        var barH = (hh * 0.08 + a * hh * 0.55 * (1 - Math.abs(m) * 0.5)) * env;
        var x = w * 0.1 + i * bw;
        var u2 = i / N;
        c.fillStyle = "rgb(" + ((79 + u2 * 148) | 0) + "," + ((209 - u2 * 19) | 0) + "," + ((232 - u2 * 125) | 0) + ")";
        c.fillRect(x, hh / 2 - barH / 2, bw * 0.62, barH);
      }
    });

    stage($("h4c"), function (c, w, hh, t) {
      var g = c.createLinearGradient(0, 0, 0, hh);
      g.addColorStop(0, "#0a4d72");
      g.addColorStop(1, "#03203a");
      c.fillStyle = g;
      c.fillRect(0, 0, w, hh);
      for (var l = 0; l < 3; l++) {
        var y = hh * (0.25 + l * 0.25);
        c.fillStyle = "rgba(255,255,255,.35)";
        for (var x = 0; x < w; x += 18) {
          c.fillRect(x, y - hh * 0.13, 8, 3);
        }
        var sx = ((t * (110 + l * 24) + l * 200) % (w + 200)) - 100;
        for (var i = 10; i > 0; i--) {
          c.fillStyle = "rgba(255,255,255," + 0.012 * (10 - i) + ")";
          c.beginPath();
          c.arc(sx - i * 14, y + Math.sin(t * 6 + i) * 3, 9 + i, 0, 6.3);
          c.fill();
        }
        c.fillStyle = "#f4d6b8";
        c.beginPath();
        c.arc(sx, y, 9, 0, 6.3);
        c.fill();
        c.fillStyle = "#111";
        c.fillRect(sx - 4, y - 9, 8, 5);
        var a = t * 7 + l;
        c.strokeStyle = "#f4d6b8";
        c.lineWidth = 5;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(sx, y);
        c.lineTo(sx + Math.cos(a) * 24, y + Math.sin(a) * 14 - 6);
        c.stroke();
        c.beginPath();
        c.moveTo(sx, y);
        c.lineTo(sx + Math.cos(a + 3.14) * 24, y + Math.sin(a + 3.14) * 14 - 6);
        c.stroke();
      }
      for (var k = 0; k < 7; k++) {
        c.strokeStyle = "rgba(255,255,255," + (0.08 + k * 0.015) + ")";
        c.lineWidth = 2;
        c.beginPath();
        for (var wx = 0; wx <= w; wx += 10) {
          var yy = hh * (0.12 + k * 0.13) + Math.sin(wx * 0.02 + t * 2 + k) * 7;
          wx ? c.lineTo(wx, yy) : c.moveTo(wx, yy);
        }
        c.stroke();
      }
    });

    document.querySelectorAll(".film video").forEach(function (v) {
      var s = v.getAttribute("data-src");
      if (!s || location.protocol === "file:") return;
      fetch(s, { method: "HEAD" })
        .then(function (r) {
          if (r.ok) {
            v.src = s;
            v.hidden = false;
            var o = new IntersectionObserver(function (e) {
              e[0].isIntersecting ? v.play().catch(function () {}) : v.pause();
            });
            o.observe(v);
          }
        })
        .catch(function () {});
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);
