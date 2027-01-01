// A glass one-litre measuring jug. The liquid rises to the exact volume, the
// millilitre scale is on the left and the fluid-ounce scale on the right.
// Over a litre, more jugs line up beside it.
import {
  CylinderGeometry, Group, Mesh, LatheGeometry, TubeGeometry, CatmullRomCurve3, CircleGeometry, SphereGeometry, TorusGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, Vector2, Vector3, DoubleSide,
  SRGBColorSpace,
} from 'three';
import { createStage } from '../core/stage.js';

const R0 = 0.78; // inside radius at the bottom
const R1 = 0.93; // inside radius at the top
const HIN = 2.25; // inside height
const T = 0.045; // glass thickness
const BASE = 0.09;
const r = (y) => R0 + (R1 - R0) * (y / HIN);
// Inside volume below height h, in scene units cubed (a truncated cone)
const vol = (h) => {
  const k = (R1 - R0) / HIN;
  return Math.PI * (R0 * R0 * h + R0 * k * h * h + (k * k * h * h * h) / 3);
};
const H1000 = 2.02; // the 1000 ml line
const ML_PER_UNIT = 1000 / vol(H1000);
// Height of the liquid for a volume in ml (bisection on the cone)
function heightFor(ml) {
  const target = ml / ML_PER_UNIT;
  let lo = 0;
  let hi = HIN;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (vol(mid) < target) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

const glass = new MeshPhysicalMaterial({
  color: 0xffffff, roughness: 0.03, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04,
  transparent: true, opacity: 0.13, envMapIntensity: 1.6, side: DoubleSide, depthWrite: false,
});
const rimMat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.45, envMapIntensity: 1.6 });
const liquid = new MeshPhysicalMaterial({
  color: 0x1c74ff, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.9,
  emissive: 0x0b47d0, emissiveIntensity: 0.55, envMapIntensity: 1.2, clearcoat: 0.6,
});
const surfaceMat = new MeshPhysicalMaterial({ color: 0x4d9bff, roughness: 0.05, transparent: true, opacity: 0.92, emissive: 0x1d5fe0, emissiveIntensity: 0.45, clearcoat: 1 });
const bubbleMat = new MeshStandardMaterial({ color: 0xd9ecff, roughness: 0.1, transparent: true, opacity: 0.55 });

// Scale marks drawn on a canvas and wrapped round the front of the glass
function scaleTexture(system) {
  const W = 2048;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d');
  const y = (h) => (1 - h / HIN) * H;
  x.strokeStyle = 'rgba(255,255,255,0.92)';
  x.fillStyle = 'rgba(255,255,255,0.95)';
  x.lineCap = 'round';
  // Millilitres, on the left half
  x.font = '600 44px Inter, system-ui, sans-serif';
  x.textAlign = 'right';
  x.textBaseline = 'middle';
  for (let ml = 50; ml <= 1000; ml += 50) {
    const yy = y(heightFor(ml));
    const major = ml % 100 === 0;
    x.lineWidth = major ? 7 : 4;
    x.beginPath();
    x.moveTo(760, yy);
    x.lineTo(major ? 900 : 840, yy);
    x.stroke();
    if (major) x.fillText(String(ml), 735, yy + 2);
  }
  x.font = '700 40px Inter, system-ui, sans-serif';
  x.fillText('ml', 735, y(heightFor(1000)) - 70);
  // Fluid ounces, on the right half
  const mlPerOz = system === 'uk' ? 28.4130625 : 29.5735295625;
  const maxOz = Math.floor(1000 / mlPerOz);
  x.textAlign = 'left';
  x.font = '600 44px Inter, system-ui, sans-serif';
  for (let oz = 1; oz <= maxOz; oz++) {
    const yy = y(heightFor(oz * mlPerOz));
    const major = oz % 4 === 0;
    x.lineWidth = major ? 7 : 4;
    x.strokeStyle = 'rgba(255, 196, 120, 0.95)';
    x.beginPath();
    x.moveTo(major ? 1148 : 1208, yy);
    x.lineTo(1290, yy);
    x.stroke();
    x.fillStyle = 'rgba(255, 206, 140, 1)';
    if (major) x.fillText(String(oz), 1315, yy + 2);
  }
  x.font = '700 40px Inter, system-ui, sans-serif';
  x.fillText(system === 'uk' ? 'UK oz' : 'fl oz', 1315, y(heightFor(1000)) - 70);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function makeJug(scaleMat) {
  const g = new Group();
  // Glass: one closed profile, outside up, over the lip, inside down
  const prof = [
    [0, -BASE], [R0 + T, -BASE], [R0 + T, 0.0], [R1 + T, HIN], [R1 + T + 0.025, HIN + 0.02],
    [R1 - 0.005, HIN + 0.02], [R1, HIN - 0.02], [R0, 0.0], [0, 0.0],
  ].map(([a, b]) => new Vector2(a, b));
  const body = new Mesh(new LatheGeometry(prof, 96), glass);
  body.renderOrder = 3;
  g.add(body);
  const lip = new Mesh(new TorusGeometry(R1 + T + 0.012, 0.022, 10, 96), rimMat);
  lip.rotation.x = Math.PI / 2;
  lip.position.y = HIN + 0.02;
  g.add(lip);
  const foot = new Mesh(new TorusGeometry(R0 + T - 0.01, 0.03, 10, 96), rimMat);
  foot.rotation.x = Math.PI / 2;
  foot.position.y = -BASE + 0.02;
  g.add(foot);
  // Scale marks: a thin band just outside the glass, across the front
  const band = [];
  for (let i = 0; i <= 24; i++) {
    const yy = (i / 24) * HIN;
    band.push(new Vector2(r(yy) + T + 0.004, yy));
  }
  const marks = new Mesh(new LatheGeometry(band, 64, -1.25, 2.5), scaleMat);
  marks.renderOrder = 4;
  g.add(marks);
  // Handle on the right
  const curve = new CatmullRomCurve3([
    new Vector3(R1 + T - 0.02, 1.95, 0), new Vector3(1.45, 1.92, 0), new Vector3(1.66, 1.55, 0),
    new Vector3(1.62, 0.8, 0), new Vector3(1.3, 0.42, 0), new Vector3(R0 + T + 0.05, 0.36, 0),
  ]);
  const handle = new Mesh(new TubeGeometry(curve, 64, 0.085, 14, false), new MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.32, envMapIntensity: 1.8, depthWrite: false,
  }));
  handle.renderOrder = 3;
  g.add(handle);
  // Liquid, rebuilt as the level moves
  const water = new Mesh(new LatheGeometry([new Vector2(0, 0), new Vector2(0.01, 0)], 8), liquid);
  water.renderOrder = 1;
  g.add(water);
  const top = new Mesh(new CircleGeometry(1, 96), surfaceMat);
  top.rotation.x = -Math.PI / 2;
  top.renderOrder = 2;
  g.add(top);
  const bubbles = [];
  for (let i = 0; i < 9; i++) {
    const b = new Mesh(new SphereGeometry(0.03 + Math.random() * 0.03, 10, 8), bubbleMat);
    b.visible = false;
    b.renderOrder = 2;
    g.add(b);
    bubbles.push({ m: b, t: 1, x: 0, z: 0, s: 0 });
  }
  return { g, water, top, bubbles, h: 0, goal: 0, wob: 0 };
}

function setLevel(j, h) {
  j.h = h;
  j.water.geometry.dispose();
  if (h < 0.004) {
    j.water.visible = false;
    j.top.visible = false;
    return;
  }
  j.water.visible = true;
  j.top.visible = true;
  const pts = [new Vector2(0, 0.002), new Vector2(R0 - 0.006, 0.002), new Vector2(r(h) - 0.006, h), new Vector2(0, h)];
  j.water.geometry = new LatheGeometry(pts, 80);
  const s = r(h) - 0.008;
  j.top.scale.set(s, s, 1);
  j.top.position.y = h + 0.001;
}

export default function jugScene(canvas) {
  const stage = createStage(canvas, { distance: 9.2, target: [0.2, 1.0, 0], yaw: -0.42, pitch: 0.2 });
  const { pivot } = stage;
  let system = 'us';
  const scaleMat = new MeshBasicMaterial({ map: scaleTexture(system), transparent: true, depthWrite: false, side: DoubleSide });
  const jugs = [];
  const SPACING = 2.9;
  let count = 1;
  let ml = 0;

  function ensure(n) {
    while (jugs.length < n) {
      const j = makeJug(scaleMat);
      j.g.scale.setScalar(0.001);
      pivot.add(j.g);
      jugs.push(j);
    }
  }
  ensure(1);
  jugs[0].g.scale.setScalar(1);

  function layout() {
    const wide = count * SPACING;
    if (stage.floor) { stage.floor.scale.set(wide + 2.2, 3.4, 1); stage.floor.position.set(0, -BASE - 0.005, 0); }
    // Far enough back that every jug (and its handle) fits across the stage
    const halfW = ((count - 1) * SPACING) / 2 + 2.1;
    const byWidth = halfW / (Math.tan((15 * Math.PI) / 180) * stage.aspect);
    stage.frame({ distance: Math.max(9.2, byWidth * 1.08), target: [count === 1 ? 0.2 : 0.3, 1.0, 0] });
  }
  stage.onResize(layout);

  // A stream of liquid pours in from above while the level rises
  const stream = new Mesh(new CylinderGeometry(0.06, 0.045, 1, 18, 1, true), liquid);
  stream.renderOrder = 2;
  stream.visible = false;
  pivot.add(stream);
  const drops = [];
  for (let i = 0; i < 8; i++) {
    const d = new Mesh(new SphereGeometry(0.035 + (i % 3) * 0.01, 10, 8), surfaceMat);
    d.visible = false;
    pivot.add(d);
    drops.push({ m: d, p: i / 8 });
  }
  let pour = 0;
  const SPOUT = HIN + 1.45;

  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  const anchor = new Vector3();
  const spot = {};
  let label = '';

  stage.onFrame((dt, t) => {
    jugs.forEach((j, i) => {
      const on = i < count;
      const x = (i - (count - 1) / 2) * SPACING;
      j.g.position.x += (x - j.g.position.x) * Math.min(1, dt * 6);
      const s = j.g.scale.x + ((on ? 1 : 0.001) - j.g.scale.x) * Math.min(1, dt * 7);
      j.g.scale.setScalar(s);
      j.g.visible = s > 0.01;
      if (Math.abs(j.goal - j.h) > 0.0008) setLevel(j, j.h + (j.goal - j.h) * Math.min(1, dt * 2.8));
      // The surface wobbles a little after a change
      j.wob *= Math.exp(-dt * 2.6);
      j.top.rotation.x = -Math.PI / 2 + Math.sin(t * 9) * 0.05 * j.wob;
      j.top.rotation.y = Math.cos(t * 7) * 0.05 * j.wob;
      j.bubbles.forEach((b) => {
        if (b.t >= 1) { b.m.visible = false; return; }
        b.t += dt / b.s;
        const yy = 0.05 + (j.h - 0.08) * b.t;
        b.m.visible = j.h > 0.15 && yy < j.h;
        b.m.position.set(b.x + Math.sin(t * 6 + b.x * 9) * 0.02, yy, b.z);
      });
    });
    // Pour into the jug that is filling; the surface splashes while it does
    let filling = null;
    jugs.forEach((j, i) => { if (i < count && j.goal - j.h > 0.012 && (!filling || j.goal - j.h > filling.goal - filling.h)) filling = j; });
    pour += ((filling ? 1 : 0) - pour) * Math.min(1, dt * (filling ? 10 : 5));
    const showPour = pour > 0.03;
    stream.visible = showPour;
    if (showPour) {
      const j = filling || jugs[Math.max(0, count - 1)];
      const sx = j.g.position.x - 0.18;
      const bottom = Math.max(0.02, j.h);
      stream.scale.set(pour, SPOUT - bottom, pour);
      stream.position.set(sx, (SPOUT + bottom) / 2, 0.05);
      if (filling) filling.wob = Math.max(filling.wob, 0.7);
      drops.forEach((d) => {
        d.p = (d.p + dt * 1.6) % 1;
        d.m.visible = true;
        d.m.position.set(sx + Math.sin(d.p * 20) * 0.03, SPOUT - (SPOUT - bottom) * d.p, 0.05 + Math.cos(d.p * 17) * 0.03);
        d.m.scale.setScalar(pour);
      });
    } else drops.forEach((d) => { d.m.visible = false; });

    // The label sits at the liquid line of the last jug
    const last = jugs[count - 1];
    if (tag && last) {
      anchor.set(last.g.position.x - r(last.h) * 0.2, Math.max(last.h, 0.05), r(last.h) + T);
      pivot.localToWorld(anchor);
      stage.toScreen(anchor, spot);
      tag.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    }
  });
  stage.start();

  return {
    set(nextMl, text, sys) {
      if (sys && sys !== system) {
        system = sys;
        scaleMat.map.dispose();
        scaleMat.map = scaleTexture(system);
        scaleMat.needsUpdate = true;
      }
      const v = Math.max(0, Number.isFinite(nextMl) ? nextMl : 0);
      const changed = Math.abs(v - ml) > 1e-6;
      ml = v;
      count = Math.max(1, Math.min(5, Math.ceil(v / 1000 - 1e-9)));
      ensure(count);
      jugs.forEach((j, i) => {
        const inJug = Math.max(0, Math.min(1000, v - i * 1000));
        j.goal = i < count ? heightFor(inJug) : 0;
        if (changed && i < count) {
          j.wob = 1;
          j.bubbles.forEach((b) => {
            const a = Math.random() * Math.PI * 2;
            const rr = Math.random() * (R0 - 0.2);
            b.x = Math.cos(a) * rr;
            b.z = Math.sin(a) * rr;
            b.t = -Math.random() * 0.6;
            b.s = 0.9 + Math.random() * 0.8;
          });
        }
      });
      layout();
      if (tag && text !== label) { tag.innerHTML = text; label = text; }
      if (tag) tag.classList.toggle('is-on', v > 0);
    },
  };
}
