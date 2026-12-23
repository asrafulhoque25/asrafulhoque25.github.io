/* Footer phone number with a line-drawn spider walking on it.
   Four two-joint legs (knees up, like a digitigrade walker) step one group at a time;
   every digit a foot lands on is pressed down and the press ripples to its neighbours.
   The spider wanders on its own and follows the mouse when it comes close.
   Plain canvas, no libraries; it only animates while the footer is on screen. */
(function () {
  'use strict';
  var host = document.querySelector('[data-digi]');
  if (!host || !document.createElement('canvas').getContext) return;

  var TEXT = host.getAttribute('data-digi') || '01303119622';
  var N = TEXT.length;
  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  var g = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* ---------- layout ---------- */
  var W = 0, H = 0, dpr = 1, slot = 40, capH = 30, fontPx = 42, x0 = 0, groundY = 0, baseY = 0, rulerY = 0;
  var A = 40, B = 44, press = 4, hMin = 18, hMax = 60, hRest = 30;
  var digits = [];
  function layout() {
    var r = host.getBoundingClientRect();
    W = Math.max(200, r.width); H = Math.max(110, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    // digit size from the free height, limited by the width
    capH = Math.min((H - 30) * 0.22, (W - 16) / N / 1.2);
    fontPx = capH / 0.727;                 // Inter cap height is about 0.727 em
    slot = Math.min(capH * 1.18, (W - 16) / N);
    x0 = (W - slot * N) / 2 + slot / 2;    // centre of the first digit
    rulerY = H - 24;
    baseY = rulerY - 9;
    groundY = baseY - capH;                // the top of the digits, where feet land
    A = capH * 1.4; B = capH * 1.8;
    press = capH * 0.16;
    var reach = (A + B) * 0.92, span = slot * 1.6;
    hMax = Math.min(groundY - 18, Math.sqrt(Math.max(1, reach * reach - span * span)));
    hMin = capH * 0.95;
    hRest = Math.min(hMax * 0.7, capH * 1.25);
    if (!digits.length) {
      for (var i = 0; i < N; i++) digits.push({ ch: TEXT[i], y: 0, vy: 0, x: 0, vx: 0, load: 0 });
    }
    if (!body.init) { body.x = x0 + slot * (N / 2 - 0.5); body.h = hRest; body.init = true; placeFeet(); }
  }
  function dx(i) { return x0 + i * slot; }

  /* ---------- spider ---------- */
  var body = { x: 0, h: 30, vx: 0, vh: 0, init: false };
  // outer-left, inner-left, inner-right, outer-right; groups step in turns
  var legs = [
    { off: -1.5, side: -1, group: 0 }, { off: -0.5, side: -1, group: 1 },
    { off: 0.5, side: 1, group: 0 }, { off: 1.5, side: 1, group: 1 }
  ];
  // the digit a leg wants: its offsets are one slot apart, so the four legs always
  // land on four neighbouring digits and never share one
  function wantDigit(L, k, x) {
    return clamp(Math.round((x + L.off * slot - x0) / slot), k, N - 4 + k);
  }
  function placeFeet() {
    legs.forEach(function (L, k) { L.d = wantDigit(L, k, body.x); L.to = -1; L.step = 0; L.fx = dx(L.d); L.fy = groundY; });
  }
  function footPos(L) {
    if (L.step > 0) return { x: L.fx, y: L.fy };
    var D = digits[L.d];
    return { x: dx(L.d) + D.x, y: groundY + D.y };
  }

  /* ---------- behaviour ---------- */
  var pointer = { x: -1e4, y: -1e4, inside: false, seen: 0 };
  var wander = { x: 0, h: 30, speed: 70, until: 0 };
  var time = 0;
  function chooseWander() {
    var lo = dx(0) + slot * 1.5, hi = dx(N - 1) - slot * 1.5;
    var r = Math.random();
    wander.x = lo + Math.random() * (hi - lo);
    wander.speed = r < 0.2 ? 240 : 70 + Math.random() * 50;  // now and then a quick dash
    wander.h = Math.random() < 0.2 ? hMax * 0.95 : hRest * (0.85 + Math.random() * 0.3); // now and then it stands tall
    wander.until = time + 2.2 + Math.random() * 3.2;
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    var r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
    pointer.inside = pointer.x > -40 && pointer.x < W + 40 && pointer.y > -70 && pointer.y < H + 20;
    pointer.seen = time;
  }, { passive: true });
  document.addEventListener('pointerleave', function () { pointer.inside = false; });

  /* ---------- simulation ---------- */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function update(dt) {
    time += dt;
    var lo = dx(0) + slot * 1.5, hi = dx(N - 1) - slot * 1.5;
    var follow = fine && pointer.inside && time - pointer.seen < 4;
    var tx, th, vmax;
    if (follow) {
      tx = clamp(pointer.x, lo, hi);
      th = clamp(groundY - pointer.y, hMin, hMax);
      vmax = 200;
    } else {
      if (time > wander.until) chooseWander();
      tx = wander.x; th = wander.h; vmax = wander.speed;
    }
    // body: a damped spring with a speed limit
    var ax = (tx - body.x) * 18 - body.vx * 8;
    body.vx = clamp(body.vx + ax * dt, -vmax, vmax);
    body.x = clamp(body.x + body.vx * dt, lo, hi);
    var ah = (th - body.h) * 14 - body.vh * 7;
    body.vh += ah * dt;
    body.h = clamp(body.h + body.vh * dt, hMin, hMax);

    // legs: the leading leg steps first, then the next, like a wave through the feet;
    // when the body runs, two legs may be in the air at once
    var fast = Math.abs(body.vx) > 140;
    var busy = 0, maxBusy = fast ? 2 : 1, lead = body.vx >= 0 ? 1 : -1;
    legs.forEach(function (L) { if (L.step > 0) busy++; });
    legs.forEach(function (L) {
      if (L.step === 0) return;
      L.step += dt / L.dur;
      var t = Math.min(1, L.step), e = t * t * (3 - 2 * t);
      var tx2 = dx(L.to) + digits[L.to].x;
      L.fx = L.sx + (tx2 - L.sx) * e;
      L.fy = L.sy + (groundY + digits[L.to].y - L.sy) * e - Math.sin(Math.PI * t) * capH * 0.42;
      if (t >= 1) { L.step = 0; L.d = L.to; L.to = -1; land(L.d, L.side); busy--; }
    });
    var order = lead > 0 ? [3, 2, 1, 0] : [0, 1, 2, 3];
    var lagX = body.vx * (fast ? 0.14 : 0.2);
    for (var oi = 0; oi < 4 && busy < maxBusy; oi++) {
      var k = order[oi], L = legs[k];
      if (L.step > 0) continue;
      var want = wantDigit(L, k, body.x + lagX);
      var ideal = body.x + lagX + L.off * slot;
      if (want === L.d || Math.abs(ideal - dx(L.d)) < slot * 0.62) continue;
      // wait while another foot still stands on (or is heading to) that digit
      var blocked = legs.some(function (o, j) { return j !== k && (o.d === want && o.step === 0 || o.to === want); });
      if (blocked) continue;
      var p = footPos(L);
      L.sx = p.x; L.sy = p.y; L.fx = p.x; L.fy = p.y;
      L.to = want; L.step = 0.0001;
      L.dur = (fast ? 0.1 : 0.15) + Math.min(0.1, (Math.abs(want - L.d) - 1) * 0.04);
      busy++;
    }
    // don't let the body run away from its feet
    var minF = 1e9, maxF = -1e9;
    legs.forEach(function (L) { var p = footPos(L); if (p.x < minF) minF = p.x; if (p.x > maxF) maxF = p.x; });
    var lim = (A + B) * 0.8;
    if (body.x < maxF - lim) { body.x = maxF - lim; body.vx *= 0.5; }
    if (body.x > minF + lim) { body.x = minF + lim; body.vx *= 0.5; }

    // digits: springs pressed by planted feet, coupled to their neighbours so presses ripple
    for (var i = 0; i < N; i++) digits[i].load = 0;
    legs.forEach(function (L) { if (L.step === 0 && L.d >= 0) digits[L.d].load += 1; });
    for (i = 0; i < N; i++) {
      var D = digits[i];
      var left = i > 0 ? digits[i - 1] : null, right = i < N - 1 ? digits[i + 1] : null;
      var couple = ((left ? left.y : 0) + (right ? right.y : 0) - 2 * D.y) * 55;
      var target2 = D.load * press;
      D.vy += ((target2 - D.y) * 190 + couple - D.vy * 11) * dt;
      var coupleX = ((left ? left.x : 0) + (right ? right.x : 0) - 2 * D.x) * 30;
      D.vx += (-D.x * 120 + coupleX - D.vx * 10) * dt;
    }
    for (i = 0; i < N; i++) { digits[i].y += digits[i].vy * dt; digits[i].x += digits[i].vx * dt; }
  }
  // a foot landing: push the digit down and a little sideways, and its neighbours less
  function land(i, side) {
    var kick = capH * 5.5;
    digits[i].vy += kick;
    digits[i].vx += side * capH * 2.2;
    if (i > 0) digits[i - 1].vy += kick * 0.3;
    if (i < N - 1) digits[i + 1].vy += kick * 0.3;
    body.vh -= capH * 0.9; // the body dips a touch on each step
  }

  /* ---------- drawing ---------- */
  var col = { line: '#f4f2ee', mute: '#8a8884', faint: 'rgba(244,242,238,.22)', ink: '#0a0a0a' }, colAt = -1;
  function readColors() {
    var s = getComputedStyle(document.documentElement);
    col.line = (s.getPropertyValue('--bone') || '#f4f2ee').trim();
    col.mute = (s.getPropertyValue('--mute') || '#8a8884').trim();
    col.faint = (s.getPropertyValue('--line-2') || 'rgba(244,242,238,.22)').trim();
    col.ink = (s.getPropertyValue('--ink') || '#0a0a0a').trim();
  }
  function ik(hx, hy, fx, fy, side) {
    var vx = fx - hx, vy = fy - hy;
    var d = Math.sqrt(vx * vx + vy * vy);
    // keep the knee from folding shut when a lifted foot swings close to the body
    d = clamp(d, (A + B) * 0.5, A + B - 0.5);
    var base = Math.atan2(vy, vx);
    var a = Math.acos(clamp((A * A + d * d - B * B) / (2 * A * d), -1, 1));
    // two possible knees: keep the one above the hip-to-foot line on the leg's own side
    // (left legs bend up-left, right legs up-right), so a knee never flips mid-step
    var k1x = hx + Math.cos(base + a) * A, k1y = hy + Math.sin(base + a) * A;
    var cross = vx * (k1y - hy) - vy * (k1x - hx);
    var knee = (cross > 0) === (side < 0) ? { x: k1x, y: k1y } : { x: hx + Math.cos(base - a) * A, y: hy + Math.sin(base - a) * A };
    var kneeAng = Math.acos(clamp((A * A + B * B - d * d) / (2 * A * B), -1, 1)) * 180 / Math.PI;
    // pull the foot onto the reachable circle around the knee
    var lx = fx - knee.x, ly = fy - knee.y, ll = Math.sqrt(lx * lx + ly * ly) || 1;
    return { kx: knee.x, ky: knee.y, fx: knee.x + lx / ll * B, fy: knee.y + ly / ll * B, ang: kneeAng };
  }
  function draw() {
    if (time - colAt > 1) { readColors(); colAt = time; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);

    // ruler with fine ticks
    g.strokeStyle = col.faint; g.lineWidth = 1;
    g.beginPath(); g.moveTo(4, rulerY + 0.5); g.lineTo(W - 4, rulerY + 0.5); g.stroke();
    g.beginPath();
    for (var t = 0, step = slot / 4; t * step < W; t++) {
      var tx = (x0 - slot / 2) % step + t * step, big = Math.abs(((tx - x0) / slot) % 1) < 0.01;
      g.moveTo(Math.round(tx) + 0.5, rulerY - (big ? 4 : 2)); g.lineTo(Math.round(tx) + 0.5, rulerY);
    }
    g.stroke();

    // digits and their live positions
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '200 ' + fontPx.toFixed(1) + 'px Inter, ui-sans-serif, system-ui, sans-serif';
    g.fillStyle = col.line;
    for (var i = 0; i < N; i++) {
      var D = digits[i], x = dx(i) + D.x;
      g.fillText(D.ch, x, baseY + D.y);
    }
    g.font = '500 9px Inter, ui-sans-serif, system-ui, sans-serif';
    g.fillStyle = col.mute;
    for (i = 0; i < N; i++) g.fillText(((dx(i) + digits[i].x) / W).toFixed(3), dx(i) + digits[i].x, rulerY + 14);

    // spider
    var hx = body.x, hy = groundY - body.h;
    g.strokeStyle = col.line; g.lineWidth = 1.5; g.lineCap = 'round'; g.lineJoin = 'round';
    var labels = [];
    legs.forEach(function (L) {
      var p = footPos(L), s = ik(hx, hy, p.x, p.y, L.side);
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(s.kx, s.ky); g.lineTo(s.fx, s.fy); g.stroke();
      labels.push({ x: s.kx + L.side * (Math.abs(L.off) > 1 ? 7 : 6), y: s.ky + (Math.abs(L.off) > 1 ? -2 : 9), t: s.ang.toFixed(1) + '\u00b0', side: L.side });
    });
    g.fillStyle = col.mute; g.font = '500 9px Inter, ui-sans-serif, system-ui, sans-serif';
    labels.forEach(function (l) { g.textAlign = l.side < 0 ? 'right' : 'left'; g.fillText(l.t, l.x, l.y); });
    g.textAlign = 'center';
    g.fillText((body.h / capH * 40).toFixed(1), hx, hy - 8);
    // body: a small ring
    g.fillStyle = col.ink;
    g.beginPath(); g.arc(hx, hy, 3.2, 0, Math.PI * 2); g.fill(); g.stroke();

  }

  /* ---------- loop: only while on screen ---------- */
  var running = false, visible = false, last = 0, raf = 0;
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now;
    update(dt);
    draw();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running || reduce) return;
    running = true; last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function boot() {
    layout();
    draw();
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !document.hidden) start(); else stop();
      }, { rootMargin: '100px' }).observe(host);
    } else start();
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (visible) start(); });
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { layout(); placeFeet(); draw(); }, 120);
    });
  }
  // wait for the thin Inter weight so the first frame is drawn with it
  if (document.fonts && document.fonts.load) {
    document.fonts.load('200 40px Inter').then(boot, boot);
  } else boot();
})();
