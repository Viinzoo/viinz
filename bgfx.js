(function () {
  // Hintergrund-Effekte: fallende Chrome-Hearts-Kreuze, Cracks/Blitze auf den Beat,
  // Scroll-Dunkelheit.
  var cv = document.getElementById('bg-fx');
  if (!cv) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize); resize();

  function scrollP() {
    var m = document.documentElement.scrollHeight - window.innerHeight;
    return m > 0 ? clamp(window.scrollY / m, 0, 1) : 0;
  }

  // ---- Sprite: Kreuz mit Kleeblatt-Enden (angelehnt an Chrome-Hearts-Kreuze) ----
  function makeCross() {
    var c = document.createElement('canvas'); c.width = 80; c.height = 120;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, 120);
    g.addColorStop(0, '#f2f4ff'); g.addColorStop(0.45, '#8c96ff'); g.addColorStop(0.55, '#0a0a8a'); g.addColorStop(1, '#6a78ff');
    x.fillStyle = g; x.shadowColor = '#0000ff'; x.shadowBlur = 8;
    var cx = 40, cy = 44;
    function lobe(px, py, rx, ry, rot) { x.beginPath(); x.ellipse(px, py, rx, ry, rot, 0, 6.2832); x.fill(); }
    // Balken (leicht verjüngt)
    x.beginPath(); x.moveTo(cx - 3, 14); x.lineTo(cx + 3, 14); x.lineTo(cx + 4, 106); x.lineTo(cx - 4, 106); x.fill();
    x.beginPath(); x.moveTo(14, cy - 3); x.lineTo(66, cy - 3); x.lineTo(66, cy + 3); x.lineTo(14, cy + 3); x.fill();
    // Kleeblatt-Enden: je Arm drei Lappen + Spitze
    function end(px, py, ang) {
      x.save(); x.translate(px, py); x.rotate(ang);
      lobe(0, -5, 4, 7, 0);
      lobe(-6, 0, 6, 3.6, 0.5); lobe(6, 0, 6, 3.6, -0.5);
      x.beginPath(); x.moveTo(-3, -9); x.lineTo(0, -16); x.lineTo(3, -9); x.fill();
      x.restore();
    }
    end(cx, 16, 0); end(cx, 106, Math.PI); end(14, cy, -Math.PI / 2); end(66, cy, Math.PI / 2);
    // kleine Raute in der Mitte
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx, cy - 7); x.lineTo(cx + 6, cy); x.lineTo(cx, cy + 7); x.lineTo(cx - 6, cy); x.fill();
    return c;
  }
  // ---- Pillen im Chrome-Neon-Stil: Riegel (4 Segmente), runde Tablette, Kapsel ----
  function chromeGrad(x, y0, y1) {
    var g = x.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#f2f4ff'); g.addColorStop(0.45, '#8c96ff'); g.addColorStop(0.55, '#0a0a8a'); g.addColorStop(1, '#6a78ff');
    return g;
  }
  function rr(x, px, py, w, h, r) {
    x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r);
    x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath();
  }
  function makeBar() {
    var c = document.createElement('canvas'); c.width = 120; c.height = 60; var x = c.getContext('2d');
    x.shadowColor = '#0000ff'; x.shadowBlur = 8; x.fillStyle = chromeGrad(x, 14, 46);
    rr(x, 10, 14, 100, 32, 7); x.fill();
    x.shadowBlur = 0; x.strokeStyle = '#05053a'; x.lineWidth = 2.2;
    for (var i = 1; i < 4; i++) { x.beginPath(); x.moveTo(10 + i * 25, 15); x.lineTo(10 + i * 25, 45); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.2; rr(x, 12, 16, 96, 28, 6); x.stroke();
    return c;
  }
  function makeRound() {
    var c = document.createElement('canvas'); c.width = 80; c.height = 80; var x = c.getContext('2d');
    x.shadowColor = '#0000ff'; x.shadowBlur = 8;
    var g = x.createRadialGradient(32, 30, 4, 40, 40, 32); g.addColorStop(0, '#f2f4ff'); g.addColorStop(0.5, '#8c96ff'); g.addColorStop(1, '#1010a0');
    x.fillStyle = g; x.beginPath(); x.arc(40, 40, 28, 0, 6.2832); x.fill();
    x.shadowBlur = 0; x.strokeStyle = '#05053a'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(16, 40); x.lineTo(64, 40); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.2; x.beginPath(); x.arc(40, 40, 22, 0, 6.2832); x.stroke();
    return c;
  }
  function makeCap() {
    var c = document.createElement('canvas'); c.width = 120; c.height = 56; var x = c.getContext('2d');
    x.shadowColor = '#0000ff'; x.shadowBlur = 8;
    x.fillStyle = chromeGrad(x, 12, 44); rr(x, 10, 12, 52, 32, 16); x.fill();
    x.fillStyle = '#0a0a8a'; rr(x, 58, 12, 52, 32, 16); x.fill();
    x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.4)'; rr(x, 66, 16, 36, 5, 2.5); x.fill();
    x.strokeStyle = '#05053a'; x.lineWidth = 2; x.beginPath(); x.moveTo(60, 13); x.lineTo(60, 43); x.stroke();
    return c;
  }
  var pillImgs = [makeBar(), makeRound(), makeCap(), makeBar()];
  var crossImg = makeCross();
  var syms = [];
  var SYM_N = W < 700 ? 14 : 30;
  function spawn(first) {
    var big = Math.random() < 0.2;
    return {
      x: rnd(0, W), y: first ? rnd(-H, H) : rnd(-160, -40),
      s: big ? rnd(0.9, 1.3) : rnd(0.35, 0.7), v: rnd(18, 50), sw: rnd(0.4, 1.2), ph: rnd(0, 6.28),
      r: rnd(-0.4, 0.4), rv: rnd(-0.25, 0.25), a: big ? rnd(0.3, 0.45) : rnd(0.4, 0.7),
      ch: null, pill: null
    };
  }
  var _spawn = spawn;
  spawn = function (first) {
    var s = _spawn(first), r = Math.random();
    if (r < 0.22) s.ch = ['v', 'V', '†', 'z'][Math.floor(Math.random() * 4)];
    else if (r < 0.6) { s.pill = pillImgs[Math.floor(Math.random() * pillImgs.length)]; s.s = 0.55 + Math.random() * 0.45; s.a = 0.5 + Math.random() * 0.3; s.v *= 1.15; }
    return s;
  };
  for (var i = 0; i < SYM_N; i++) syms.push(spawn(true));

  // ---- Cracks / Blitze: verzweigte dünne Risse, die im Takt aufbrechen ----
  var cracks = [], lastBeat = 0, cooldown = 0, flash = 0;
  function branch(segs, x, y, ang, len, depth, delay) {
    var n = Math.floor(len / 22), t = delay;
    for (var i = 0; i < n; i++) {
      ang += rnd(-0.55, 0.55);
      var step = rnd(14, 30), nx = x + Math.cos(ang) * step, ny = y + Math.sin(ang) * step;
      segs.push({ x1: x, y1: y, x2: nx, y2: ny, t: t, w: depth === 0 ? 1.6 : 1 });
      t += 0.012;
      if (depth < 2 && Math.random() < 0.22) branch(segs, nx, ny, ang + (Math.random() < 0.5 ? -1 : 1) * rnd(0.5, 1.1), len * rnd(0.3, 0.6), depth + 1, t);
      x = nx; y = ny;
    }
  }
  function makeCrack() {
    var segs = [], side = Math.random();
    var x = side < 0.5 ? rnd(0, W) : (side < 0.75 ? 0 : W), y = side < 0.5 ? 0 : rnd(0, H * 0.7);
    var ang = side < 0.5 ? Math.PI / 2 + rnd(-0.5, 0.5) : (side < 0.75 ? rnd(-0.3, 0.9) : Math.PI - rnd(-0.3, 0.9));
    branch(segs, x, y, ang, rnd(H * 0.35, H * 0.8), 0, 0);
    return { segs: segs, age: 0, life: 0.9 };
  }
  function trigger(strength) {
    cracks.push(makeCrack()); if (strength > 0.85) cracks.push(makeCrack());
    if (cracks.length > 6) cracks.shift();
    flash = 0.07 + strength * 0.07;
  }

  window.addEventListener('viinz-crack', function () { trigger(1); });
  window.addEventListener('viinz-burst', function () {
    for (var i = 0; i < 40; i++) { var s = spawn(false); s.y = rnd(-H * 0.6, -20); s.v = rnd(200, 420); s.a = rnd(0.5, 0.8); syms.push(s); }
  });
  var last = performance.now();
  var darkness = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var p = scrollP();
    var beat = window.VIINZ_BEAT || 0;
    ctx.clearRect(0, 0, W, H);

    // Kreuze/Zeichen
    for (var i = 0; i < syms.length; i++) {
      var s = syms[i];
      s.y += s.v * dt * (1 + beat * 1.5 + p); s.ph += dt * s.sw; s.r += s.rv * dt;
      var px = s.x + Math.sin(s.ph) * 18;
      if (s.y > H + 140) { if (syms.length > SYM_N) { syms.splice(i, 1); i--; } else { syms[i] = spawn(false); } continue; }
      ctx.save(); ctx.globalAlpha = s.a * (0.7 + beat * 0.6); ctx.translate(px, s.y); ctx.rotate(Math.sin(s.ph) * 0.25 + s.r * 0.3);
      if (s.ch) {
        ctx.font = (60 * s.s) + 'px UnifrakturCook, serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#6a78ff'; ctx.shadowColor = '#0000ff'; ctx.shadowBlur = 14; ctx.fillText(s.ch, 0, 0);
      } else if (s.pill) {
        ctx.drawImage(s.pill, -s.pill.width * s.s / 2, -s.pill.height * s.s / 2, s.pill.width * s.s, s.pill.height * s.s);
      } else {
        ctx.drawImage(crossImg, -40 * s.s, -60 * s.s, 80 * s.s, 120 * s.s);
      }
      ctx.restore();
    }

    // Dunkelheit + Unruhe mit Scroll (Rand wird schwarz, Flackern nimmt zu)
    darkness += (p - darkness) * 0.05;
    var flick = Math.random() < 0.02 + p * 0.06 ? 0.15 : 0;
    var g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * (0.55 - darkness * 0.25), W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + clamp(0.35 + darkness * 0.6 + flick, 0, 0.95) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // Cracks auf den Beat
    cooldown -= dt;
    if (beat > 0.5 && lastBeat <= 0.5 && cooldown <= 0) { trigger(beat); cooldown = 0.25; }
    lastBeat = beat;
    if (flash > 0.005) { ctx.fillStyle = 'rgba(30,30,255,' + flash.toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); flash *= 0.86; }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var c = cracks.length - 1; c >= 0; c--) {
      var cr = cracks[c]; cr.age += dt;
      if (cr.age > cr.life) { cracks.splice(c, 1); continue; }
      var fade = cr.age < 0.12 ? 1 : 1 - (cr.age - 0.12) / (cr.life - 0.12);
      ctx.save(); ctx.globalAlpha = 0.8 * fade;
      ctx.shadowColor = '#0000ff'; ctx.shadowBlur = 10; ctx.strokeStyle = '#7c86ff';
      for (var q = 0; q < cr.segs.length; q++) {
        var sg = cr.segs[q]; if (sg.t > cr.age) continue;
        ctx.lineWidth = sg.w; ctx.beginPath(); ctx.moveTo(sg.x1, sg.y1); ctx.lineTo(sg.x2, sg.y2); ctx.stroke();
      }
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
