/* =========================================================
   Recent projects: the black widow walks down the page along the
   gutters between the project mockups and their text, and lays a
   real dragline of silk behind her, glued down at each project.

   - The spider is the same Three.js model and leg rig as the hero.
   - The silk is drawn like the hero web: thin, faint, glowing near the
     cursor, with dew drops; each sample of the line is a spring, so
     the mouse and her footsteps make it ring.
   - Normal page scroll drives how far she has walked (no pinning).
   One fixed, screen-sized overlay holds both canvases, and it only
   runs while the section is on screen.
   ========================================================= */
import { createSpiderHero } from './spider.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

export function initSpiderTrail(zz, opts = {}) {
  const small = !!opts.small;
  const rows = [...zz.querySelectorAll('.zrow')];
  const endEl = zz.querySelector('.zz__end');
  if (!rows.length || !endEl) return null;

  const SZ = small ? 0.36 : 0.52; // spider size (1 = hero size)
  const overlay = document.createElement('div');
  overlay.className = 'strail';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(overlay);

  /* ---------- the route, in section coordinates (px from the section's top-left) ---------- */
  const STEP = 6; // px between silk samples
  let PX = new Float32Array(0), PY = new Float32Array(0), NX = new Float32Array(0), NY = new Float32Array(0);
  let OFF = new Float32Array(0), VEL = new Float32Array(0), FIX = new Uint8Array(0);
  let total = 0, count = 0, secTop = 0, secLeft = 0;
  let anchors = []; // { i, c, lit, flash }
  let drops = [];

  function routePoints() {
    const r = zz.getBoundingClientRect();
    const narrow = window.innerWidth <= 900;
    const rail = 6;
    const pts = [{ x: narrow ? rail : r.width / 2, y: narrow ? -30 : -Math.min(140, r.width * 0.09), c: '' }];
    rows.forEach((row) => {
      const m = row.querySelector('.zrow__media').getBoundingClientRect();
      const info = row.querySelector('.zrow__info').getBoundingClientRect();
      const c = row.style.getPropertyValue('--c').trim();
      if (narrow) { pts.push({ x: rail, y: m.top - r.top + 24, c }); return; }
      const flip = row.classList.contains('zrow--flip');
      const x = flip ? (info.right + m.left) / 2 : (m.right + info.left) / 2;
      pts.push({ x: x - r.left, y: m.top - r.top + m.height / 2, c });
    });
    const e = endEl.getBoundingClientRect();
    pts.push({ x: narrow ? rail : e.left - r.left + e.width / 2, y: e.top - r.top - 34, c: '' });
    return pts;
  }

  function layout() {
    const r = zz.getBoundingClientRect();
    secTop = r.top + window.scrollY;
    secLeft = r.left + window.scrollX;
    const pts = routePoints();
    // dense curve first, then resample at an even spacing
    const dx = [], dy = [], isNode = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], h = b.y - a.y;
      const c1y = a.y + h * 0.55, c2y = b.y - h * 0.55;
      const n = 80;
      for (let k = i === 0 ? 0 : 1; k <= n; k++) {
        const u = k / n, v = 1 - u;
        dx.push(v * v * v * a.x + 3 * v * v * u * a.x + 3 * v * u * u * b.x + u * u * u * b.x);
        dy.push(v * v * v * a.y + 3 * v * v * u * c1y + 3 * v * u * u * c2y + u * u * u * b.y);
        isNode.push(k === n && i < pts.length - 2 ? i + 1 : 0);
      }
    }
    const xs = [], ys = [], nodeAt = [];
    let acc = 0, next = 0;
    xs.push(dx[0]); ys.push(dy[0]);
    for (let j = 1; j < dx.length; j++) {
      const seg = Math.hypot(dx[j] - dx[j - 1], dy[j] - dy[j - 1]);
      while (acc + seg >= next + STEP) {
        next += STEP;
        const f = (next - acc) / seg;
        xs.push(dx[j - 1] + (dx[j] - dx[j - 1]) * f);
        ys.push(dy[j - 1] + (dy[j] - dy[j - 1]) * f);
      }
      acc += seg;
      if (isNode[j]) nodeAt.push({ i: xs.length - 1, c: pts[isNode[j]].c });
    }
    count = xs.length;
    total = (count - 1) * STEP;
    PX = Float32Array.from(xs); PY = Float32Array.from(ys);
    NX = new Float32Array(count); NY = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = Math.max(0, i - 1), b = Math.min(count - 1, i + 1);
      const tx = PX[b] - PX[a], ty = PY[b] - PY[a], l = Math.hypot(tx, ty) || 1;
      NX[i] = -ty / l; NY[i] = tx / l;
    }
    const oldOff = OFF, oldVel = VEL;
    OFF = new Float32Array(count); VEL = new Float32Array(count);
    if (oldOff.length === count) { OFF.set(oldOff); VEL.set(oldVel); }
    FIX = new Uint8Array(count);
    FIX[0] = 1;
    anchors = nodeAt.map((n) => { FIX[n.i] = 1; return { i: n.i, c: n.c || '#8ea2ff', lit: false, flash: 0 }; });
    // dew drops caught on the line
    drops = [];
    for (let i = 8; i < count - 4; i += 10 + ((i * 7919) % 17)) drops.push({ i, t: ((i * 31) % 10) / 10, r: 0.7 + ((i * 13) % 10) / 10 });
  }

  const lenAtY = (y) => {
    if (y <= PY[0]) return 0;
    if (y >= PY[count - 1]) return total;
    let lo = 0, hi = count - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (PY[m] < y) lo = m; else hi = m; }
    const f = (y - PY[lo]) / ((PY[hi] - PY[lo]) || 1);
    return (lo + f) * STEP;
  };
  const at = (L) => {
    const fi = clamp(L / STEP, 0, count - 1);
    const i = Math.min(count - 2, Math.floor(fi)), f = fi - i;
    const x = PX[i] + (PX[i + 1] - PX[i]) * f, y = PY[i] + (PY[i + 1] - PY[i]) * f;
    return { x, y, tx: PX[i + 1] - PX[i], ty: PY[i + 1] - PY[i], i, f };
  };

  /* ---------- walking ---------- */
  let sL = 0, v = 0, lastSY = window.scrollY, heading = Math.PI / 2, placed = false;
  const lead = () => window.innerHeight * (window.innerWidth <= 900 ? 0.68 : 0.6);

  function drive(dt) {
    const sy = window.scrollY;
    const shiftY = lastSY - sy;
    lastSY = sy;
    const target = clamp(lenAtY(sy + lead() - secTop), 0, total);
    const gap = target - sL;
    // she strolls, and scurries when the page has run ahead of her
    const maxV = Math.abs(gap) > 260 ? 1100 : 300;
    const want = Math.abs(gap) < 3 ? 0 : clamp(gap * 3.2, -maxV, maxV);
    v += (want - v) * Math.min(1, dt * 7);
    sL = clamp(sL + v * dt, 0, total);
    const p = at(sL);
    if (Math.abs(v) > 8) heading = v > 0 ? Math.atan2(p.ty, p.tx) : Math.atan2(-p.ty, -p.tx);
    return { x: secLeft - window.scrollX + p.x, y: secTop - sy + p.y, h: heading, speed: Math.abs(v), shiftX: 0, shiftY };
  }

  /* ---------- silk physics (each sample moves sideways on a spring) ---------- */
  let simAcc = 0, tSec = 0;
  function simSilk(dt) {
    const laid = Math.min(count - 1, Math.floor(sL / STEP));
    simAcc += dt;
    while (simAcc > 1 / 120) {
      const h = 1 / 120;
      simAcc -= h;
      tSec += h;
      for (let i = 1; i < laid; i++) {
        if (FIX[i]) { OFF[i] = 0; VEL[i] = 0; continue; }
        // tension pulls it straight, a soft spring holds it in place, a faint breeze moves it
        const lap = OFF[i - 1] + OFF[i + 1] - 2 * OFF[i];
        const breeze = Math.sin(tSec * 0.9 + i * 0.045) * 0.9;
        VEL[i] += (lap * 900 - OFF[i] * 6 + breeze - VEL[i] * 2.6) * h;
      }
      for (let i = 1; i < laid; i++) OFF[i] = clamp(OFF[i] + VEL[i] * h, -26, 26);
    }
  }
  function pluck(x, y, vx, vy, R, gain) {
    const ox = secLeft - window.scrollX, oy = secTop - window.scrollY;
    const laid = Math.min(count - 1, Math.floor(sL / STEP));
    const lo = Math.max(1, Math.floor((y - oy - R - 40) / STEP) - 40);
    for (let i = lo; i < laid; i++) {
      const sx = ox + PX[i], syy = oy + PY[i];
      if (syy > y + R) break;
      const d = Math.hypot(sx - x, syy - y);
      if (d > R || FIX[i]) continue;
      const f = 1 - d / R;
      VEL[i] += (vx * NX[i] + vy * NY[i]) * gain * f * f;
    }
  }

  /* ---------- drawing ---------- */
  function draw(ctx, info) {
    if (!count) return;
    const { W, H, glow, mouse, spinneret } = info;
    const ox = secLeft - window.scrollX, oy = secTop - window.scrollY;
    const laidL = Math.max(0, sL - 10 * SZ);
    const end = Math.min(count - 1, Math.floor(laidL / STEP));
    const tip = at(laidL);
    const yMin = -60, yMax = H + 60;
    const X = (i) => ox + PX[i] + OFF[i] * NX[i];
    const Y = (i) => oy + PY[i] + OFF[i] * NY[i];

    // which samples are on screen
    let first = 0;
    while (first < end && Y(first) < yMin) first++;
    first = Math.max(0, first - 1);
    let last = first;
    while (last < end && Y(last) < yMax) last++;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(X(first), Y(first));
      for (let i = first + 1; i <= last; i++) ctx.lineTo(X(i), Y(i));
      if (last === end) {
        const tx = ox + tip.x, ty = oy + tip.y;
        ctx.lineTo(tx, ty);
        if (spinneret) ctx.lineTo(spinneret.x, spinneret.y);
      }
    };
    if (last > first || last === end) {
      // a soft halo, then the thread itself
      trace();
      ctx.strokeStyle = 'rgba(120, 140, 255, 0.07)';
      ctx.lineWidth = 4;
      ctx.stroke();
      trace();
      ctx.strokeStyle = 'rgba(214, 222, 255, 0.42)';
      ctx.lineWidth = 0.95;
      ctx.stroke();
    }

    // light runs along the thread near the cursor and where it is ringing
    ctx.globalCompositeOperation = 'lighter';
    const G = 230, mx = mouse.x, my = mouse.y;
    for (let i = Math.max(first, 1); i <= last; i++) {
      const ax = X(i - 1), ay = Y(i - 1), bx = X(i), by = Y(i);
      let g = 0;
      if (glow > 0.01) {
        const d = Math.hypot((ax + bx) / 2 - mx, (ay + by) / 2 - my);
        if (d < G) { const t = 1 - d / G; g = t * t * glow; }
      }
      const e = Math.min(1, (Math.abs(VEL[i]) + Math.abs(VEL[i - 1])) / 260);
      const al = g * 0.85 + e * 0.7;
      if (al < 0.04) continue;
      const c1 = Math.min(1, g * 1.4);
      ctx.strokeStyle = `rgba(${Math.round(176 - 96 * c1)},${Math.round(120 + 108 * c1)},255,${Math.min(0.95, al).toFixed(3)})`;
      ctx.lineWidth = 0.9 + al * 1.2;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
    if (glow > 0.01) {
      const rg = ctx.createRadialGradient(mx, my, 0, mx, my, 220);
      rg.addColorStop(0, `rgba(110, 130, 255, ${0.07 * glow})`);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(mx - 220, my - 220, 440, 440);
    }

    // dew drops
    for (const d of drops) {
      if (d.i >= end || d.i < first || d.i > last) continue;
      const x = X(d.i) + (X(d.i + 1) - X(d.i)) * d.t, y = Y(d.i) + (Y(d.i + 1) - Y(d.i)) * d.t;
      let g = 0;
      if (glow > 0.01) { const dd = Math.hypot(x - mx, y - my); if (dd < G) g = (1 - dd / G) * glow; }
      ctx.beginPath();
      ctx.arc(x, y, d.r * (1 + g * 0.7), 0, TAU);
      ctx.fillStyle = `rgba(200, 220, 255, ${(0.22 + g * 0.65).toFixed(3)})`;
      ctx.fill();
    }

    // where the line is glued down: a little attachment disc of fibres, lit in the project's colour
    for (const a of anchors) {
      const reached = a.i <= end;
      if (reached && !a.lit) { a.lit = true; a.flash = 1; }
      if (!reached && a.lit) a.lit = false;
      if (!reached) continue;
      const x = X(a.i), y = Y(a.i);
      if (y < yMin || y > yMax) continue;
      ctx.strokeStyle = 'rgba(214, 222, 255, 0.32)';
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      for (let k = 0; k < 7; k++) {
        const ang = (k / 7) * TAU + a.i * 0.37;
        const r1 = 5 + ((k * 5 + a.i) % 4);
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.cos(ang + 0.4) * r1 * 0.6, y + Math.sin(ang + 0.4) * r1 * 0.6, x + Math.cos(ang) * r1, y + Math.sin(ang) * r1);
      }
      ctx.stroke();
      const fl = a.flash;
      a.flash = Math.max(0, a.flash - 0.02);
      const rg = ctx.createRadialGradient(x, y, 0, x, y, 14 + fl * 26);
      rg.addColorStop(0, hexA(a.c, 0.55 + fl * 0.4));
      rg.addColorStop(1, hexA(a.c, 0));
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.arc(x, y, 14 + fl * 26, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU);
      ctx.fillStyle = 'rgba(240, 244, 255, 0.9)';
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function hexA(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }

  /* ---------- the spider ---------- */
  const spider = createSpiderHero(overlay, {
    small,
    model: opts.model,
    noGL: !opts.gl,
    noWeb: true,
    manual: true,
    spiderBefore: null,
    size: SZ,
    drive: (dt, now) => { simSilk(dt); return drive(dt, now); },
    onDraw: (ctx, info) => {
      // without WebGL there is no spider, but the silk still follows the scroll
      if (!opts.gl) { const d = drive(1 / 60); simSilk(1 / 60); void d; }
      draw(ctx, info);
    },
    onStep: (x, y) => pluck(x, y, (Math.random() - 0.5) * 140, (Math.random() - 0.5) * 140, 22, 0.6),
  });
  spider.show();

  // the cursor plucks the line when it crosses it
  let pmx = -1e4, pmy = -1e4, pt = 0;
  window.addEventListener('pointermove', (e) => {
    if (!on) return;
    const now = performance.now();
    if (pmx > -1e3) {
      const dts = Math.max(8, now - pt) / 1000;
      pluck(e.clientX, e.clientY, clamp((e.clientX - pmx) / dts, -2500, 2500), clamp((e.clientY - pmy) / dts, -2500, 2500), 60, 0.055);
    }
    pmx = e.clientX; pmy = e.clientY; pt = now;
  }, { passive: true });

  /* ---------- run only while the section is on screen ---------- */
  let on = false;
  function show() {
    if (on) return;
    on = true;
    overlay.classList.add('is-on');
    lastSY = window.scrollY;
    if (!placed) {
      // start a little behind where the page is, then walk in
      sL = clamp(lenAtY(window.scrollY + lead() - secTop) - 140, 0, total);
      const p = at(sL);
      heading = Math.atan2(p.ty, p.tx);
      spider.settle(secLeft - window.scrollX + p.x, secTop - window.scrollY + p.y, heading);
      placed = spider.isReady();
    }
    spider.run();
  }
  function hide() {
    if (!on) return;
    on = false;
    overlay.classList.remove('is-on');
    spider.halt();
  }
  const io = new IntersectionObserver((en) => { en[0].isIntersecting && !document.hidden ? show() : hide(); }, { rootMargin: '0px 0px 0px 0px' });
  io.observe(zz);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); else { const r = zz.getBoundingClientRect(); if (r.top < window.innerHeight && r.bottom > 0) show(); } });

  let rt = 0;
  const relayout = () => { clearTimeout(rt); rt = setTimeout(() => { layout(); spider.resize(); }, 140); };
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  if (window.ScrollTrigger) window.ScrollTrigger.addEventListener('refresh', relayout);
  layout();

  zz.classList.add('has-strail');
  return { layout, show, hide, spider };
}
