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
  // ---------- Gemeinsame Augen-Wand ----------
  // Mit window.VIINZ_API (siehe config.js) werden die Augen für alle gespeichert, sonst nur lokal.
  var API = (window.VIINZ_API || '').replace(/\/$/, '');
  var BAD = ['fister', 'fick', 'wichs', 'hure', 'nutte', 'schlampe', 'arsch', 'penis', 'vagina', 'porn', 'sex', 'anal', 'nazi', 'hitler', 'heil', 'neger', 'nigg', 'fag', 'schwuchtel', 'kanake', 'spast', 'mongo', 'bitch', 'fuck', 'shit', 'cunt', 'rape', 'vergewalt', 'pedo', 'kinderfick', 'dick', 'cock', 'pussy', 'whore', 'retard'];
  function isBad(n) {
    var map = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '@': 'a', '$': 's', '!': 'i' };
    var s = n.toLowerCase().replace(/[01345@$!]/g, function (c) { return map[c]; }).replace(/[^a-zäöüß]/g, '');
    return BAD.some(function (w) { return s.indexOf(w) > -1; });
  }
  function posFor(id) {
    var h = 7; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    var left = (h & 1) === 0, a = ((h >>> 1) % 1000) / 1000, b = ((h >>> 11) % 1000) / 1000;
    return { x: left ? 5 + a * 21 : 74 + a * 21, y: 44 + b * 36 };
  }
  var eyes = [], mine = [], shown = {};
  try { mine = JSON.parse(localStorage.getItem('viinz-mine') || '[]'); } catch (e0) { mine = []; }
  function saveMine() { try { localStorage.setItem('viinz-mine', JSON.stringify(mine.slice(-30))); } catch (e1) {} }
  function loadLocal() {
    var l = []; try { l = JSON.parse(localStorage.getItem('viinz-eyes') || '[]'); } catch (e2) { l = []; }
    l = l.map(function (it) { return typeof it === 'string' ? { id: 'l' + Math.random().toString(36).slice(2, 8), n: it } : it; })
         .filter(function (it) { return it && it.n && !isBad(it.n); });
    l.forEach(function (it) { if (!it.id) it.id = 'l' + Math.random().toString(36).slice(2, 8); });
    return l;
  }
  function saveLocal() { try { localStorage.setItem('viinz-eyes', JSON.stringify(eyes)); } catch (e3) {} }
  var admin = '';
  try {
    var mt = /admin=([^&]+)/.exec(location.hash);
    if (mt) { sessionStorage.setItem('viinz-admin', decodeURIComponent(mt[1])); history.replaceState(null, '', location.pathname); }
    admin = sessionStorage.getItem('viinz-admin') || '';
  } catch (e4) {}

  function makeEye(name, me) {
    var d = document.createElement('div'); d.className = 'weye' + (me ? ' me' : '');
    var b = document.createElement('b'), i = document.createElement('i'); b.appendChild(i);
    var s = document.createElement('span'); s.textContent = name;
    d.appendChild(b); d.appendChild(s); return d;
  }
  function removeEye(id) {
    if (!API || !admin) return;
    fetch(API + '/eyes/' + encodeURIComponent(id), { method: 'DELETE', headers: { 'x-admin': admin } })
      .then(function () { return refresh(); });
  }
  function buildWall() {
    wall.innerHTML = '';
    wall.appendChild(makeEye('VIINZ', false));
    eyes.forEach(function (it) {
      var d = makeEye(it.n, mine.indexOf(it.id) > -1);
      if (admin) { d.style.cursor = 'pointer'; d.title = 'Löschen'; d.style.pointerEvents = 'auto'; d.addEventListener('click', function () { removeEye(it.id); }); }
      wall.appendChild(d);
    });
  }
  // Augen auf der Hauptseite
  var souls = document.getElementById('souls');
  function addSoul(it, hidden) {
    var p = posFor(it.id);
    var w = document.createElement('div'); w.className = 'soul' + (hidden ? ' hid' : '');
    w.style.left = p.x.toFixed(1) + '%'; w.style.top = p.y.toFixed(1) + '%';
    w.appendChild(makeEye(it.n, mine.indexOf(it.id) > -1)); souls.appendChild(w); shown[it.id] = w; return w;
  }
  function syncSouls() {
    var keep = {};
    eyes.slice(-24).forEach(function (it) { keep[it.id] = true; if (!shown[it.id]) addSoul(it, false).classList.add('pop'); });
    Object.keys(shown).forEach(function (id) { if (!keep[id]) { shown[id].remove(); delete shown[id]; } });
  }
  function refresh() {
    if (!API) { eyes = loadLocal(); saveLocal(); syncSouls(); if (!sec.hidden) buildWall(); return Promise.resolve(); }
    return fetch(API + '/eyes').then(function (r) { return r.json(); }).then(function (list) {
      if (Array.isArray(list)) { eyes = list; syncSouls(); if (!sec.hidden) buildWall(); }
    }).catch(function () {});
  }
  refresh();
  if (API) setInterval(refresh, 60000);

  function openSecret() {
    sec.hidden = false; sec.classList.remove('shake'); void sec.offsetWidth; sec.classList.add('shake');
    sec.scrollTop = 0; buildWall(); boom(); refresh();
    window.dispatchEvent(new Event('viinz-burst'));
    for (var i = 0; i < 5; i++) setTimeout(function () { window.dispatchEvent(new Event('viinz-crack')); }, i * 160);
    typeLines(['> zugriff gewährt', '> du bist nicht allein hier', '> ' + (eyes.length + 1) + ' augen beobachten dich', '> hinterlasse ein auge.']);
    setTimeout(function () { nickInput.focus(); }, 1200);
  }
  function closeSecret() { sec.hidden = true; typing++; }
  document.getElementById('secret-cross').addEventListener('click', openSecret);
  document.getElementById('secret-close').addEventListener('click', closeSecret);

  function flyIn(it) {
    var target = addSoul(it, true);
    window.dispatchEvent(new Event('viinz-crack')); boom();
    typeLines(['> auge geöffnet: ' + it.n, '> es steigt auf ...']);
    var r = nickInput.getBoundingClientRect(), t = target.getBoundingClientRect();
    var fly = makeEye(it.n, true); fly.className += ' flyeye';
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
  }
  var busy = false;
  document.getElementById('s-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = nickInput.value.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16);
    if (!n || busy) return;
    if (isBad(n)) { typeLines(['> abgelehnt.', '> dieses auge darf nicht hinein.']); return; }
    function done(it) {
      mine.push(it.id); saveMine(); eyes.push(it); nickInput.value = '';
      if (!API) saveLocal();
      wall.appendChild(makeEye(it.n, true)); flyIn(it);
    }
    if (!API) { done({ id: 'l' + Math.random().toString(36).slice(2, 8), n: n }); return; }
    busy = true; typeLines(['> sende signal ...']);
    fetch(API + '/eyes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ n: n }) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (res) {
        busy = false;
        if (res.s === 200 || res.s === 201) done(res.j);
        else if (res.s === 429) typeLines(['> zu schnell.', '> versuch es in einer minute wieder.']);
        else if (res.s === 409) typeLines(['> dieser name ist schon vergeben.']);
        else if (res.s === 422) typeLines(['> abgelehnt.', '> dieses auge darf nicht hinein.']);
        else typeLines(['> fehler im signal.', '> versuch es später wieder.']);
      })
      .catch(function () { busy = false; typeLines(['> verbindung verloren.', '> versuch es später wieder.']); });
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
