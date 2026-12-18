/* =========================================================
   "Is this you?" card: a small corner spider web that
   vibrates and glows under the mouse, and a tiny black widow
   that hangs from it and drops down when the card is hovered.
   ========================================================= */
(function () {
  var card = document.querySelector('.note');
  if (!card) return;
  var cv = card.querySelector('.note__web');
  var spider = card.querySelector('.note__spider');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  var W = 1, H = 1, R = 260, N = 10, K = 0;
  var rx, ry, dx, dy, vx, vy, radii;
  var hx = 0, hy = 0; // hub: the card's top-right corner
  var mouse = { x: -999, y: -999, px: -999, py: -999, on: false, glow: 0 };

  function build() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    R = Math.min(W * (W < 500 ? 0.5 : 0.62), 300);
    hx = W; hy = 0;
    radii = [];
    var r = 10;
    while (r < R) { radii.push(r); r += 9 + r * 0.16; }
    K = radii.length;
    var n = N * K;
    rx = new Float32Array(n); ry = new Float32Array(n);
    dx = new Float32Array(n); dy = new Float32Array(n);
    vx = new Float32Array(n); vy = new Float32Array(n);
    for (var i = 0; i < N; i++) {
      // a quarter web, fanning out left and down from the corner
      var a = Math.PI / 2 + (i / (N - 1)) * (Math.PI / 2) + (Math.random() - 0.5) * 0.06;
      for (var k = 0; k < K; k++) {
        var rr = radii[k] * (1 + (Math.random() - 0.5) * 0.06);
        rx[i * K + k] = hx + Math.cos(a) * rr;
        ry[i * K + k] = hy + Math.sin(a) * rr;
      }
    }
  }

  function impulse(x, y, ix, iy) {
    for (var j = 0; j < rx.length; j++) {
      var ex = rx[j] + dx[j] - x, ey = ry[j] + dy[j] - y;
      var d = Math.sqrt(ex * ex + ey * ey);
      if (d > 90) continue;
      var f = 1 - d / 90; f *= f;
      vx[j] += ix * f; vy[j] += iy * f;
    }
  }

  function sim(dt) {
    for (var i = 0; i < N; i++) {
      for (var k = 0; k < K; k++) {
        var j = i * K + k, ax = 0, ay = 0, c = 0;
        if (i > 0) { ax += dx[j - K]; ay += dy[j - K]; c++; }
        if (i < N - 1) { ax += dx[j + K]; ay += dy[j + K]; c++; }
        if (k > 0) { ax += dx[j - 1]; ay += dy[j - 1]; c++; }
        if (k < K - 1) { ax += dx[j + 1]; ay += dy[j + 1]; c++; }
        ax = ax / c - dx[j]; ay = ay / c - dy[j];
        // the outermost ring and the edge strands are tied to the card
        var pin = (k === K - 1 || i === 0 || i === N - 1) ? 3 : 1;
        vx[j] += (-60 * pin * dx[j] + 70 * ax - 5 * vx[j]) * dt;
        vy[j] += (-60 * pin * dy[j] + 70 * ay - 5 * vy[j]) * dt;
      }
    }
    for (var q = 0; q < dx.length; q++) {
      dx[q] = Math.max(-14, Math.min(14, dx[q] + vx[q] * dt));
      dy[q] = Math.max(-14, Math.min(14, dy[q] + vy[q] * dt));
    }
  }

  function seg(a, b, ring) {
    var ax = rx[a] + dx[a], ay = ry[a] + dy[a], bx = rx[b] + dx[b], by = ry[b] + dy[b];
    ctx.moveTo(ax, ay);
    if (ring) {
      var mx = (ax + bx) / 2, my = (ay + by) / 2;
      ctx.quadraticCurveTo(mx + (hx - mx) * 0.07, my + (hy - my) * 0.07, bx, by);
    } else ctx.lineTo(bx, by);
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    var i, k;
    ctx.beginPath();
    for (i = 0; i < N; i++) for (k = 0; k < K - 1; k++) seg(i * K + k, i * K + k + 1, false);
    for (i = 0; i < N - 1; i++) for (k = 1; k < K; k++) seg(i * K + k, (i + 1) * K + k, true);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    // glow under the cursor and on vibrating strands
    ctx.globalCompositeOperation = 'lighter';
    var G = 150;
    for (i = 0; i < N; i++) {
      for (k = 0; k < K; k++) {
        var j = i * K + k;
        var e = Math.min(1, (Math.abs(vx[j]) + Math.abs(vy[j])) / 260);
        var g = 0;
        if (mouse.glow > 0.01) {
          var d = Math.hypot(rx[j] + dx[j] - mouse.x, ry[j] + dy[j] - mouse.y);
          if (d < G) g = (1 - d / G) * (1 - d / G) * mouse.glow;
        }
        var al = g * 0.9 + e * 0.6;
        if (al < 0.04) continue;
        ctx.beginPath();
        if (k < K - 1) seg(j, j + 1, false);
        if (i < N - 1 && k > 0) seg(j, j + K, true);
        ctx.strokeStyle = 'rgba(150, 235, 255,' + Math.min(0.95, al).toFixed(3) + ')';
        ctx.lineWidth = 0.9 + al;
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // the little spider on its silk
  var drop = 0, dropT = 0, sway = 0;
  function moveSpider(t, dt) {
    if (!spider) return;
    dropT = mouse.on ? 1 : 0;
    drop += (dropT - drop) * Math.min(1, dt * (mouse.on ? 2.2 : 1.4));
    var len = 30 + drop * 96 + Math.sin(t * 1.6) * 3;
    sway = Math.sin(t * 1.1) * (4 + drop * 4);
    spider.style.setProperty('--len', len.toFixed(1) + 'px');
    spider.style.setProperty('--sway', sway.toFixed(2) + 'deg');
  }

  var running = false, raf = 0, last = 0, acc = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    mouse.glow += ((mouse.on ? 1 : 0) - mouse.glow) * Math.min(1, dt * 5);
    acc += dt;
    while (acc > 1 / 90) { sim(1 / 90); acc -= 1 / 90; }
    draw();
    moveSpider(now / 1000, dt);
  }

  card.addEventListener('pointermove', function (e) {
    var r = cv.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (mouse.px > -900 && !reduce) impulse(x, y, (x - mouse.px) * 9, (y - mouse.py) * 9);
    mouse.px = x; mouse.py = y; mouse.x = x; mouse.y = y; mouse.on = true;
  });
  card.addEventListener('pointerleave', function () { mouse.on = false; mouse.px = mouse.py = -999; });

  build();
  if (reduce) { draw(); return; }
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) { if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
    else { running = false; cancelAnimationFrame(raf); }
  });
  io.observe(card);
  var t = 0;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(build, 150); });
})();
