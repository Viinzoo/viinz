(function () {
  var music = document.getElementById('music');
  function fmt(t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }

  // ---------- Uhr + Besucher (nur auf diesem Gerät gezählt) ----------
  var ct = document.getElementById('clock-t'), cn = document.getElementById('clock-n');
  var n = 1;
  try { n = (parseInt(localStorage.getItem('viinz-visits'), 10) || 0) + 1; localStorage.setItem('viinz-visits', n); } catch (e) {}
  cn.textContent = 'Besuch Nr. ' + n;
  function tick() {
    var d = new Date();
    ct.textContent = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
  tick(); setInterval(tick, 1000);

  // ---------- Geheimnis: Kreuz klicken oder Konami-Code ----------
  var sec = document.getElementById('secret'), term = document.getElementById('s-term');
  var wall = document.getElementById('wall'), bigEye = document.getElementById('big-eye');
  var nickInput = document.getElementById('s-nick');
  var typing = 0;
  function boom() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = new AC(), o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(120, ac.currentTime); o.frequency.exponentialRampToValueAtTime(30, ac.currentTime + 0.7);
      g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.7, ac.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.9);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 1);
      setTimeout(function () { ac.close(); }, 1500);
    } catch (e) {}
  }
  function typeLines(lines) {
    var id = ++typing; term.textContent = '';
    var li = 0, ci = 0;
    (function step() {
      if (id !== typing || li >= lines.length) return;
      term.textContent += lines[li].charAt(ci++);
      if (ci >= lines[li].length) { term.textContent += '\n'; li++; ci = 0; setTimeout(step, 260); } else setTimeout(step, 28);
    })();
  }
  var wallData = [];
  try { wallData = JSON.parse(localStorage.getItem('viinz-eyes') || '[]'); } catch (e) { wallData = []; }
  function placeEye() {
    var left = Math.random() < 0.5;
    return { x: left ? 5 + Math.random() * 21 : 74 + Math.random() * 21, y: 44 + Math.random() * 36 };
  }
  wallData = wallData.map(function (it) {
    if (typeof it === 'string') { var p = placeEye(); return { n: it, x: p.x, y: p.y }; }
    return it;
  });
  function save() { try { localStorage.setItem('viinz-eyes', JSON.stringify(wallData)); } catch (e2) {} }
  save();
  function makeEye(name, me) {
    var d = document.createElement('div'); d.className = 'weye' + (me ? ' me' : '');
    var b = document.createElement('b'), i = document.createElement('i'); b.appendChild(i);
    var s = document.createElement('span'); s.textContent = name;
    d.appendChild(b); d.appendChild(s); return d;
  }
  function addEye(name, me) { wall.appendChild(makeEye(name, me)); }
  function buildWall() {
    wall.innerHTML = '';
    addEye('VIINZ', false);
    wallData.forEach(function (it) { addEye(it.n, true); });
  }
  // Augen auf der Hauptseite
  var souls = document.getElementById('souls');
  function addSoul(it, hidden) {
    var w = document.createElement('div'); w.className = 'soul' + (hidden ? ' hid' : '');
    w.style.left = it.x.toFixed(1) + '%'; w.style.top = it.y.toFixed(1) + '%';
    w.appendChild(makeEye(it.n, true)); souls.appendChild(w); return w;
  }
  wallData.forEach(function (it) { addSoul(it, false); });
  function openSecret() {
    sec.hidden = false; sec.classList.remove('shake'); void sec.offsetWidth; sec.classList.add('shake');
    sec.scrollTop = 0; buildWall(); boom();
    window.dispatchEvent(new Event('viinz-burst'));
    for (var i = 0; i < 5; i++) setTimeout(function () { window.dispatchEvent(new Event('viinz-crack')); }, i * 160);
    var soul = wallData.length + 1;
    typeLines(['> zugriff gewährt', '> du bist nicht allein hier', '> seele nr. ' + (1337 + soul) + ' erkannt', '> hinterlasse ein auge.']);
    setTimeout(function () { nickInput.focus(); }, 1200);
  }
  function closeSecret() { sec.hidden = true; typing++; }
  document.getElementById('secret-cross').addEventListener('click', openSecret);
  document.getElementById('secret-close').addEventListener('click', closeSecret);
  document.getElementById('s-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = nickInput.value.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16);
    if (!n) return;
    var p = placeEye(), it = { n: n, x: p.x, y: p.y };
    wallData.push(it); if (wallData.length > 60) wallData.shift();
    save(); nickInput.value = '';
    addEye(n, true);
    var target = addSoul(it, true);
    window.dispatchEvent(new Event('viinz-crack')); boom();
    typeLines(['> auge geöffnet: ' + n, '> es steigt auf ...']);
    // Auge fliegt aus der Geheimseite heraus auf die Hauptseite
    var r = nickInput.getBoundingClientRect(), t = target.getBoundingClientRect();
    var fly = makeEye(n, true); fly.className += ' flyeye';
    fly.style.left = (r.left + r.width / 2) + 'px'; fly.style.top = (r.top + r.height / 2) + 'px';
    document.body.appendChild(fly);
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      fly.style.left = (t.left + t.width / 2) + 'px'; fly.style.top = (t.top + t.height / 2) + 'px'; fly.style.transform = 'translate(-50%,-50%) scale(1)';
    }); });
    setTimeout(function () { sec.style.transition = 'opacity .35s'; sec.style.opacity = '0'; }, 800);
    setTimeout(function () {
      closeSecret(); sec.style.opacity = ''; sec.style.transition = '';
      fly.remove(); target.classList.remove('hid'); target.classList.add('pop');
    }, 1200);
  });
  // Augen folgen der Maus
  window.addEventListener('mousemove', function (ev) {
    var eyes = sec.hidden ? [].slice.call(souls.querySelectorAll('.weye b')) : [bigEye].concat([].slice.call(wall.querySelectorAll('.weye b')));
    eyes.forEach(function (el) {
      var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = ev.clientX - cx, dy = ev.clientY - cy, d = Math.hypot(dx, dy) || 1;
      var max = el === bigEye ? r.width * 0.22 : 9, k = Math.min(1, d / 200);
      var p = el.firstElementChild; p.style.transform = 'translate(' + (dx / d * max * k).toFixed(1) + 'px,' + (dy / d * max * k * 0.6).toFixed(1) + 'px)';
    });
  });
  var code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], pos = 0;
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSecret(); return; }
    if (e.target && e.target.tagName === 'INPUT') return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = (k === code[pos]) ? pos + 1 : (k === code[0] ? 1 : 0);
    if (pos === code.length) { pos = 0; openSecret(); }
  });
})();
