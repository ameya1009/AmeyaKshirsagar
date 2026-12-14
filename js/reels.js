(function (root) {
  "use strict";

  var Core = root.PcbCore;

  var PROJECT_REELS = [
    { id: "docodo", src: "assets/docodo.mp4", title: "REEL 01 · DOCODO SAAS PIPELINE", tag: "BOOKING · RAZORPAY · WHATSAPP" },
    { id: "nexusflow", src: "assets/nexusflow.mp4", title: "REEL 02 · NEXUSFLOW STREAM DAG", tag: "RXJS · MONGODB · SOCKET.IO" },
    { id: "proxispeak", src: "assets/proxispeak.mp4", title: "REEL 03 · PROXISPEAK 3D HRTF", tag: "WEBRTC · SPATIAL AUDIO · RAYS" },
    { id: "lora", src: "assets/lora.mp4", title: "REEL 04 · OFF-GRID LORA 433 MHZ", tag: "ESP32 · SX1278 · P2P MESH" },
    { id: "silicon", src: "assets/silicon.mp4", title: "REEL 05 · RTL LOGIC ANALYZER", tag: "VERILOG · ALU · UART · VERIFIER" },
    { id: "tooling", src: "assets/tooling.mp4", title: "REEL 06 · CLI RELIABILITY ENGINE", tag: "JARVES · SHIELD · FLAKE · MQTT" },
    { id: "web3d", src: "assets/web3d.mp4", title: "REEL 07 · 3D & SHADER SHOWCASE", tag: "KTILP · CAFE · BUILDER" }
  ];

  var HOBBY_REELS = [
    { id: "combined", videoId: "hobby-master-video", src: "assets/showreel-combined.mp4", code: "4K MASTER REEL · COMBINED SHOWREEL", caption: "All 11 realistic 4K scenes stitched into one continuous film — Docodo through Swimming." },
    { id: "badminton", videoId: "h1v", src: "assets/badminton.mp4", code: "4K · BADMINTON · SCENE 10", caption: "Off duty, I'm on a court — high-speed rallies and crisp net timing." },
    { id: "chess", videoId: "h2v", src: "assets/chess.mp4", code: "4K · CHESS · SCENE 11", caption: "Thinking a few moves ahead, spotting forks and clean endgames." },
    { id: "singing", videoId: "h3v", src: "assets/singing.mp4", code: "4K · SINGING · SCENE 12", caption: "The other signal I love to shape — harmonics, pitch, and studio flow." },
    { id: "swimming", videoId: "h4v", src: "assets/swimming.mp4", code: "4K · SWIMMING · SCENE 13", caption: "Underwater focus and steady lap cadence to clear my head." }
  ];

  function getChapterById(id) {
    return (
      HOBBY_REELS.find(function (item) {
        return item.id === id;
      }) ||
      PROJECT_REELS.find(function (item) {
        return item.id === id;
      }) ||
      HOBBY_REELS[0]
    );
  }

  // Octahedron / Prism 3D mesh for true perspective wireframe rendering
  var WIRE_VERTICES = [
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1],
    [0, 1, 0]
  ];
  var WIRE_EDGES = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [5, 1], [5, 2], [5, 3], [5, 4],
    [1, 2], [2, 3], [3, 4], [4, 1]
  ];

  function projectScenePoint(x, y, z, w, h, fov, yaw, pitch, radius) {
    var r = radius || 1;
    var px = x * r;
    var py = y * r;
    var pz = z * r;
    if (Core && typeof Core.project3D === "function") {
      return Core.project3D(
        { x: px, y: py, z: pz },
        { x: 0, y: 0, z: 0, pitch: pitch || 0, yaw: yaw || 0 },
        w,
        h,
        fov || 420
      );
    }
    var cosY = Math.cos(yaw || 0);
    var sinY = Math.sin(yaw || 0);
    var rx = px * cosY + pz * sinY;
    var rz = -px * sinY + pz * cosY;
    var s = (fov || 420) / Math.max(80, (fov || 420) + rz);
    return { x: w / 2 + rx * s, y: h / 2 + py * s, scale: s, depth: rz };
  }

  function getNextChapterId(currentId, direction) {
    var delta = direction < 0 ? -1 : 1;
    var idx = HOBBY_REELS.findIndex(function (item) {
      return item.id === currentId;
    });
    if (idx === -1) return HOBBY_REELS[0].id;
    var next = (idx + delta + HOBBY_REELS.length) % HOBBY_REELS.length;
    return HOBBY_REELS[next].id;
  }

  function formatTimecode(seconds) {
    var s = Math.max(0, Number(seconds) || 0);
    var mins = Math.floor(s / 60);
    var secs = Math.floor(s % 60);
    var frames = Math.floor((s % 1) * 24);
    var pad = function (v) {
      return v < 10 ? "0" + v : String(v);
    };
    return "00:" + pad(mins) + ":" + pad(secs) + ":" + pad(frames);
  }

  function drawScanOverlay(c, w, h, tag) {
    c.save();
    c.fillStyle = "rgba(4,16,22,0.78)";
    c.fillRect(0, 0, w, 24);
    c.fillStyle = "#4FD1E8";
    c.beginPath();
    c.arc(14, 12, 3.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#E8F1F2";
    c.font = '700 10px ui-monospace, Menlo, monospace';
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(tag, 24, 12.5);
    c.strokeStyle = "rgba(227,190,107,0.14)";
    c.lineWidth = 1;
    for (var y = 32; y < h; y += 6) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.restore();
  }

  function renderProjectFrame(id, c, w, h, t) {
    c.fillStyle = "#041319";
    c.fillRect(0, 0, w, h);

    if (id === "docodo") {
      var cols = [w * 0.2, w * 0.5, w * 0.8];
      var labels = ["BOOKING UI", "RAZORPAY HMAC", "WHATSAPP API"];
      c.strokeStyle = "rgba(227,190,107,0.45)";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(cols[0], h * 0.55);
      c.lineTo(cols[2], h * 0.55);
      c.stroke();

      var p = (t * 0.55) % 1;
      var px = cols[0] + (cols[2] - cols[0]) * p;
      c.fillStyle = "rgba(79,209,232,0.28)";
      c.beginPath();
      c.arc(px, h * 0.55, 16, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#4FD1E8";
      c.beginPath();
      c.arc(px, h * 0.55, 6, 0, Math.PI * 2);
      c.fill();

      cols.forEach(function (cx, idx) {
        var active = Math.abs(px - cx) < w * 0.14;
        c.fillStyle = active ? "#113847" : "#08212b";
        c.strokeStyle = active ? "#4FD1E8" : "#E3BE6B";
        c.lineWidth = 1.5;
        c.fillRect(cx - 50, h * 0.36, 100, 44);
        c.strokeRect(cx - 50, h * 0.36, 100, 44);
        c.fillStyle = "#E8F1F2";
        c.font = '700 9px ui-monospace, Menlo, monospace';
        c.textAlign = "center";
        c.fillText(labels[idx], cx, h * 0.57);
      });
      drawScanOverlay(c, w, h, "DOCODO · 280 VITESTS OK");
      return;
    }

    if (id === "nexusflow") {
      var nodes = [
        [w * 0.16, h * 0.38, "SENSOR"],
        [w * 0.42, h * 0.66, "MOV_AVG"],
        [w * 0.66, h * 0.38, "RULE > 80"],
        [w * 0.86, h * 0.62, "WEBHOOK"]
      ];
      c.strokeStyle = "#B98B3A";
      c.lineWidth = 2.5;
      c.beginPath();
      nodes.forEach(function (n, idx) {
        idx === 0 ? c.moveTo(n[0], n[1]) : c.lineTo(n[0], n[1]);
      });
      c.stroke();

      for (var k = 0; k < 3; k++) {
        var u = (t * 0.45 + k / 3) % 1;
        var seg = Math.min(2, Math.floor(u * 3));
        var lf = u * 3 - seg;
        var a = nodes[seg];
        var b = nodes[seg + 1];
        var dx = a[0] + (b[0] - a[0]) * lf;
        var dy = a[1] + (b[1] - a[1]) * lf;
        c.fillStyle = "#4FD1E8";
        c.beginPath();
        c.arc(dx, dy, 5, 0, Math.PI * 2);
        c.fill();
      }

      nodes.forEach(function (n) {
        c.fillStyle = "#09212a";
        c.strokeStyle = "#E3BE6B";
        c.lineWidth = 1.5;
        c.fillRect(n[0] - 34, n[1] - 14, 68, 28);
        c.strokeRect(n[0] - 34, n[1] - 14, 68, 28);
        c.fillStyle = "#E8F1F2";
        c.font = '700 9px ui-monospace, Menlo, monospace';
        c.textAlign = "center";
        c.fillText(n[2], n[0], n[1] + 3);
      });
      drawScanOverlay(c, w, h, "NEXUSFLOW · RXJS STREAM DAG");
      return;
    }

    if (id === "proxispeak") {
      var lx = w * 0.32 + Math.cos(t * 1.1) * 18;
      var ly = h * 0.56 + Math.sin(t * 0.9) * 14;
      var tx = w * 0.68 + Math.sin(t * 0.8) * 16;
      var ty = h * 0.54 + Math.cos(t * 1.2) * 12;

      for (var r = 0; r < 3; r++) {
        var rad = ((t * 36 + r * 26) % 78) + 12;
        c.strokeStyle = "rgba(79,209,232," + (1 - rad / 95) * 0.65 + ")";
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(lx, ly, rad, 0, Math.PI * 2);
        c.stroke();
      }
      c.strokeStyle = "rgba(227,190,107,0.45)";
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(lx, ly);
      c.lineTo(tx, ty);
      c.stroke();
      c.setLineDash([]);

      c.fillStyle = "#E3BE6B";
      c.beginPath();
      c.arc(lx, ly, 8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#4FD1E8";
      c.beginPath();
      c.arc(tx, ty, 8, 0, Math.PI * 2);
      c.fill();
      drawScanOverlay(c, w, h, "PROXISPEAK · 3D HRTF SPATIAL AUDIO");
      return;
    }

    if (id === "lora") {
      var sx = w * 0.22;
      var sy = h * 0.62;
      var rx = w * 0.78;
      var ry = h * 0.44;
      for (var i = 0; i < 4; i++) {
        var rad2 = ((t * 44 + i * 32) % 130) + 10;
        c.strokeStyle = "rgba(227,190,107," + Math.max(0, 1 - rad2 / 140) * 0.55 + ")";
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(sx, sy, rad2, -Math.PI * 0.45, Math.PI * 0.35);
        c.stroke();
      }
      c.fillStyle = "#4FD1E8";
      c.fillRect(sx - 10, sy - 10, 20, 20);
      c.fillRect(rx - 10, ry - 10, 20, 20);
      c.fillStyle = "#E8F1F2";
      c.font = '700 9px ui-monospace, Menlo, monospace';
      c.textAlign = "center";
      c.fillText("ESP32 TX", sx, sy + 22);
      c.fillText("SX1278 RX", rx, ry + 22);
      drawScanOverlay(c, w, h, "LORA 433 MHZ · P2P EMERGENCY PACKET");
      return;
    }

    if (id === "silicon") {
      var names = ["clk", "rst_n", "alu_op", "dout[7:0]", "cout"];
      names.forEach(function (nm, rowIdx) {
        var baseY = 40 + rowIdx * 24;
        c.fillStyle = "#9FB6BC";
        c.font = '600 9px ui-monospace, Menlo, monospace';
        c.textAlign = "left";
        c.fillText(nm, 8, baseY + 4);
        c.strokeStyle = rowIdx === 4 ? "#E3BE6B" : "#4FD1E8";
        c.lineWidth = 1.6;
        c.beginPath();
        var stepW = 22;
        var offset = (t * 30) % (stepW * 2);
        for (var x = 66; x < w - 10; x += stepW) {
          var idxBit = Math.floor((x + offset) / stepW);
          var high = rowIdx === 0 ? idxBit % 2 === 0 : rowIdx === 1 ? x > 92 : (idxBit + rowIdx * 3) % 3 > 0;
          var yVal = high ? baseY - 6 : baseY + 6;
          x === 66 ? c.moveTo(x, yVal) : c.lineTo(x, yVal);
          c.lineTo(Math.min(w - 10, x + stepW), yVal);
        }
        c.stroke();
      });
      drawScanOverlay(c, w, h, "SILICON LAB · 4-STATE LOGIC WAVEFORMS");
      return;
    }

    if (id === "tooling") {
      var lines = [
        "$ jarves audit --strict -> 15/15 PASS",
        "$ rtl-verify lint rtl/*.v -> 0 ERRORS",
        "$ api-shield hmac verify -> VALID (0ms)",
        "$ ci-flake-triage diff -> CLEAN GATE",
        "$ mqtt-lab decode 3007... -> QoS0 a/b"
      ];
      var cursorRow = Math.floor(t * 1.3) % lines.length;
      lines.forEach(function (line, idx) {
        var yy = 42 + idx * 22;
        var active = idx === cursorRow;
        c.fillStyle = active ? "rgba(79,209,232,0.14)" : "transparent";
        c.fillRect(8, yy - 11, w - 16, 18);
        c.fillStyle = active ? "#4FD1E8" : "#9FB6BC";
        c.font = '600 10px ui-monospace, Menlo, monospace';
        c.textAlign = "left";
        c.fillText(line, 14, yy);
      });
      drawScanOverlay(c, w, h, "CLI VERIFIER SUITE · NODE V26 NATIVE TS");
      return;
    }

    // web3d: True 3D perspective rotating octahedron + orbiting satellite nodes
    var yaw = t * 0.9;
    var pitch = Math.sin(t * 0.5) * 0.35 + 0.3;
    var radMesh = Math.min(w, h) * 0.34;
    var proj = WIRE_VERTICES.map(function (v) {
      return projectScenePoint(v[0], v[1], v[2], w, h + 24, 380, yaw, pitch, radMesh);
    });

    WIRE_EDGES.forEach(function (edge) {
      var a = proj[edge[0]];
      var b = proj[edge[1]];
      var avgDepth = (a.depth + b.depth) / 2;
      var alpha = avgDepth < 0 ? 0.9 : 0.38;
      c.strokeStyle = avgDepth < 0 ? "rgba(79,209,232," + alpha + ")" : "rgba(227,190,107," + alpha + ")";
      c.lineWidth = avgDepth < 0 ? 2 : 1.2;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();
    });

    proj.forEach(function (pt) {
      c.fillStyle = pt.depth < 0 ? "#4FD1E8" : "#E3BE6B";
      c.beginPath();
      c.arc(pt.x, pt.y, Math.max(2, 3.8 * pt.scale), 0, Math.PI * 2);
      c.fill();
    });

    for (var sat = 0; sat < 10; sat++) {
      var angSat = t * 1.1 + (sat * Math.PI * 2) / 10;
      var sp3 = projectScenePoint(Math.cos(angSat) * 1.45, Math.sin(angSat * 2) * 0.25, Math.sin(angSat) * 1.45, w, h + 24, 380, yaw * 0.3, pitch, radMesh);
      c.fillStyle = "rgba(227,190,107,0.8)";
      c.beginPath();
      c.arc(sp3.x, sp3.y, 2.6 * sp3.scale, 0, Math.PI * 2);
      c.fill();
    }
    drawScanOverlay(c, w, h, "WEB & 3D · PERSPECTIVE POLYMESH + ORBIT");
  }

  function renderHobbyFrame(id, c, w, h, t) {
    if (id === "badminton") {
      // 3D perspective arena court with volumetric floodlights & foreshortened net
      var g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#05191c");
      g.addColorStop(0.32, "#093a32");
      g.addColorStop(1, "#021414");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);

      for (var s = 0; s < 3; s++) {
        var bx = w * (0.22 + s * 0.28);
        var sg = c.createLinearGradient(bx, 0, bx, h * 0.9);
        sg.addColorStop(0, "rgba(227,190,107,0.22)");
        sg.addColorStop(1, "rgba(227,190,107,0)");
        c.fillStyle = sg;
        c.beginPath();
        c.moveTo(bx - 18, 0);
        c.lineTo(bx + 18, 0);
        c.lineTo(bx + 140, h);
        c.lineTo(bx - 140, h);
        c.closePath();
        c.fill();
      }

      // 3D perspective court trapezoid floor
      var topY = h * 0.34;
      var botY = h * 0.88;
      c.fillStyle = "rgba(10, 74, 62, 0.72)";
      c.beginPath();
      c.moveTo(w * 0.26, topY);
      c.lineTo(w * 0.74, topY);
      c.lineTo(w * 0.94, botY);
      c.lineTo(w * 0.06, botY);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(232,241,242,0.55)";
      c.lineWidth = 2;
      c.stroke();

      // Perspective center service line & 3D net post
      var netY = h * 0.56;
      c.beginPath();
      c.moveTo(w * 0.5, topY);
      c.lineTo(w * 0.5, botY);
      c.moveTo(w * 0.19, netY);
      c.lineTo(w * 0.81, netY);
      c.stroke();

      c.fillStyle = "rgba(255,255,255,0.24)";
      c.fillRect(w * 0.19, netY - h * 0.16, w * 0.62, h * 0.16);
      c.strokeStyle = "#E3BE6B";
      c.beginPath();
      c.moveTo(w * 0.19, netY - h * 0.16);
      c.lineTo(w * 0.81, netY - h * 0.16);
      c.stroke();

      var P = 0.95;
      var ph = Math.floor(t / P);
      var f = (t % P) / P;
      var L = w * 0.18;
      var Rr = w * 0.82;
      var a = ph % 2 ? Rr : L;
      var b = ph % 2 ? L : Rr;
      var by = h * 0.72;
      var arcH = h * 0.52;
      function sp(u) {
        return [a + (b - a) * u, by - 4 * arcH * u * (1 - u)];
      }
      for (var i = 14; i > 0; i--) {
        var u = Math.max(0, f - i * 0.022);
        var tp = sp(u);
        c.fillStyle = "rgba(79,209,232," + (0.04 + (0.045 * (14 - i)) / 14) + ")";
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
        c.translate(r[0], by + 12);
        c.rotate((r[0] < w / 2 ? -0.5 : 0.5) + sw * (r[0] < w / 2 ? 1 : -1));
        c.strokeStyle = "#E3BE6B";
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(0, -44, 18, 24, 0, 0, 6.3);
        c.stroke();
        c.beginPath();
        c.moveTo(0, -20);
        c.lineTo(0, 18);
        c.stroke();
        c.restore();
      });
      return;
    }

    if (id === "chess") {
      // 3D perspective chessboard receding into depth under moody key spotlight
      var gC = c.createRadialGradient(w / 2, h * 0.25, 10, w / 2, h * 0.55, w * 0.55);
      gC.addColorStop(0, "#1d2730");
      gC.addColorStop(1, "#05090c");
      c.fillStyle = gC;
      c.fillRect(0, 0, w, h);

      var yTop = h * 0.18;
      var yBot = h * 0.88;
      var topHalf = Math.min(w * 0.22, h * 0.45);
      var botHalf = Math.min(w * 0.36, h * 0.72);
      function boardPt(col, row) {
        var ty = row / 8;
        var yP = yTop + (yBot - yTop) * Math.pow(ty, 1.15);
        var halfW = topHalf + (botHalf - topHalf) * ty;
        var xP = w / 2 + ((col - 4) / 4) * halfW;
        return [xP, yP];
      }

      var path = [[1, 0], [2, 2], [4, 3], [6, 4], [5, 6], [3, 5], [1, 4], [0, 2]];
      var ph = Math.floor(t / 1.1) % path.length;
      var f2 = (t % 1.1) / 1.1;

      for (var r2 = 0; r2 < 8; r2++) {
        for (var col2 = 0; col2 < 8; col2++) {
          var p00 = boardPt(col2, r2);
          var p10 = boardPt(col2 + 1, r2);
          var p11 = boardPt(col2 + 1, r2 + 1);
          var p01 = boardPt(col2, r2 + 1);
          c.fillStyle = (r2 + col2) % 2 ? "#4a3623" : "#d8c39b";
          c.beginPath();
          c.moveTo(p00[0], p00[1]);
          c.lineTo(p10[0], p10[1]);
          c.lineTo(p11[0], p11[1]);
          c.lineTo(p01[0], p01[1]);
          c.closePath();
          c.fill();

          var onPath = path.some(function (sqPt, idx) {
            return sqPt[0] === col2 && sqPt[1] === r2 && idx === ph;
          });
          if (onPath) {
            c.fillStyle = "rgba(79,209,232,0.52)";
            c.fill();
          }
        }
      }

      var a = path[ph];
      var b = path[(ph + 1) % path.length];
      var kc = a[0] + (b[0] - a[0]) * f2;
      var kr = a[1] + (b[1] - a[1]) * f2;
      var kGround = boardPt(kc + 0.5, kr + 0.5);
      var lift = Math.sin(Math.PI * f2) * h * 0.14;

      // Ground contact shadow + floating 3D Knight
      c.fillStyle = "rgba(0,0,0,0.45)";
      c.beginPath();
      c.ellipse(kGround[0], kGround[1] + 4, 16 - lift * 0.12, 7, 0, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = "#fff";
      c.shadowColor = "#4FD1E8";
      c.shadowBlur = 16;
      c.font = Math.round(h * 0.13) + 'px "Segoe UI Symbol","Apple Symbols","Noto Sans Symbols 2",serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("♞", kGround[0], kGround[1] - lift);
      c.shadowBlur = 0;
      return;
    }

    if (id === "singing") {
      var gS = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6);
      gS.addColorStop(0, "#2f174d");
      gS.addColorStop(1, "#06060f");
      c.fillStyle = gS;
      c.fillRect(0, 0, w, h);

      // Golden vocal mic glow silhouette
      c.strokeStyle = "rgba(227,190,107,0.45)";
      c.lineWidth = 2;
      c.strokeRect(w / 2 - 14, h * 0.28, 28, 42);
      c.beginPath();
      c.moveTo(w / 2, h * 0.28 + 42);
      c.lineTo(w / 2, h * 0.72);
      c.stroke();

      for (var k = 0; k < 3; k++) {
        var u = (t * 0.45 + k / 3) % 1;
        c.strokeStyle = "rgba(227,190,107," + (1 - u) * 0.55 + ")";
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(w / 2, h / 2, u * w * 0.42, u * h * 0.48, 0, 0, 6.3);
        c.stroke();
      }
      var N = 64;
      var bw = (w * 0.8) / N;
      var env = 0.35 + 0.65 * Math.pow(Math.sin(t * 0.9), 2);
      for (var i = 0; i < N; i++) {
        var m = (i - N / 2) / (N / 2);
        var a3 = (Math.sin(t * 3 + i * 0.35) + Math.sin(t * 5.3 + i * 0.17) + Math.sin(t * 1.7 - i * 0.5) + 3) / 6;
        var barH = (h * 0.08 + a3 * h * 0.56 * (1 - Math.abs(m) * 0.5)) * env;
        var x2 = w * 0.1 + i * bw;
        var u2 = i / N;
        c.fillStyle = "rgb(" + ((79 + u2 * 148) | 0) + "," + ((209 - u2 * 19) | 0) + "," + ((232 - u2 * 125) | 0) + ")";
        c.fillRect(x2, h / 2 - barH / 2, bw * 0.62, barH);
      }
      return;
    }

    // swimming: 3D converging pool perspective + underwater light caustics
    var gs = c.createLinearGradient(0, 0, 0, h);
    gs.addColorStop(0, "#0b5c87");
    gs.addColorStop(1, "#021b33");
    c.fillStyle = gs;
    c.fillRect(0, 0, w, h);

    // Perspective converging lane ropes toward far wall (horizon y = 0.22 * h)
    c.strokeStyle = "rgba(227,190,107,0.4)";
    c.lineWidth = 2;
    [-0.22, 0, 0.22].forEach(function (laneOffset) {
      c.beginPath();
      c.moveTo(w * (0.5 + laneOffset * 0.45), h * 0.14);
      c.lineTo(w * (0.5 + laneOffset * 1.45), h * 0.94);
      c.stroke();
    });

    for (var l = 0; l < 3; l++) {
      var y2 = h * (0.28 + l * 0.24);
      c.fillStyle = "rgba(255,255,255,.32)";
      for (var lx2 = 0; lx2 < w; lx2 += 18) {
        c.fillRect(lx2, y2 - h * 0.11, 8, 3);
      }
      var sx = ((t * (110 + l * 24) + l * 200) % (w + 200)) - 100;
      for (var i2 = 10; i2 > 0; i2--) {
        c.fillStyle = "rgba(79,209,232," + 0.018 * (10 - i2) + ")";
        c.beginPath();
        c.arc(sx - i2 * 14, y2 + Math.sin(t * 6 + i2) * 3, 9 + i2, 0, 6.3);
        c.fill();
      }
      c.fillStyle = "#f4d6b8";
      c.beginPath();
      c.arc(sx, y2, 9, 0, 6.3);
      c.fill();
      c.fillStyle = "#111";
      c.fillRect(sx - 4, y2 - 9, 8, 5);
      var a4 = t * 7 + l;
      c.strokeStyle = "#f4d6b8";
      c.lineWidth = 5;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(sx, y2);
      c.lineTo(sx + Math.cos(a4) * 24, y2 + Math.sin(a4) * 14 - 6);
      c.stroke();
      c.beginPath();
      c.moveTo(sx, y2);
      c.lineTo(sx + Math.cos(a4 + 3.14) * 24, y2 + Math.sin(a4 + 3.14) * 14 - 6);
      c.stroke();
    }
    for (var k2 = 0; k2 < 7; k2++) {
      c.strokeStyle = "rgba(255,255,255," + (0.09 + k2 * 0.015) + ")";
      c.lineWidth = 2;
      c.beginPath();
      for (var wx = 0; wx <= w; wx += 10) {
        var yy = h * (0.14 + k2 * 0.12) + Math.sin(wx * 0.02 + t * 2 + k2) * 7;
        wx ? c.lineTo(wx, yy) : c.moveTo(wx, yy);
      }
      c.stroke();
    }
  }

  function renderCrossfadeTransition(c, w, h, progress) {
    var strength = Core ? Core.computeTransitionBlend(progress) : Math.sin(progress * Math.PI);
    if (strength <= 0.01) return;
    c.save();
    c.fillStyle = "rgba(5, 28, 36, " + (strength * 0.85).toFixed(3) + ")";
    c.fillRect(0, 0, w, h);
    var bandW = Math.max(12, w * 0.08);
    var sweepX = progress * (w + bandW) - bandW;
    c.fillStyle = "rgba(79, 209, 232, " + (strength * 0.55).toFixed(3) + ")";
    c.fillRect(sweepX, 0, bandW, h);
    c.restore();
  }

  function initReels() {
    var reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dpr = Math.min(typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1, 2.5);

    // 1. Mount all 7 Project Visual Reels
    var projCanvases = [].slice.call(document.querySelectorAll("canvas.proj-reel-canvas[data-reel]"));
    projCanvases.forEach(function (canvasEl) {
      var id = canvasEl.getAttribute("data-reel");
      var ctx = canvasEl.getContext("2d");
      var w = 0;
      var h = 0;
      var vis = false;
      var on = false;

      function resize() {
        var r = canvasEl.getBoundingClientRect();
        w = r.width || 460;
        h = r.height || 200;
        canvasEl.width = w * dpr;
        canvasEl.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderProjectFrame(id, ctx, w, h, 0.25);
      }

      function loop(ts) {
        if (!vis) {
          on = false;
          return;
        }
        renderProjectFrame(id, ctx, w, h, ts / 1000);
        if (!reduce) requestAnimationFrame(loop);
        else on = false;
      }

      new IntersectionObserver(function (entries) {
        vis = entries[0].isIntersecting;
        if (vis && !on) {
          on = true;
          requestAnimationFrame(loop);
        }
      }).observe(canvasEl);
      addEventListener("resize", resize);
      resize();
    });

    // 2. Mount all 4 Scroll Hobby Reels
    HOBBY_REELS.forEach(function (reel) {
      var canvasEl = document.getElementById(reel.canvasId);
      if (!canvasEl) return;
      var ctx = canvasEl.getContext("2d");
      var w = 0;
      var h = 0;
      var vis = false;
      var on = false;

      function resize() {
        var r = canvasEl.getBoundingClientRect();
        w = r.width || 800;
        h = r.height || 335;
        canvasEl.width = w * dpr;
        canvasEl.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderHobbyFrame(reel.id, ctx, w, h, 0);
      }

      function loop(ts) {
        if (!vis) {
          on = false;
          return;
        }
        renderHobbyFrame(reel.id, ctx, w, h, ts / 1000);
        if (!reduce) requestAnimationFrame(loop);
        else on = false;
      }

      new IntersectionObserver(function (entries) {
        vis = entries[0].isIntersecting;
        if (vis && !on) {
          on = true;
          requestAnimationFrame(loop);
        }
      }).observe(canvasEl);
      addEventListener("resize", resize);
      resize();
    });

    // 3. Master 4K MP4 Director Deck + auto-play observer for all 12 4K videos
    var deckVideo = document.getElementById("hobby-master-video");
    var deckFilm = document.getElementById("hobby-master-film");
    var deckTag = document.getElementById("hobby-master-tag");
    var timecodeEl = document.getElementById("hobby-timecode");
    var captionEl = document.getElementById("hobby-deck-caption");
    var playBtn = document.getElementById("hobby-play-btn");
    var tabBtns = [].slice.call(document.querySelectorAll(".hobby-tab[data-hobby]"));
    var activeId = "combined";

    function updateTabs() {
      tabBtns.forEach(function (btn) {
        var isCur = btn.getAttribute("data-hobby") === activeId;
        btn.classList.toggle("is-active", isCur);
        btn.setAttribute("aria-pressed", isCur ? "true" : "false");
      });
      var item = getChapterById(activeId);
      if (captionEl && item && item.caption) captionEl.textContent = item.caption;
      if (deckTag && item && item.code) deckTag.textContent = item.code;
    }

    function switchHobby(nextId) {
      if (!nextId || nextId === activeId) return;
      activeId = nextId;
      updateTabs();
      var item = getChapterById(nextId);
      if (deckVideo && item && item.src) {
        if (deckFilm) deckFilm.classList.add("is-transitioning");
        setTimeout(function () {
          deckVideo.src = item.src;
          deckVideo.currentTime = 0;
          if (timecodeEl) timecodeEl.textContent = formatTimecode(0);
          if (!reduce) {
            deckVideo.play().catch(function () {});
          }
          if (playBtn) {
            playBtn.textContent = "Pause Reel";
            playBtn.setAttribute("aria-pressed", "false");
          }
          setTimeout(function () {
            if (deckFilm) deckFilm.classList.remove("is-transitioning");
          }, 180);
        }, 120);
      }
    }

    if (deckVideo) {
      tabBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          switchHobby(btn.getAttribute("data-hobby"));
        });
      });

      var nextBtn = document.getElementById("hobby-next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          switchHobby(getNextChapterId(activeId, 1));
        });
      }

      if (playBtn) {
        playBtn.addEventListener("click", function () {
          if (deckVideo.paused) {
            deckVideo.play().catch(function () {});
            playBtn.textContent = "Pause Reel";
            playBtn.setAttribute("aria-pressed", "false");
          } else {
            deckVideo.pause();
            playBtn.textContent = "Resume Reel";
            playBtn.setAttribute("aria-pressed", "true");
          }
        });
      }

      deckVideo.addEventListener("timeupdate", function () {
        if (timecodeEl) {
          timecodeEl.textContent = formatTimecode(deckVideo.currentTime);
        }
      });

      updateTabs();
    }

    // Play/pause visible 4K project & hobby MP4 reels automatically via IntersectionObserver
    document.querySelectorAll(".proj-video, .hobby-video, #hobby-master-video").forEach(function (v) {
      if (reduce) {
        v.pause();
        return;
      }
      var obs = new IntersectionObserver(
        function (entries) {
          if (entries[0].isIntersecting) {
            v.play().catch(function () {});
          } else {
            v.pause();
          }
        },
        { threshold: 0.15 }
      );
      obs.observe(v);
    });
  }

  var api = {
    PROJECT_REELS: PROJECT_REELS,
    HOBBY_REELS: HOBBY_REELS,
    WIRE_VERTICES: WIRE_VERTICES,
    WIRE_EDGES: WIRE_EDGES,
    projectScenePoint: projectScenePoint,
    getChapterById: getChapterById,
    getNextChapterId: getNextChapterId,
    formatTimecode: formatTimecode,
    renderProjectFrame: renderProjectFrame,
    renderHobbyFrame: renderHobbyFrame,
    renderCrossfadeTransition: renderCrossfadeTransition,
    initReels: initReels
  };

  root.Reels = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
