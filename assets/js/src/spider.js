/* =========================================================
   Spider hero: an interactive orb web (2D canvas) and a
   procedural 3D spider (Three.js) that walks on it.

   - The web covers the whole banner. Every strand is made of
     nodes on springs, so the mouse makes it vibrate and glow.
   - The spider has 8 legs with their own steps (2-bone IK),
     looks at the mouse, gets alert when the mouse comes near
     and wanders around the web on its own.
   Screen coordinates are px with y down; the 3D world uses the
   same px with the origin in the centre and y up.
   ========================================================= */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, SphereGeometry, CylinderGeometry, ConeGeometry,
  MeshPhysicalMaterial, DirectionalLight, HemisphereLight, PointLight, PlaneGeometry, ShadowMaterial,
  Vector3, Quaternion, VSMShadowMap, SRGBColorSpace, ACESFilmicToneMapping, PMREMGenerator, CanvasTexture,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
const ease = (t) => t * t * (3 - 2 * t);

export function createSpiderHero(stage, opts = {}) {
  const reduce = !!opts.reduce;
  const small = !!opts.small;
  // the same spider and web can live in other places (e.g. the "Is this you?" card)
  const cfg = {
    hub: opts.hub || (small ? [0.5, 0.16] : [0.76, 0.42]),
    radials: opts.radials || (small ? 16 : 26),
    size: opts.size || 0,
    region: opts.region || null, // [x0, x1, y0, y1] as fractions, where it wanders
    silk: opts.silk || 'rgba(150, 168, 255, 0.13)',
    drops: opts.drops != null ? opts.drops : (small ? 40 : 90),
    reach: opts.reach || 0, // web radius as a fraction of the width (0 = fill the stage)
    // no orb web: the caller draws its own silk (onDraw) and drives the spider (drive)
    noWeb: !!opts.noWeb,
  };

  /* ---------- canvases ---------- */
  const webCv = document.createElement('canvas');
  webCv.className = 'sw__web';
  webCv.setAttribute('aria-hidden', 'true');
  const spCv = document.createElement('canvas');
  spCv.className = 'sw__spider';
  spCv.setAttribute('aria-hidden', 'true');
  stage.insertBefore(webCv, stage.firstChild);
  // the spider walks over the name but behind the tool tiles and the portrait
  const before = 'spiderBefore' in opts ? opts.spiderBefore : stage.querySelector('.px__tiles');
  stage.insertBefore(spCv, before || null);
  const ctx = webCv.getContext('2d');

  let W = 1, H = 1, S = 1;
  const dprWeb = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  const dprGL = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);

  /* ---------- pointer ---------- */
  const mouse = { x: -9999, y: -9999, px: -9999, py: -9999, vx: 0, vy: 0, inside: false, until: 0, t: 0 };

  /* =========================================================
     Web
     ========================================================= */
  const web = { hx: 0, hy: 0, N: 0, K: 0, rx: null, ry: null, dx: null, dy: null, vx: null, vy: null, drops: [], segs: null };

  function buildWeb() {
    web.hx = W * cfg.hub[0];
    web.hy = H * cfg.hub[1];
    if (cfg.noWeb) {
      web.N = 0; web.K = 0;
      web.rx = web.ry = web.dx = web.dy = web.vx = web.vy = new Float32Array(0);
      web.segs = new Int32Array(0); web.anchors = null; web.drops = [];
      return;
    }
    const N = cfg.radials;
    const corners = [[0, 0], [W, 0], [0, H], [W, H]];
    const maxR = cfg.reach ? cfg.reach * W : Math.max(...corners.map(([x, y]) => Math.hypot(x - web.hx, y - web.hy))) + 60;
    const radii = [];
    let r = 20 * S;
    while (r < maxR) { radii.push(r); r += (15 + r * 0.1) * S; }
    const K = radii.length;
    web.N = N; web.K = K;
    const n = N * K;
    web.rx = new Float32Array(n); web.ry = new Float32Array(n);
    web.dx = new Float32Array(n); web.dy = new Float32Array(n);
    web.vx = new Float32Array(n); web.vy = new Float32Array(n);
    const angles = [];
    for (let i = 0; i < N; i++) angles.push((i / N) * TAU + rand(-0.32, 0.32) * (TAU / N));
    for (let i = 0; i < N; i++) {
      for (let k = 0; k < K; k++) {
        // each ring wobbles a little so it reads like a hand-spun spiral
        const rr = radii[k] * (1 + rand(-0.035, 0.035)) + (i / N) * (radii[Math.min(k + 1, K - 1)] - radii[k]) * 0.35;
        const j = i * K + k;
        web.rx[j] = web.hx + Math.cos(angles[i]) * rr;
        web.ry[j] = web.hy + Math.sin(angles[i]) * rr;
      }
    }
    // segments: [a, b, isRing]
    const segs = [];
    for (let i = 0; i < N; i++) {
      for (let k = 0; k < K - 1; k++) segs.push(i * K + k, i * K + k + 1, 0);
      for (let k = 1; k < K; k++) segs.push(i * K + k, ((i + 1) % N) * K + k, 1);
    }
    web.segs = new Int32Array(segs);
    // a small web is held by anchor threads running from its outer ring to the frame
    web.anchors = null;
    if (cfg.reach) {
      web.anchors = [];
      for (let i = 0; i < N; i++) {
        const c = Math.cos(angles[i]), sn = Math.sin(angles[i]);
        const tx = c > 0 ? (W - web.hx) / c : c < 0 ? -web.hx / c : Infinity;
        const ty = sn > 0 ? (H - web.hy) / sn : sn < 0 ? -web.hy / sn : Infinity;
        const t = Math.min(tx, ty);
        if (t > maxR * 1.02 && i % 2 === 0) web.anchors.push(i, web.hx + c * t, web.hy + sn * t);
      }
    }
    // dew drops on random ring strands
    web.drops = [];
    const nd = cfg.drops;
    for (let d = 0; d < nd; d++) {
      web.drops.push({ i: (Math.random() * N) | 0, k: 1 + ((Math.random() * (K - 1)) | 0), t: Math.random(), r: rand(0.8, 2.2) * S });
    }
  }

  function impulse(x, y, vx, vy, R, gain) {
    const R2 = R * R;
    for (let j = 0; j < web.rx.length; j++) {
      const ex = web.rx[j] + web.dx[j] - x, ey = web.ry[j] + web.dy[j] - y;
      const d2 = ex * ex + ey * ey;
      if (d2 > R2) continue;
      const f = 1 - Math.sqrt(d2) / R;
      web.vx[j] += vx * gain * f * f;
      web.vy[j] += vy * gain * f * f;
    }
  }

  function simWeb(dt) {
    const { N, K, dx, dy, vx, vy } = web;
    const ks = 55, kc = 70, c = 5.5, lim = 24 * S;
    for (let i = 0; i < N; i++) {
      const il = ((i - 1 + N) % N) * K, ir = ((i + 1) % N) * K, ii = i * K;
      for (let k = 0; k < K; k++) {
        const j = ii + k;
        let ax = dx[il + k] + dx[ir + k], ay = dy[il + k] + dy[ir + k], cnt = 2;
        if (k > 0) { ax += dx[j - 1]; ay += dy[j - 1]; cnt++; }
        if (k < K - 1) { ax += dx[j + 1]; ay += dy[j + 1]; cnt++; }
        ax = ax / cnt - dx[j]; ay = ay / cnt - dy[j];
        vx[j] += (-ks * dx[j] + kc * ax - c * vx[j]) * dt;
        vy[j] += (-ks * dy[j] + kc * ay - c * vy[j]) * dt;
      }
    }
    for (let j = 0; j < dx.length; j++) {
      dx[j] = clamp(dx[j] + vx[j] * dt, -lim, lim);
      dy[j] = clamp(dy[j] + vy[j] * dt, -lim, lim);
    }
  }

  let glowAmt = 0;
  // 0..1 while the web is being spun after enter(); 1 = complete
  let weave = 1, weaveStart = 0;
  function segOn(s) {
    if (weave >= 1) return true;
    const f = (web.segs[s] % web.K) / web.K;
    // radials shoot out from the hub first, then the rings are laid from the centre outwards
    return web.segs[s + 2] ? f < (weave - 0.3) / 0.7 : f < weave / 0.45;
  }
  function drawWeb(spinneret) {
    const { rx, ry, dx, dy, vx, vy, segs, hx, hy, K } = web;
    ctx.setTransform(dprWeb, 0, 0, dprWeb, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    if (cfg.noWeb) {
      if (opts.onDraw) opts.onDraw(ctx, { W, H, S, glow: glowAmt, mouse, spinneret });
      return;
    }

    // base silk; a small web fades out towards its outer rings
    ctx.strokeStyle = cfg.silk;
    ctx.lineWidth = 0.8;
    const bands = cfg.reach ? 3 : 1;
    for (let band = 0; band < bands; band++) {
      ctx.globalAlpha = bands > 1 ? [1, 0.7, 0.42][band] : 1;
      ctx.beginPath();
      for (let s = 0; s < segs.length; s += 3) {
        const a = segs[s], b = segs[s + 1];
        if (bands > 1 && Math.min(2, ((a % K) / K * 3) | 0) !== band) continue;
        if (!segOn(s)) continue;
        const ax = rx[a] + dx[a], ay = ry[a] + dy[a], bx = rx[b] + dx[b], by = ry[b] + dy[b];
        ctx.moveTo(ax, ay);
        if (segs[s + 2]) {
          // spiral strands sag slightly towards the hub
          const mx = (ax + bx) / 2, my = (ay + by) / 2;
          ctx.quadraticCurveTo(mx + (hx - mx) * 0.05, my + (hy - my) * 0.05, bx, by);
        } else ctx.lineTo(bx, by);
      }
      ctx.stroke();
    }
    if (web.anchors && weave > 0.85) {
      ctx.globalAlpha = 0.38;
      ctx.beginPath();
      for (let q = 0; q < web.anchors.length; q += 3) {
        const j = web.anchors[q] * K + K - 1;
        ctx.moveTo(rx[j] + dx[j], ry[j] + dy[j]);
        ctx.lineTo(web.anchors[q + 1], web.anchors[q + 2]);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // glow near the cursor and on strands that are vibrating
    const G = 250 * S, G2 = G * G;
    const mx0 = mouse.x, my0 = mouse.y;
    ctx.globalCompositeOperation = 'lighter';
    for (let s = 0; s < segs.length; s += 3) {
      if (!segOn(s)) continue;
      const a = segs[s], b = segs[s + 1];
      const ax = rx[a] + dx[a], ay = ry[a] + dy[a], bx = rx[b] + dx[b], by = ry[b] + dy[b];
      const mx = (ax + bx) / 2, my = (ay + by) / 2;
      let g = 0;
      if (glowAmt > 0.01) {
        const d2 = (mx - mx0) * (mx - mx0) + (my - my0) * (my - my0);
        if (d2 < G2) { const t = 1 - Math.sqrt(d2) / G; g = t * t * glowAmt; }
      }
      const e = Math.min(1, (Math.abs(vx[a]) + Math.abs(vy[a]) + Math.abs(vx[b]) + Math.abs(vy[b])) / (420 * S));
      const al = g * 0.9 + e * 0.6;
      if (al < 0.035) continue;
      // cyan close to the cursor, violet further out
      const c1 = Math.min(1, g * 1.4);
      const R = Math.round(lerp(176, 80, c1)), Gc = Math.round(lerp(120, 228, c1)), B = 255;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      if (segs[s + 2]) ctx.quadraticCurveTo(mx + (hx - mx) * 0.05, my + (hy - my) * 0.05, bx, by);
      else ctx.lineTo(bx, by);
      ctx.strokeStyle = `rgba(${R},${Gc},${B},${Math.min(0.95, al).toFixed(3)})`;
      ctx.lineWidth = 0.9 + al * 1.1;
      ctx.stroke();
    }

    // soft light around the cursor
    if (glowAmt > 0.01) {
      const rg = ctx.createRadialGradient(mx0, my0, 0, mx0, my0, 280 * S);
      rg.addColorStop(0, `rgba(110, 130, 255, ${0.11 * glowAmt})`);
      rg.addColorStop(0.5, `rgba(90, 200, 255, ${0.04 * glowAmt})`);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(mx0 - 280 * S, my0 - 280 * S, 560 * S, 560 * S);
    }

    // dew drops
    if (weave > 0.9) for (const d of web.drops) {
      const a = d.i * K + d.k, b = ((d.i + 1) % web.N) * K + d.k;
      const x = lerp(rx[a] + dx[a], rx[b] + dx[b], d.t), y = lerp(ry[a] + dy[a], ry[b] + dy[b], d.t);
      let g = 0;
      if (glowAmt > 0.01) { const dd = Math.hypot(x - mx0, y - my0); if (dd < G) g = (1 - dd / G) * glowAmt; }
      ctx.beginPath();
      ctx.arc(x, y, d.r * (1 + g * 0.6), 0, TAU);
      ctx.fillStyle = `rgba(190, 215, 255, ${(0.16 + g * 0.7).toFixed(3)})`;
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    // the hub: a few tight irregular rings
    ctx.beginPath();
    for (let r = 4; r < 20; r += 4) ctx.moveTo(hx + r * S, hy), ctx.arc(hx, hy, r * S, 0, TAU);
    ctx.strokeStyle = 'rgba(170, 185, 255, 0.18)';
    ctx.lineWidth = 0.7;
    ctx.stroke();

    // drag line from the spider's spinnerets back to the hub
    if (spinneret) {
      const sx = spinneret.x, sy = spinneret.y;
      const len = Math.hypot(sx - hx, sy - hy);
      if (len > 30 * S) {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + hx) / 2, (sy + hy) / 2 + len * 0.08, hx, hy);
        ctx.strokeStyle = 'rgba(200, 210, 255, 0.28)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
  }

  /* =========================================================
     Spider (Three.js)
     ========================================================= */
  let renderer = null, scene, camera, key, rimA, rimB, shadowPlane;
  const sp = {
    x: 0, y: 0, h: 0, speed: 0, runUntil: 0, freezeUntil: 0, turnV: 0, alert: 0, walking: false, tx: 0, ty: 0, pauseUntil: 0,
    headYaw: 0, pitch: 0, roll: 0, z: 16, phase: 0,
  };
  const legs = [];
  let root, tilt, headGrp, abdomen, spinTip;
  const UP = new Vector3(0, 1, 0), ZUP = new Vector3(0, 0, 1);
  const tmpA = new Vector3(), tmpB = new Vector3(), tmpQ = new Quaternion();

  function abdomenTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#100c16';
    g.fillRect(0, 0, 512, 256);
    // dorsal pattern around u = 0.25 (the side that faces the camera)
    const cx = 128;
    for (let i = 0; i < 7; i++) {
      const y = 40 + i * 26, w = 70 - i * 6;
      g.beginPath();
      g.moveTo(cx - w, y); g.lineTo(cx, y + 16); g.lineTo(cx + w, y);
      g.lineWidth = 5;
      g.strokeStyle = i % 2 ? 'rgba(110, 86, 180, 0.5)' : 'rgba(60, 170, 210, 0.28)';
      g.stroke();
    }
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(cx - 36, 52 + i * 30, 4, 0, TAU); g.arc(cx + 36, 52 + i * 30, 4, 0, TAU);
      g.fillStyle = 'rgba(160, 140, 240, 0.3)';
      g.fill();
    }
    // fine noise for a velvety look
    const img = g.getImageData(0, 0, 512, 256);
    for (let p = 0; p < img.data.length; p += 4) {
      const n = (Math.random() - 0.5) * 14;
      img.data[p] += n; img.data[p + 1] += n; img.data[p + 2] += n;
    }
    g.putImageData(img, 0, 0);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
  }

  function buildStage() {
    renderer = new WebGLRenderer({ canvas: spCv, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(dprGL);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = VSMShadowMap;
    renderer.setClearColor(0x000000, 0);

    scene = new Scene();
    const pm = new PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.28;
    pm.dispose();

    camera = new PerspectiveCamera(30, 1, 10, 6000);

    scene.add(new HemisphereLight(0x8c96ff, 0x0c0616, 0.2));
    key = new DirectionalLight(0xf4f2ff, 1.7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 9;
    key.shadow.blurSamples = 16;
    key.shadow.bias = -0.0004;
    const sc = key.shadow.camera;
    sc.left = -280; sc.right = 280; sc.top = 280; sc.bottom = -280; sc.near = 10; sc.far = 2000;
    scene.add(key, key.target);
    rimA = new PointLight(0x9b6bff, 1.5, 0, 0); // violet rim
    rimB = new PointLight(0x2fd8ff, 1.1, 0, 0); // cyan rim
    scene.add(rimA, rimB);

    shadowPlane = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ color: 0x04020a, opacity: 0.7 }));
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    root = new Group();
    tilt = new Group();
    root.add(tilt);
    scene.add(root);

  }

  // fallback: a spider built from spheres and tubes, used if the model cannot load
  function buildProcedural() {
    const chitin = new MeshPhysicalMaterial({ color: 0x0e0a14, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25, sheen: 0.3, sheenColor: 0x5b42c8, sheenRoughness: 0.6 });
    const abdMat = new MeshPhysicalMaterial({ map: abdomenTexture(), roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.35, sheen: 0.35, sheenColor: 0x5b42c8, sheenRoughness: 0.6 });
    // legs: matte, almost black, with a faint satin sheen like fine hairs
    const legA = new MeshPhysicalMaterial({ color: 0x060408, roughness: 0.72, sheen: 0.18, sheenColor: 0x6a52d8, sheenRoughness: 0.7, envMapIntensity: 0.35 });
    const legB = new MeshPhysicalMaterial({ color: 0x0d0912, roughness: 0.68, sheen: 0.2, sheenColor: 0x3fb8e0, sheenRoughness: 0.7, envMapIntensity: 0.35 });
    const eyeMat = new MeshPhysicalMaterial({ color: 0x030306, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 });
    const sph = new SphereGeometry(1, 40, 28);
    const sphLo = new SphereGeometry(1, 16, 12);


    // cephalothorax
    const ceph = new Mesh(sph, chitin);
    ceph.scale.set(11, 14, 7);
    ceph.position.set(0, 6, 0);
    ceph.castShadow = true;
    tilt.add(ceph);

    // head: eyes and fangs turn a little towards the mouse
    headGrp = new Group();
    headGrp.position.set(0, 10, 0);
    tilt.add(headGrp);
    const eyes = [[3, 7.6, 4.6, 2.1], [-3, 7.6, 4.6, 2.1], [6.2, 6, 4, 1.3], [-6.2, 6, 4, 1.3], [2.4, 4.2, 6, 1.15], [-2.4, 4.2, 6, 1.15], [6.4, 3, 5.2, 1.15], [-6.4, 3, 5.2, 1.15]];
    for (const [x, y, z, r] of eyes) {
      const e = new Mesh(sphLo, eyeMat);
      e.scale.setScalar(r);
      e.position.set(x, y, z);
      headGrp.add(e);
    }
    for (const sx of [-1, 1]) {
      const f = new Mesh(sph, chitin);
      f.scale.set(2.4, 3.4, 2.6);
      f.position.set(sx * 2.7, 10.5, 1.2);
      f.castShadow = true;
      headGrp.add(f);
      // pedipalps
      const p = new Mesh(new CylinderGeometry(1.1, 1.5, 9, 10), legB);
      p.position.set(sx * 5.6, 11.5, 2.2);
      p.rotation.z = sx * -0.55;
      p.rotation.x = 0.35;
      p.castShadow = true;
      headGrp.add(p);
    }

    // waist and abdomen
    const ped = new Mesh(sphLo, chitin);
    ped.scale.set(3, 3.4, 2.6);
    ped.position.set(0, -8.5, 1);
    tilt.add(ped);
    abdomen = new Group();
    abdomen.position.set(0, -10, 1.5);
    tilt.add(abdomen);
    const abd = new Mesh(sph, abdMat);
    abd.scale.set(17, 23, 13);
    abd.position.set(0, -21, 3);
    abd.castShadow = true;
    abdomen.add(abd);
    spinTip = new Mesh(new ConeGeometry(2.2, 5, 10), chitin);
    spinTip.position.set(0, -44, 2);
    spinTip.rotation.x = Math.PI;
    abdomen.add(spinTip);

    // legs
    const hipAng = [28, 62, 100, 136], footAng = [34, 74, 114, 154], reach = [96, 86, 82, 100], lenK = [1.16, 1.0, 0.9, 1.08];
    const cyl = (r0, r1) => { const g = new CylinderGeometry(r1, r0, 1, 12, 1); g.translate(0, 0.5, 0); return g; };
    for (let p = 0; p < 4; p++) {
      for (const side of [-1, 1]) {
        const ha = hipAng[p] * Math.PI / 180, fa = footAng[p] * Math.PI / 180;
        const leg = {
          p, side,
          hip: new Vector3(side * Math.sin(ha) * 9.5, Math.cos(ha) * 11 + 6, 2.5),
          rest: { x: side * Math.sin(fa) * reach[p], y: Math.cos(fa) * reach[p] + 6 },
          L1: 46 * lenK[p], L2: 50 * lenK[p], L3: 22 * lenK[p],
          foot: new Vector3(), from: new Vector3(), to: new Vector3(), t: 1, stepping: false,
          meshes: [new Mesh(cyl(3.7, 2.6), legA), new Mesh(cyl(2.6, 1.7), legB), new Mesh(cyl(1.6, 0.6), legA)],
          joints: [new Mesh(sphLo, legB), new Mesh(sphLo, legA)],
        };
        leg.solve = () => solveLeg(leg);
        leg.joints[0].scale.setScalar(2.8);
        leg.joints[1].scale.setScalar(1.6);
        for (const m of [...leg.meshes, ...leg.joints]) { m.castShadow = true; scene.add(m); }
        legs.push(leg);
      }
    }
    // neighbours: never lift two touching legs at once (a natural alternating gait)
    for (const l of legs) {
      l.nb = legs.filter((o) => o !== l && ((o.side === l.side && Math.abs(o.p - l.p) === 1) || (o.side !== l.side && o.p === l.p)));
    }
  }


  /* ---------- the Black Widow model (CC0, by wokjow on Blend Swap) ---------- */
  // Foot stance and sizes come from the Blender file (z up, front is -Y, units = Blender units).
  const MODEL = {
    k: 38, // px per Blender unit at S = 1
    legs: {
      Armature001: { side: -1, p: 0, foot: [0.9945, -3.1621] },
      Armature002: { side: -1, p: 1, foot: [1.8381, -1.2764] },
      Armature003: { side: -1, p: 2, foot: [1.7223, 0.381] },
      Armature004: { side: -1, p: 3, foot: [0.9945, 3.3379] },
      Armature005: { side: 1, p: 0, foot: [-1.0055, -3.1621] },
      Armature006: { side: 1, p: 1, foot: [-1.8519, -1.2765] },
      Armature007: { side: 1, p: 2, foot: [-1.7219, 0.381] },
      Armature008: { side: 1, p: 3, foot: [-1.0055, 3.3379] },
    },
    chain: ['Bone004', 'Bone002', 'Bone006', 'Bone001', 'Bone005'], // femur, patella, tibia, metatarsus, tarsus
  };
  // the loader makes duplicate names unique (Bone004_1, Bone004_2...), so drop that suffix
  const norm = (n) => (n || '').replace(/_\d+$/, '').replace(/[^a-z0-9]/gi, '');
  let wrap = null;

  function buildModel(gltf) {
    const model = gltf.scene;
    wrap = new Group();
    wrap.rotation.z = Math.PI; // Blender front (-Y) becomes our forward (+Y)
    wrap.scale.setScalar(MODEL.k);
    wrap.add(model);
    tilt.add(wrap);

    const black = new MeshPhysicalMaterial({ color: 0x040305, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12, sheen: 0.35, sheenColor: 0x6e58ff, sheenRoughness: 0.5 });
    const hairy = new MeshPhysicalMaterial({ color: 0x050407, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.4, sheen: 0.8, sheenColor: 0x7a66ff, sheenRoughness: 0.6 });
    const eye = new MeshPhysicalMaterial({ color: 0x010102, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02 });
    const fang = new MeshPhysicalMaterial({ color: 0x2a0808, roughness: 0.3, clearcoat: 0.8 });
    let abdMesh = null;
    model.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.frustumCulled = false;
      const swap = (m) => {
        const n = (m && m.name) || '';
        if (n === 'chitin abdomen' || n === 'chitin_abdomen') {
          abdMesh = o;
          return new MeshPhysicalMaterial({ map: m.map, color: 0xffffff, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, sheen: 0.2, sheenColor: 0x6e58ff });
        }
        if (n === 'eyes') return eye;
        if (n.indexOf('fang') === 0) return fang;
        if (n.indexOf('peach') === 0 || n.indexOf('black leg') === 0) return hairy;
        return black;
      };
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
    });

    // the abdomen sways from its front end
    if (abdMesh) {
      abdomen = new Group();
      abdomen.position.set(0, 0.35, 0.5);
      model.add(abdomen);
      abdomen.attach(abdMesh);
    }
    spinTip = new Group();
    spinTip.position.set(0, 2.75, 0.45);
    (abdomen || model).attach(spinTip);

    // find the 8 leg chains
    const arms = {};
    model.traverse((o) => { const n = norm(o.name); if (MODEL.legs[n] && !arms[n]) arms[n] = o; });
    wrap.updateMatrixWorld(true);
    const v = new Vector3(), w = new Vector3();
    for (const name of Object.keys(MODEL.legs)) {
      const arm = arms[name];
      if (!arm) throw new Error('leg ' + name + ' missing');
      const info = MODEL.legs[name];
      const bones = MODEL.chain.map((bn) => { let f = null; arm.traverse((o) => { if (!f && o.isBone && norm(o.name) === bn) f = o; }); return f; });
      if (bones.some((b) => !b)) throw new Error('bones missing in ' + name);
      // bone lengths in model units, measured head to head in the rest pose
      const head = (b) => wrap.worldToLocal(b.getWorldPosition(new Vector3()));
      const h = bones.map(head);
      const lenFem = h[0].distanceTo(h[1]) + h[1].distanceTo(h[2]);
      const lenTib = h[2].distanceTo(h[3]);
      const lenMet = h[3].distanceTo(h[4]);
      const lenTar = lenMet * 0.529;
      const leg = {
        p: info.p, side: info.side, bones, rest: { x: -info.foot[0] * MODEL.k, y: -info.foot[1] * MODEL.k },
        restQ: bones.map((b) => b.quaternion.clone()),
        restDir: bones.map((b, i) => {
          // the bone axis in its parent's space (glTF bones from Blender point along +Y)
          v.set(0, 1, 0).applyQuaternion(b.quaternion);
          return v.clone();
        }),
        lenFem, lenTib, lenMet, lenTar,
        foot: new Vector3(), from: new Vector3(), to: new Vector3(), t: 1, stepping: false,
      };
      leg.solve = () => solveModelLeg(leg);
      legs.push(leg);
      // sanity: the +Y axis should run towards the next joint
      w.subVectors(h[1], h[0]).normalize();
      leg.axisOk = true;
    }
    for (const l of legs) {
      l.nb = legs.filter((o) => o !== l && ((o.side === l.side && Math.abs(o.p - l.p) === 1) || (o.side !== l.side && o.p === l.p)));
    }
  }

  const qa = new Quaternion(), tl = new Vector3(), dd = new Vector3(), mid = new Vector3();
  function aimBone(bone, restQ, restDir, target) {
    const parent = bone.parent;
    tl.copy(target);
    parent.worldToLocal(tl);
    dd.subVectors(tl, bone.position).normalize();
    qa.setFromUnitVectors(restDir, dd);
    bone.quaternion.copy(qa).multiply(restQ);
    bone.updateMatrixWorld(true);
  }

  function solveModelLeg(l) {
    const sc = MODEL.k * S;
    const [fem, pat, tib, met, tar] = l.bones;
    for (let i = 0; i < 5; i++) l.bones[i].quaternion.copy(l.restQ[i]);
    fem.parent.updateMatrixWorld(true);
    fem.getWorldPosition(hipW);
    footW.set(wx(l.foot.x), wy(l.foot.y), l.foot.z);
    dir.set(footW.x - hipW.x, footW.y - hipW.y, 0);
    const hd = dir.length() || 1;
    dir.multiplyScalar(1 / hd);
    // metatarsus + tarsus come down steeply onto the web
    const Lm = (l.lenMet + l.lenTar) * sc, beta = 1.05;
    ankle.set(footW.x - dir.x * Lm * Math.cos(beta), footW.y - dir.y * Lm * Math.cos(beta), footW.z + Lm * Math.sin(beta));
    // 2-bone IK hip -> ankle; the knee rises high above the body
    const L1 = l.lenFem * sc, L2 = l.lenTib * sc;
    tmpB.subVectors(ankle, hipW);
    let d = tmpB.length();
    d = clamp(d, Math.abs(L1 - L2) + 0.01, (L1 + L2) * 0.999);
    tmpB.normalize();
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const fwdX = Math.cos(sp.h), fwdY = -Math.sin(sp.h);
    const outX = fwdY * l.side, outY = -fwdX * l.side;
    const kf = [0.35, 0.5, -0.5, -0.35][l.p];
    let px = -dir.y, py = dir.x;
    if (px * (fwdX * kf + outX * 0.6) + py * (fwdY * kf + outY * 0.6) < 0) { px = -px; py = -py; }
    pole.set(px * 0.35, py * 0.35, 1);
    pole.addScaledVector(tmpB, -pole.dot(tmpB)).normalize();
    knee.copy(hipW).addScaledVector(tmpB, a).addScaledVector(pole, h);
    ankle.copy(hipW).addScaledVector(tmpB, d);
    aimBone(fem, l.restQ[0], l.restDir[0], knee);
    aimBone(pat, l.restQ[1], l.restDir[1], knee);
    aimBone(tib, l.restQ[2], l.restDir[2], ankle);
    // a slight curve through the metatarsus, then the tarsus onto the foot
    mid.lerpVectors(ankle, footW, l.lenMet / (l.lenMet + l.lenTar));
    mid.z += Lm * 0.05;
    aimBone(met, l.restQ[3], l.restDir[3], mid);
    aimBone(tar, l.restQ[4], l.restDir[4], footW);
  }

  // screen (px, y down) <-> world (px, origin at centre, y up)
  const wx = (x) => x - W / 2;
  const wy = (y) => H / 2 - y;

  function restFoot(l, x, y, h, out) {
    const c = Math.cos(h), s = Math.sin(h);
    // local: +y is forward, +x is the spider's right (screen space has y down)
    const fx = l.rest.y * S, rx = l.rest.x * S;
    out.x = x + c * fx - s * rx;
    out.y = y + s * fx + c * rx;
    return out;
  }

  function placeSegment(mesh, a, b) {
    tmpA.subVectors(b, a);
    const len = tmpA.length() || 0.001;
    mesh.position.copy(a);
    tmpQ.setFromUnitVectors(UP, tmpA.multiplyScalar(1 / len));
    mesh.quaternion.copy(tmpQ);
    mesh.scale.set(S, len, S);
  }

  const knee = new Vector3(), ankle = new Vector3(), hipW = new Vector3(), footW = new Vector3(), pole = new Vector3(), dir = new Vector3();
  function solveLeg(l) {
    hipW.copy(l.hip).multiplyScalar(1);
    tilt.localToWorld(hipW);
    footW.set(wx(l.foot.x), wy(l.foot.y), l.foot.z);
    // ankle sits a little above the foot, towards the body
    dir.set(footW.x - hipW.x, footW.y - hipW.y, 0);
    const hd = dir.length() || 1;
    dir.multiplyScalar(1 / hd);
    ankle.set(footW.x - dir.x * l.L3 * S * 0.25, footW.y - dir.y * l.L3 * S * 0.25, footW.z + l.L3 * S * 0.95);
    // 2-bone IK hip -> ankle, knee bends up and outwards
    const L1 = l.L1 * S, L2 = l.L2 * S;
    tmpB.subVectors(ankle, hipW);
    let d = tmpB.length();
    d = clamp(d, Math.abs(L1 - L2) + 0.01, (L1 + L2) * 0.999);
    tmpB.normalize();
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const fwdX = Math.cos(sp.h), fwdY = -Math.sin(sp.h); // world, y up
    const outX = fwdY * l.side, outY = -fwdX * l.side;
    const kf = [0.55, 0.8, -0.8, -0.55][l.p];
    let px = -dir.y, py = dir.x;
    if (px * (fwdX * kf + outX * 0.5) + py * (fwdY * kf + outY * 0.5) < 0) { px = -px; py = -py; }
    pole.set(px * 0.7, py * 0.7, 0.75);
    pole.addScaledVector(tmpB, -pole.dot(tmpB)).normalize();
    knee.copy(hipW).addScaledVector(tmpB, a).addScaledVector(pole, h);
    ankle.copy(hipW).addScaledVector(tmpB, d);
    placeSegment(l.meshes[0], hipW, knee);
    placeSegment(l.meshes[1], knee, ankle);
    placeSegment(l.meshes[2], ankle, footW);
    l.joints[0].position.copy(knee); l.joints[0].scale.setScalar(2.8 * S);
    l.joints[1].position.copy(ankle); l.joints[1].scale.setScalar(1.6 * S);
  }

  function pickWanderTarget() {
    const marginX = W * 0.08;
    for (let tries = 0; tries < 12; tries++) {
      let x, y;
      if (cfg.region) {
        x = rand(cfg.region[0] * W, cfg.region[1] * W);
        y = rand(cfg.region[2] * H, cfg.region[3] * H);
        if (Math.hypot(x - sp.x, y - sp.y) < 50 * S) continue;
        sp.tx = x; sp.ty = y; sp.walking = true;
        return;
      }
      x = rand(marginX, W - marginX);
      y = small ? rand(H * 0.03, H * 0.3) : rand(H * 0.14, H * 0.88);
      // keep away from the portrait in the middle on wide screens
      if (!small && Math.abs(x - W / 2) < W * 0.17) continue;
      if (Math.hypot(x - sp.x, y - sp.y) < 140 * S) continue;
      sp.tx = x; sp.ty = y; sp.walking = true;
      return;
    }
  }

  const desired = { x: 0, y: 0 };
  function updateSpider(dt, now) {
    const t = now / 1000;
    const active = mouse.inside && now < mouse.until;
    const tmx = mouse.x - sp.x, tmy = mouse.y - sp.y;
    const dm = Math.hypot(tmx, tmy);
    const alertR = 200 * S, retreatR = 95 * S;
    const wantAlert = active && dm < alertR ? 1 : 0;
    sp.alert += (wantAlert - sp.alert) * Math.min(1, dt * 5);

    let targetH = sp.h, targetSpeed = 0, turnRate = 3.2;
    if (opts.drive) {
      // an outside controller moves the spider (e.g. along a path as the page scrolls)
      const d = opts.drive(dt, now);
      if (d.shiftX || d.shiftY) {
        // the page moved under the spider: planted feet move with it
        for (const l of legs) {
          l.foot.x += d.shiftX || 0; l.foot.y += d.shiftY || 0;
          l.from.x += d.shiftX || 0; l.from.y += d.shiftY || 0;
          l.to.x += d.shiftX || 0; l.to.y += d.shiftY || 0;
        }
      }
      sp.alert += (0 - sp.alert) * Math.min(1, dt * 5);
      const dhD = clamp(angDiff(sp.h, d.h), -6 * dt, 6 * dt);
      sp.h += dhD;
      sp.turnV = lerp(sp.turnV, dhD / Math.max(dt, 1e-3), Math.min(1, dt * 6));
      sp.speed = d.speed;
      sp.x = d.x; sp.y = d.y;
    } else {
    if (wantAlert) {
      sp.walking = false;
      targetH = Math.atan2(tmy, tmx);
      turnRate = 4.5;
      if (dm < retreatR) targetSpeed = -55 * S; // back off
      sp.pauseUntil = now + 1500;
    } else if (sp.walking) {
      const ddx = sp.tx - sp.x, ddy = sp.ty - sp.y, dd = Math.hypot(ddx, ddy);
      targetH = Math.atan2(ddy, ddx);
      // real spiders move in quick dashes with short freezes in between
      if (now > sp.runUntil) { sp.freezeUntil = now + rand(140, 420); sp.runUntil = sp.freezeUntil + rand(450, 1100); }
      targetSpeed = now < sp.freezeUntil ? 0 : Math.abs(angDiff(sp.h, targetH)) > 0.6 ? 14 * S : 165 * S;
      if (dd < 60 * S) targetSpeed *= dd / (60 * S);
      if (dd < 8 * S) { sp.walking = false; sp.pauseUntil = now + rand(1800, 4800); }
    } else {
      // standing: re-face the mouse only when it is well off to the side
      if (active) {
        const want = Math.atan2(tmy, tmx);
        if (Math.abs(angDiff(sp.h, want)) > 0.9) targetH = want;
      }
      if (now > sp.pauseUntil && !reduce) pickWanderTarget();
    }
    const dh = clamp(angDiff(sp.h, targetH), -turnRate * dt, turnRate * dt);
    sp.h += dh;
    sp.turnV = lerp(sp.turnV, dh / Math.max(dt, 1e-3), Math.min(1, dt * 6));
    sp.speed += (targetSpeed - sp.speed) * Math.min(1, dt * 9);
    sp.x += Math.cos(sp.h) * sp.speed * dt;
    sp.y += Math.sin(sp.h) * sp.speed * dt;
    sp.x = clamp(sp.x, 40 * S, W - 40 * S);
    sp.y = clamp(sp.y, 40 * S, H - 40 * S);
    }

    // body height, bob while walking, breathing at rest, crouch when alert
    const moving = Math.abs(sp.speed) > 6 * S;
    sp.phase += Math.abs(sp.speed) * dt * 0.11 / S;
    sp.z = ((moving ? Math.sin(sp.phase * 2) * 0.7 : 0) + Math.sin(t * 1.7) * 0.4 - sp.alert * 2) * S + (wrap ? 0 : 17 * S);

    // look and lean towards the mouse
    const rel = active ? angDiff(sp.h, Math.atan2(tmy, tmx)) : Math.sin(t * 0.45) * 0.25;
    sp.headYaw = lerp(sp.headYaw, clamp(rel, -0.5, 0.5), Math.min(1, dt * 6));
    const lean = active ? clamp(1 - dm / (700 * S), 0, 1) : 0;
    const pitchT = sp.alert * 0.2 + lean * 0.06 * Math.cos(rel);
    const rollT = clamp(-sp.turnV * 0.06, -0.12, 0.12) + lean * 0.08 * Math.sin(rel);
    sp.pitch = lerp(sp.pitch, pitchT, Math.min(1, dt * 5));
    sp.roll = lerp(sp.roll, rollT, Math.min(1, dt * 5));

    root.position.set(wx(sp.x), wy(sp.y), sp.z);
    // screen heading (y down) to world rotation; local +y is forward
    root.rotation.set(0, 0, -sp.h - Math.PI / 2);
    root.scale.setScalar(S);
    tilt.rotation.set(sp.pitch, sp.roll, 0);
    if (headGrp) headGrp.rotation.set(0, 0, -sp.headYaw * 0.8);
    if (abdomen) abdomen.rotation.set(-0.06 - sp.alert * 0.14 + Math.sin(t * 1.7) * 0.02, 0, Math.sin(t * 0.9) * 0.05 + clamp(sp.turnV * 0.1, -0.2, 0.2));
    root.updateMatrixWorld(true);

    // legs
    const stepDist = (moving ? 22 : 10) * S;
    const stepDur = moving ? 0.095 : 0.18;
    for (const l of legs) {
      const raised = l.p === 0 && sp.alert > 0.35;
      restFoot(l, sp.x + Math.cos(sp.h) * sp.speed * 0.12, sp.y + Math.sin(sp.h) * sp.speed * 0.12, sp.h, desired);
      if (raised) {
        // front legs come up off the web and wave a little
        const c = Math.cos(sp.h), s = Math.sin(sp.h);
        const fx = 78 * S, rx = l.side * (34 + Math.sin(t * 7 + l.side) * 5) * S;
        const tx = sp.x + c * fx - s * rx, ty = sp.y + s * fx + c * rx;
        l.foot.x = lerp(l.foot.x, tx, Math.min(1, dt * 10));
        l.foot.y = lerp(l.foot.y, ty, Math.min(1, dt * 10));
        l.foot.z = lerp(l.foot.z, (30 + Math.sin(t * 7 + l.side * 2) * 4) * S, Math.min(1, dt * 10));
        l.stepping = false; l.t = 1; l.lifted = true;
        continue;
      }
      if (l.lifted) { l.lifted = false; l.from.copy(l.foot); l.to.set(desired.x, desired.y, 0); l.t = 0; l.stepping = true; }
      if (l.stepping) {
        l.t = Math.min(1, l.t + dt / stepDur);
        const e = ease(l.t);
        l.foot.x = lerp(l.from.x, l.to.x, e);
        l.foot.y = lerp(l.from.y, l.to.y, e);
        l.foot.z = lerp(l.from.z, 0, e) + Math.sin(Math.PI * l.t) * (wrap ? 8 : 13) * S;
        if (l.t >= 1) {
          l.stepping = false; l.foot.z = 0;
          // each footfall tugs the silk a little
          if (!reduce) impulse(l.foot.x, l.foot.y, rand(-1, 1) * 60, rand(-1, 1) * 60, 70 * S, 0.5);
          if (opts.onStep) opts.onStep(l.foot.x, l.foot.y);
        }
      } else {
        const off = Math.hypot(desired.x - l.foot.x, desired.y - l.foot.y);
        if (off > stepDist && !l.nb.some((o) => o.stepping)) {
          l.from.copy(l.foot);
          l.to.set(desired.x, desired.y, 0);
          l.t = 0; l.stepping = true;
        }
      }
    }
    for (const l of legs) l.solve();

    // lights follow the spider
    key.position.set(root.position.x - 260, root.position.y + 320, 430);
    key.target.position.copy(root.position);
    key.target.updateMatrixWorld();
    rimA.position.set(root.position.x + 200 * S, root.position.y - 120 * S, 90 * S);
    rimB.position.set(root.position.x - 200 * S, root.position.y + 150 * S, 70 * S);
  }

  function spinneretScreen() {
    if (!spinTip) return null;
    spinTip.getWorldPosition(tmpA);
    return { x: tmpA.x + W / 2, y: H / 2 - tmpA.y };
  }

  /* =========================================================
     Size, loop, pointer
     ========================================================= */
  function resize() {
    // layout size (not the bounding box, which grows when the element is rotated)
    W = Math.max(1, stage.offsetWidth);
    H = Math.max(1, stage.offsetHeight);
    S = cfg.size || clamp(Math.min(W / 1440, 1.25), small ? 0.62 : 0.72, 1.25);
    webCv.width = Math.round(W * dprWeb);
    webCv.height = Math.round(H * dprWeb);
    buildWeb();
    if (renderer) {
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.position.set(0, 0, (H / 2) / Math.tan((camera.fov / 2) * Math.PI / 180));
      camera.near = 10; camera.far = camera.position.z * 3;
      camera.updateProjectionMatrix();
      shadowPlane.scale.set(W * 1.5, H * 1.5, 1);
    }
  }

  let running = false, raf = 0, last = 0, acc = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const active = mouse.inside && now < mouse.until;
    glowAmt += ((active ? 1 : 0) - glowAmt) * Math.min(1, dt * 4);
    if (weaveStart) { weave = Math.min(1, (now - weaveStart) / 950); if (weave >= 1) weaveStart = 0; }
    if (!reduce) {
      acc += dt;
      while (acc > 1 / 120) { simWeb(1 / 120); acc -= 1 / 120; }
    }
    if (renderer && ready) {
      updateSpider(dt, now);
      renderer.render(scene, camera);
    }
    drawWeb(renderer && ready ? spinneretScreen() : null);
  }
  function start() {
    // with reduced motion the scene is drawn once and stays still
    if (reduce) { frame(performance.now()); cancelAnimationFrame(raf); return; }
    if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); }
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function onMove(e) {
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const now = performance.now();
    mouse.inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
    if (!mouse.inside) return;
    const dtm = Math.max(8, now - (mouse.t || now - 16)) / 1000;
    if (mouse.px > -9000) {
      mouse.vx = clamp((x - mouse.px) / dtm, -3000, 3000);
      mouse.vy = clamp((y - mouse.py) / dtm, -3000, 3000);
      // the strands under the cursor get dragged along and then ring
      if (!reduce) impulse(x, y, mouse.vx, mouse.vy, 120 * S, 0.06);
    }
    mouse.px = x; mouse.py = y; mouse.x = x; mouse.y = y; mouse.t = now;
    mouse.until = now + 2600;
  }
  function onLeave() { mouse.inside = false; mouse.px = mouse.py = -9999; }

  /* ---------- init ---------- */
  let ready = false;
  try { if (opts.noGL) throw new Error('noGL'); buildStage(); } catch (e) { renderer = null; spCv.remove(); }
  resize();
  sp.x = web.hx - 40 * S; sp.y = web.hy + 30 * S; sp.h = -Math.PI / 2 - 0.4;
  function placeFeet() {
    for (const l of legs) { restFoot(l, sp.x, sp.y, sp.h, desired); l.foot.set(desired.x, desired.y, 0); }
    sp.pauseUntil = performance.now() + 2500;
    ready = true;
  }
  function settleFeet() { for (const l of legs) { restFoot(l, sp.x, sp.y, sp.h, desired); l.foot.set(desired.x, desired.y, 0); } }
  if (renderer) {
    const fallback = () => { legs.length = 0; try { buildProcedural(); placeFeet(); } catch (e) { /* web only */ } };
    if (opts.model) {
      new GLTFLoader().load(opts.model, (g) => {
        try { buildModel(g); placeFeet(); } catch (e) { console.warn('[spider] model', e); if (wrap) tilt.remove(wrap); wrap = null; fallback(); }
      }, undefined, (e) => { console.warn('[spider] load', e); fallback(); });
    } else fallback();
  }

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  window.addEventListener('blur', onLeave);
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  // manual: the caller decides when the loop runs (run / halt below)
  const io = opts.manual ? null : new IntersectionObserver((en) => { en[0].isIntersecting && !document.hidden ? start() : stop(); }, { threshold: 0 });
  if (io) {
    io.observe(stage);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (stage.getBoundingClientRect().bottom > 0) start(); });
  }

  stage.classList.add('has-spider');
  return {
    // test hook: park the spider somewhere and stop it wandering
    _park(x, y, h) { sp.x = x; sp.y = y; sp.h = h; sp.speed = 0; sp.walking = false; sp.pauseUntil = Infinity; placeFeet(); },
    show() { stage.classList.add('sw-in'); },
    hide() { stage.classList.remove('sw-in'); },
    resize() { resize(); },
    // spin the web again and bring the spider in from the hub (used by the card hover)
    enter() {
      weave = 0; weaveStart = performance.now();
      mouse.inside = false; mouse.px = mouse.py = -9999;
      sp.x = clamp(web.hx - 12 * S, 40 * S, W - 40 * S); sp.y = 40 * S; sp.h = Math.PI * 0.75;
      sp.speed = 0; sp.walking = false; sp.alert = 0; sp.pauseUntil = performance.now() + 350;
      if (ready) settleFeet();
    },
    run() { start(); },
    halt() { stop(); },
    isReady() { return ready; },
    // plant all feet around the spider where it stands now (after a jump)
    settle(x, y, h) { sp.x = x; sp.y = y; sp.h = h; sp.speed = 0; if (ready) settleFeet(); },
    destroy() { stop(); if (io) io.disconnect(); window.removeEventListener('pointermove', onMove); webCv.remove(); spCv.remove(); if (renderer) renderer.dispose(); },
  };
}
