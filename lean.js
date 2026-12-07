(function () {
  // Doppelbecher kippt beim Scrollen, der Saft fällt in die Bildmitte und wird zu einem Fluss nach unten.
  // Die Flüssigkeit wird als Formen auf ein Canvas gezeichnet, der SVG-Filter #lean-goo macht sie glänzend.
  var $ = function (id) { return document.getElementById(id); };
  var svg = $('scene-svg'), cup = $('cup'), surf = $('surf'), surfshine = $('surfshine');
  var canvas = $('lean-canvas'), ctx = canvas.getContext('2d');
  var hint = $('hint'), caption = $('caption');
  var RES = 0.5;
  var W = 0, H = 0, ps = 0, target = 0;

  var fingers = [];
  var seed = 11;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  for (var f = 0; f < 6; f++) fingers.push({ u: -0.42 + f * 0.168 + (rnd() - 0.5) * 0.05, len: 0.25 + rnd() * 0.75, w: 11 + rnd() * 4 });

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function ease(t) { return 1 - Math.pow(1 - t, 2.2); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function progress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
  }
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    canvas.width = Math.max(1, Math.round(W * RES));
    canvas.height = Math.max(1, Math.round(H * RES));
    target = progress();
  }
  window.addEventListener('scroll', function () { target = progress(); }, { passive: true });
  window.addEventListener('resize', resize);
  resize();

  function bar(x, y1, y2, w) { ctx.fillRect(x - w / 2, y1, w, Math.max(0, y2 - y1)); }
  function dot(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); }

  function frame(t) {
    ps += (target - ps) * 0.1;
    var p = ps;

    // Becher: kippt und wandert dabei nach oben in die Mitte
    var s = Math.max(0.8, Math.min(W, H) / 620);
    var tilt = ease(clamp(p / 0.55, 0, 1));
    var move = ease(clamp(p / 0.45, 0, 1));
    var th = 118 * tilt, thr = th * Math.PI / 180;
    var endR = 118 * Math.PI / 180;
    var lipEnd = (63 * Math.cos(endR) + 88 * Math.sin(endR)) * s;
    var cx = lerp(W * 0.16, W / 2 - lipEnd, move); // startet links, kippt nach rechts zur Mitte
    var cy = lerp(H * 0.22, H * 0.15, move);
    cup.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + th.toFixed(2) + ') scale(' + s.toFixed(3) + ')');

    // Füllstand (lokal: Rand bei -88, Boden bei 88)
    var L = -50 + 138 * clamp((p - 0.05) / 0.85, 0, 1);
    var full = clamp((88 - L) / 138, 0, 1);
    surf.style.opacity = full.toFixed(3);
    surfshine.style.opacity = full.toFixed(3);

    var lx = 63 * Math.cos(thr) + 88 * Math.sin(thr);
    var ly = 63 * Math.sin(thr) - 88 * Math.cos(thr);
    var pour = ly - L;
    var pouring = pour > 0 && L < 86;
    var x0 = cx + lx * s, y0 = cy + ly * s;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(RES, 0, 0, RES, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';

    var yh = Math.min(H - 40, y0 + 80 * s);           // hier trifft der Strahl auf
    var xh0 = x0 + 10 * s; // Aufprall direkt unter der Kante, danach zieht der Fluss in die Mitte
    function xc(y) {
      var k = clamp((y - yh) / 320, 0, 1);
      k = k * k * (3 - 2 * k);
      return lerp(xh0, W / 2 + 55 * Math.sin(y * 0.0055 + 1.3) * k, k);
    }
    var ws = pouring ? clamp(8 + pour * 0.22, 12, 28) * s * 0.75 : 0;
    ws = Math.max(ws, pouring ? 12 : 0);

    // Strahl vom Becherrand zur Mitte
    if (pouring) {
      var xh = xc(yh);
      ctx.lineCap = 'round';
      ctx.lineWidth = ws;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + 14 * s, y0 + 30 * s, xh, yh);
      ctx.stroke();
      // Spritzer an der Aufprallstelle
      for (var k = 0; k < 5; k++) {
        var a = k * 1.256 + 0.4;
        var jump = Math.abs(Math.sin(t * 0.009 + k * 1.7));
        dot(xh + Math.cos(a) * (14 + jump * 16) * s * 0.7, yh - jump * 18 * s * 0.6, 9);
      }
    }

    // Fluss durch die Bildmitte
    var D = clamp((p - 0.08) / 0.55, 0, 1) * (H * 1.15 - yh);
    if (D > 2) {
      var g = clamp((p - 0.08) / 0.92, 0, 1);
      var wTop = Math.max(16, ws * 1.5, 24 * (1 - g) + 16);
      var wBot = 70 + 340 * g;
      var yEnd = Math.min(yh + D, H + 40);
      var span = Math.max(200, H - yh);
      var widthAt = function (y) {
        var fr = clamp((y - yh) / span, 0, 1);
        return (wTop + (wBot - wTop) * Math.pow(fr, 0.8)) * (1 + 0.07 * Math.sin(y * 0.031 + t * 0.0012));
      };
      // Flussbett als eine geschlossene Fläche (keine Nähte)
      var left = [], right = [];
      for (var y = yh; y <= yEnd; y += 6) {
        var w = widthAt(y), c = xc(y);
        left.push([c - w / 2, y]); right.push([c + w / 2, y]);
      }
      var wl = widthAt(yEnd), cl = xc(yEnd);
      left.push([cl - wl / 2, yEnd]); right.push([cl + wl / 2, yEnd]);
      ctx.beginPath();
      ctx.moveTo(left[0][0], left[0][1]);
      for (var li = 1; li < left.length; li++) ctx.lineTo(left[li][0], left[li][1]);
      for (var ri = right.length - 1; ri >= 0; ri--) ctx.lineTo(right[ri][0], right[ri][1]);
      ctx.closePath();
      ctx.fill();
      // Strömung: helle Bahnen, die nach unten wandern
      // weiche Wellen (nur im Glanz sichtbar), die mit der Strömung nach unten ziehen
      ctx.globalCompositeOperation = 'destination-out';
      for (var lane = 0; lane < 5; lane++) {
        var u = (lane / 4 - 0.5) * 0.6;
        for (var ys0 = yh + 40; ys0 < yEnd; ys0 += 90) {
          var ys = ys0 + ((t * 0.12 + lane * 31) % 90);
          if (ys > yEnd - 20) continue;
          var bx = xc(ys) + u * widthAt(ys);
          var gr = ctx.createRadialGradient(bx, ys, 0, bx, ys, 26);
          gr.addColorStop(0, 'rgba(0,0,0,0.22)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gr;
          ctx.fillRect(bx - 26, ys - 26, 52, 52);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#fff';
      // Front mit Tropfnasen
      var yF = yh + D;
      if (yF < H + 30) {
        var wF = widthAt(yF);
        for (var fi = 0; fi < fingers.length; fi++) {
          var fg = fingers[fi];
          var fx = xc(yF) + fg.u * wF;
          var fl = 20 + fg.len * 70 * (0.6 + 0.4 * Math.sin(t * 0.002 + fi));
          bar(fx, yF - 12, yF + fl, fg.w);
          dot(fx, yF + fl, fg.w * 0.95);
        }
        dot(xc(yF), yF, Math.min(wF * 0.3, 24));
      }
    }

    hint.style.opacity = clamp(1 - p / 0.04, 0, 1);
    caption.style.opacity = clamp((p - 0.5) / 0.2, 0, 1) * clamp((0.97 - p) / 0.1, 0, 1);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
