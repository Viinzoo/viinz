(function () {
  // Extras: Boot-Intro, Mauszeiger mit Tropfen, Augen mit Pupillen, Musik-Pulsieren + Equalizer.
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var root = document.documentElement;
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  // ---------- 7. Boot-Intro ----------
  var gate = document.getElementById('gate');
  var boot = document.getElementById('boot');
  var lines = [
    '> lyfe.exe wird geladen ...',
    '> signal erkannt [ok]',
    '> identität: VIINZ',
    '> modus: HUSTLE',
    '> bereit.'
  ];
  function ready() { gate.classList.add('ready'); }
  if (boot && !reduced) {
    var li = 0, ci = 0, out = '';
    (function type() {
      if (li >= lines.length) { setTimeout(ready, 250); return; }
      out += lines[li].charAt(ci++);
      boot.textContent = out;
      if (ci >= lines[li].length) { out += '\n'; li++; ci = 0; setTimeout(type, 260); }
      else setTimeout(type, 22);
    })();
  } else { if (boot) boot.textContent = lines.join('\n'); ready(); }

  // ---------- 1. Mauszeiger mit Schweif und lila Tropfen ----------
  var cv = document.getElementById('cursor-fx');
  if (cv && fine && !reduced) {
    var cx = cv.getContext('2d');
    var W = 0, H = 0;
    var trail = [], drops = [];
    var mx = -100, my = -100, lastX = -100, lastY = -100, seen = false, big = 0;
    var resize = function () { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; };
    resize(); window.addEventListener('resize', resize);
    root.classList.add('has-cursor');
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY; seen = true;
      var d = Math.hypot(mx - lastX, my - lastY);
      if (d > 12) {
        if (Math.random() < 0.55) drops.push({ x: mx, y: my, vx: (Math.random() - 0.5) * 1.4, vy: Math.random() * 0.6, r: 2 + Math.random() * 3.2, life: 1 });
        lastX = mx; lastY = my;
      }
    });
    document.addEventListener('mouseleave', function () { seen = false; });
    document.addEventListener('mouseenter', function () { seen = true; });
    var hoverEl = function (e) { return !!(e.target && e.target.closest && e.target.closest('a,button')); };
    window.addEventListener('pointerover', function (e) { big = hoverEl(e) ? 1 : 0; });
    var tick = function () {
      cx.clearRect(0, 0, W, H);
      trail.push({ x: mx, y: my });
      if (trail.length > 20) trail.shift();
      if (seen) {
        // Schweif
        for (var i = 1; i < trail.length; i++) {
          var a = i / trail.length;
          cx.strokeStyle = 'rgba(77,107,255,' + (a * 0.55).toFixed(3) + ')';
          cx.lineWidth = 1 + a * 6;
          cx.lineCap = 'round';
          cx.beginPath(); cx.moveTo(trail[i - 1].x, trail[i - 1].y); cx.lineTo(trail[i].x, trail[i].y); cx.stroke();
        }
        // Tropfen
        for (var k = drops.length - 1; k >= 0; k--) {
          var d = drops[k];
          d.vy += 0.16; d.x += d.vx; d.y += d.vy; d.life -= 0.018;
          if (d.life <= 0 || d.y > H + 10) { drops.splice(k, 1); continue; }
          cx.globalAlpha = clamp(d.life * 1.4, 0, 1);
          cx.fillStyle = '#a05cff'; cx.shadowColor = '#7a1fff'; cx.shadowBlur = 8;
          cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 6.2832); cx.fill();
          cx.shadowBlur = 0;
          cx.fillStyle = 'rgba(255,255,255,.7)';
          cx.beginPath(); cx.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.3, 0, 6.2832); cx.fill();
          cx.globalAlpha = 1;
        }
        // Kopf
        var r = 6 + big * 7;
        cx.shadowColor = '#0000ff'; cx.shadowBlur = 18;
        cx.fillStyle = big ? 'rgba(77,107,255,.35)' : '#4d6bff';
        cx.beginPath(); cx.arc(mx, my, r, 0, 6.2832); cx.fill();
        if (big) { cx.strokeStyle = '#7d93ff'; cx.lineWidth = 2; cx.stroke(); }
        cx.shadowBlur = 0;
        cx.fillStyle = '#fff';
        cx.beginPath(); cx.arc(mx, my, big ? 2.5 : 2.5, 0, 6.2832); cx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---------- 2. Augen mit Pupillen, die der Maus folgen ----------
  var pairs = Array.prototype.slice.call(document.querySelectorAll('.eye-pair'));
  var lookX = window.innerWidth / 2, lookY = window.innerHeight / 2;
  window.addEventListener('pointermove', function (e) { lookX = e.clientX; lookY = e.clientY; });
  function updateEyes() {
    pairs.forEach(function (pair) {
      var r = pair.getBoundingClientRect();
      var cx0 = r.left + r.width / 2, cy0 = r.top + r.height / 2;
      var dx = lookX - cx0, dy = lookY - cy0;
      var d = Math.hypot(dx, dy) || 1;
      var near = clamp(1 - d / 380, 0, 1);
      pair.style.setProperty('--near', (1 + near * 0.55).toFixed(3));
      var ux = dx / d, uy = dy / d;
      var pu = pair.querySelectorAll('.eye-pupil');
      for (var i = 0; i < pu.length; i++) {
        var ew = pu[i].parentNode.offsetWidth || 14;
        pu[i].style.transform = 'translate(' + (ux * ew * 0.26).toFixed(1) + 'px,' + (uy * ew * 0.12).toFixed(1) + 'px)';
      }
    });
  }
  if (!reduced) setInterval(updateEyes, 50);

  // ---------- 3. Musik: Pulsieren im Takt + Equalizer (aus vorab berechneten Daten) ----------
  var music = document.getElementById('music');
  var B = window.BEAT;
  var decoded = null;
  if (B && B.data) {
    var bin = atob(B.data), len = bin.length;
    decoded = new Uint8Array(len);
    for (var q = 0; q < len; q++) decoded[q] = bin.charCodeAt(q);
  }
  function frameVals(t) {
    // liefert {bands: Float32Array(24), bass, onset} für die Zeit t (Sekunden), linear interpoliert
    var f = t / B.step, i0 = Math.floor(f), fr = f - i0;
    var i1 = Math.min(B.frames - 1, i0 + 1);
    if (i0 < 0 || i0 >= B.frames) return null;
    var out = { bands: new Array(B.bands), bass: 0, onset: 0 };
    var c = B.cols;
    for (var j = 0; j < B.bands; j++) out.bands[j] = (decoded[i0 * c + j] * (1 - fr) + decoded[i1 * c + j] * fr) / 255;
    out.bass = (decoded[i0 * c + B.bands] * (1 - fr) + decoded[i1 * c + B.bands] * fr) / 255;
    out.onset = Math.max(decoded[i0 * c + B.bands + 1], decoded[i1 * c + B.bands + 1]) / 255;
    return out;
  }
  var beat = 0;
  function musicFrame() {
    var playing = music && !music.paused && !music.ended && decoded;
    var v = playing ? frameVals(music.currentTime + 0.04) : null;
    var pulse = 0;
    if (v) pulse = clamp(v.onset * 1.15, 0, 1);   // vorab berechneter Kick-/Bass-Schlag (mit Abklingen)
    beat += (pulse - beat) * (pulse > beat ? 0.55 : 0.12);
    root.style.setProperty('--beat', beat.toFixed(3));
    window.VIINZ_BEAT = beat;
    requestAnimationFrame(musicFrame);
  }
  if (!reduced) requestAnimationFrame(musicFrame);
})();
