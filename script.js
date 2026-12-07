(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // deterministischer Zufall, damit das Layout bei jedem Laden gleich ist
  var seed = 11;
  function rnd() {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  }

  // Augenpaare
  var eyes = document.getElementById('eyes');
  for (var i = 0; i < 9; i++) {
    var size = 10 + Math.round(rnd() * 14);
    var pair = document.createElement('div');
    pair.className = 'eye-pair';
    pair.style.left = (4 + rnd() * 88).toFixed(1) + '%';
    pair.style.top = (8 + rnd() * 80).toFixed(1) + '%';
    pair.style.gap = Math.round(size * 1.4) + 'px';
    pair.style.animationDelay = (rnd() * 6).toFixed(2) + 's';
    for (var k = 0; k < 2; k++) {
      var e = document.createElement('span');
      e.className = 'eye';
      e.style.width = size + 'px';
      e.style.height = Math.round(size * 0.55) + 'px';
      e.style.boxShadow = '0 0 ' + size + 'px #c40d0d';
      var pu = document.createElement('span');
      pu.className = 'eye-pupil';
      e.appendChild(pu);
      pair.appendChild(e);
    }
    eyes.appendChild(pair);
  }

  // Blut von der Decke
  var drips = document.getElementById('drips');
  [[14, 160, 6, .5], [36, 260, 4, 2.2], [63, 120, 7, 3.4], [86, 210, 5, 1.3]].forEach(function (d) {
    var el = document.createElement('div');
    el.className = 'drip';
    el.style.left = d[0] + '%';
    el.style.setProperty('--h', d[1] + 'px');
    el.style.width = d[2] + 'px';
    el.style.borderRadius = '0 0 ' + d[2] + 'px ' + d[2] + 'px';
    el.style.animationDelay = d[3] + 's';
    drips.appendChild(el);
  });

  // Titel: jeder Buchstabe zuckt einzeln, nur das V ist groß
  var word = 'Viinz';
  var title = document.getElementById('title');
  var spans = word.split('').map(function (ch, i) {
    var s = document.createElement('span');
    s.setAttribute('aria-hidden', 'true');
    s.textContent = ch;
    s.style.fontSize = (i === 0 || title.hasAttribute('data-equal')) ? '1em' : '0.62em';
    title.appendChild(s);
    return s;
  });

  // Buchstaben-Zucken (alle 90 ms neu gewürfelt, ohne Doppelbilder/Unschärfe) + Maus-Physik (jeden Frame)
  var tick = 0;
  var glitch = spans.map(function () { return { dx: 0, dy: 0, rot: 0, sy: 1, flip: '', blur: 0, big: 1 }; });
  var phys = spans.map(function () { return { x: 0, y: 0, vx: 0, vy: 0 }; });
  var mouse = { x: -9999, y: -9999 };

  function rollGlitch() {
    tick++;
    var spasm = (tick % 28) > 24;
    spans.forEach(function (s, i) {
      var calm = !spasm && (tick + i * 3) % 11 > 1;
      var r = function () { return (Math.sin(tick * 12.9898 + i * 78.233) * 43758.5453) % 1; };
      var a = r(), b = Math.abs(r() * 7 % 1), c = Math.abs(r() * 13 % 1);
      var g = glitch[i];
      g.sy = calm ? 1 : 0.7 + b * 1.1;
      g.rot = calm ? 0 : a * 14;
      g.dx = calm ? 0 : (c - 0.5) * 18;
      g.dy = calm ? 0 : (b - 0.5) * 22;
      g.flip = !calm && b > 0.93 ? ' scaleX(-1)' : '';
      g.blur = spasm ? 1.5 : 0;
      g.big = spasm ? 1.12 : 1;
    });
  }

  var RADIUS = 260;
  function physics() {
    spans.forEach(function (s, i) {
      var p = phys[i], g = glitch[i];
      var rect = s.getBoundingClientRect();
      // Ruheposition = aktuelle Mitte minus aktuelle Verschiebung (grob)
      var cx = rect.left + rect.width / 2 - p.x - g.dx;
      var cy = rect.top + rect.height / 2 - p.y - g.dy;
      var dx = cx + p.x - mouse.x, dy = cy + p.y - mouse.y;
      var d = Math.sqrt(dx * dx + dy * dy) || 1;
      var near = 0;
      if (d < RADIUS) {
        near = 1 - d / RADIUS;
        var f = near * near * 5.5;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
      // Feder zurück zur Ruheposition, Dämpfung
      p.vx += -p.x * 0.045;
      p.vy += -p.y * 0.045;
      p.vx *= 0.88;
      p.vy *= 0.88;
      p.x += p.vx;
      p.y += p.vy;
      var tilt = p.vx * 2.2;
      var grow = 1 + near * 0.35;
      s.style.transform = 'translate(' + (p.x + g.dx).toFixed(1) + 'px,' + (p.y + g.dy).toFixed(1) + 'px) rotate(' + (g.rot + tilt).toFixed(1) + 'deg) scale(' + (g.big * grow).toFixed(3) + ',' + (g.sy * grow).toFixed(3) + ')' + g.flip;
      s.style.filter = g.blur ? 'blur(' + g.blur + 'px)' : 'none';
      s.style.color = near > 0.15 ? 'hsl(0,' + Math.round(40 + near * 60) + '%,' + Math.round(80 - near * 30) + '%)' : '';
    });
    requestAnimationFrame(physics);
  }

  window.addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('pointerleave', function () { mouse.x = -9999; mouse.y = -9999; });
  document.addEventListener('mouseleave', function () { mouse.x = -9999; mouse.y = -9999; });

  if (!reduced) {
    setInterval(rollGlitch, 90);
    requestAnimationFrame(physics);
  }

  // Socials: Augen öffnen sich nach Nähe der Maus, die Pupillen folgen dem Zeiger
  var watchers = Array.prototype.slice.call(document.querySelectorAll('.watcher'));
  var touchOnly = window.matchMedia('(hover: none)').matches;
  function updateWatchers() {
    watchers.forEach(function (w) {
      var r = w.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + 24;
      var dx = mouse.x - cx, dy = mouse.y - cy;
      var d = Math.sqrt(dx * dx + dy * dy);
      var open = touchOnly ? 0.75 : Math.max(0, Math.min(1, 1 - d / 340));
      if (w.matches(':hover, :focus-visible')) open = 1;
      w.style.setProperty('--open', open.toFixed(3));
      var ang = Math.atan2(dy, dx), reach = Math.min(8, d / 25);
      w.style.setProperty('--px', (Math.cos(ang) * reach).toFixed(1) + 'px');
      w.style.setProperty('--py', (Math.sin(ang) * reach * 0.6).toFixed(1) + 'px');
    });
  }
  setInterval(updateWatchers, 40);

  // Musik: startet erst nach dem Klick auf "Betreten" (Browser blockieren Autoplay)
  var music = document.getElementById('music');
  var muteBtn = document.getElementById('mute');
  var gate = document.getElementById('gate');
  music.volume = 0.7;
  document.getElementById('gate-btn').addEventListener('click', function () {
    gate.classList.add('open');
    document.body.style.overflow = '';
    // Titel: jeder Buchstabe dreht sich einmal ganz herum (Drehung um die eigene senkrechte Achse, wie auf einem Drehteller), nacheinander von V bis zum letzten Buchstaben
    if (!reduced) {
      spans.forEach(function (s, i) {
        s.style.animationDelay = (0.5 + i * 0.14) + 's';
        s.classList.add('flip');
      });
    }
    music.play().catch(function () {});
  });
  // Lautstärke-Regler (der Knopf davor schaltet stumm bzw. wieder an)
  var volR = document.getElementById('vol-range');
  function volIcon() { muteBtn.textContent = (music.muted || music.volume === 0) ? '×' : '♪'; }
  volR.addEventListener('input', function () {
    var v = volR.value / 100;
    music.volume = v; music.muted = (v === 0);
    if (v > 0 && music.paused && gate.classList.contains('open')) music.play().catch(function () {});
    volIcon();
  });
  // Klick auf das Symbol öffnet bzw. schließt das Regler-Popup (Regler auf 0 = stumm)
  var volBox = document.getElementById('vol');
  muteBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = volBox.classList.toggle('open');
    muteBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('click', function (e) {
    if (!volBox.contains(e.target)) { volBox.classList.remove('open'); muteBtn.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') volBox.classList.remove('open'); });
  document.body.style.overflow = 'hidden';
})();
