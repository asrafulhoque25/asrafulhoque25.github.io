// An analog bathroom scale. The dial has kilograms on the outer ring and pounds
// on the inner ring, and it swings round (with a little overshoot) to the weight.
import {
  Group, Mesh, CylinderGeometry, SphereGeometry, BoxGeometry, MeshPhysicalMaterial, MeshStandardMaterial,
  Vector3, RepeatWrapping,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const LB = 2.20462262185;
const SWEEP = (320 * Math.PI) / 180; // the dial's full scale covers 320 degrees
const RANGES = [5, 20, 50, 150, 300];
// Weight blocks that drop onto the scale, like gym plates: 70 kg shows 50 + 20
const BLOCKS = [[100, '#20232e', '#ffffff'], [50, '#e63329', '#ffffff'], [20, '#2f5bff', '#ffffff'], [10, '#18a957', '#ffffff'],
  [5, '#f1f2f5', '#1a1c24'], [2, '#ffb01f', '#1a1c24'], [1, '#a35bff', '#ffffff'], [0.5, '#ff7a3d', '#ffffff']];
// Kitchen mode: grams, for small weights
const SMALL = [[1, '#2f5bff', '#ffffff'], [0.5, '#e63329', '#ffffff'], [0.2, '#18a957', '#ffffff'], [0.1, '#ffb01f', '#1a1c24'],
  [0.05, '#a35bff', '#ffffff'], [0.02, '#ff7a3d', '#ffffff'], [0.01, '#f1f2f5', '#1a1c24']];
function splitWeight(kg, mode) {
  const out = [];
  const small = mode === 'g' && kg < 5;
  const q = small ? 1000 : 100;
  let left = Math.round(kg * q) / q;
  for (const [m, bg, fg] of small ? SMALL : BLOCKS) {
    while (left >= m - 1e-9 && out.length < 7) { out.push({ m, bg, fg }); left = Math.round((left - m) * q) / q; }
  }
  if (left > (small ? 0.0004 : 0.004) && out.length < 8) out.push({ m: left, bg: '#9aa0b4', fg: '#1a1c24' });
  return out;
}

function niceStep(range, ticks) {
  const raw = range / ticks;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) || 10 * p;
}

// Draw the dial face for a range in kg: kg outside, lb inside, zero at the top
function drawDial(x, W, H, range, mode = 'kg') {
  const g1 = mode === 'g'; // grams outside, ounces inside
  // A cylinder's top face maps the canvas turned and mirrored; this undoes it,
  // so zero sits under the pointer (the far side) and the numbers read upright
  x.setTransform(0, -1, 1, 0, 0, H);
  const cx = W / 2;
  const cy = H / 2;
  const R = W / 2;
  const g = x.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
  g.addColorStop(0, '#fbfbfd');
  g.addColorStop(1, '#e7e9ef');
  x.fillStyle = g;
  x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
  const ang = (v, max) => -Math.PI / 2 + (v / max) * SWEEP;
  const ring = (max, r0, r1, rLab, step, labEvery, color, size) => {
    x.strokeStyle = color;
    x.fillStyle = color;
    x.font = `700 ${size}px Inter, system-ui, sans-serif`;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    const n = Math.round(max / step);
    for (let i = 0; i <= n; i++) {
      const v = i * step;
      const a = ang(v, max);
      const major = Math.abs(v / labEvery - Math.round(v / labEvery)) < 1e-6;
      const mid = !major && Math.abs((v * 2) / labEvery - Math.round((v * 2) / labEvery)) < 1e-6;
      x.lineWidth = major ? 7 : mid ? 4.5 : 2.5;
      const rr = major ? r1 : mid ? r0 + (r1 - r0) * 0.65 : r0 + (r1 - r0) * 0.4;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      x.stroke();
      if (major) {
        x.save();
        x.translate(cx + Math.cos(a) * rLab, cy + Math.sin(a) * rLab);
        x.rotate(a + Math.PI / 2);
        x.fillText(String(+v.toFixed(2)), 0, 0);
        x.restore();
      }
    }
  };
  const kgStep = niceStep(range, 50);
  const kgLab = niceStep(range, 8);
  const outMax = g1 ? range * 1000 : range;
  ring(outMax, R * 0.965, R * 0.84, R * 0.74, g1 ? niceStep(outMax, 50) : kgStep, g1 ? niceStep(outMax, 8) : kgLab, '#15171f', Math.round(W * (g1 ? 0.04 : 0.05)));
  const lbMax = range * LB * (g1 ? 16 : 1);
  const lbLab = niceStep(lbMax, 8);
  ring(lbMax, R * 0.6, R * 0.53, R * 0.45, niceStep(lbMax, 40), lbLab, '#d9342b', Math.round(W * 0.036));
  x.fillStyle = '#15171f';
  x.font = `800 ${Math.round(W * 0.05)}px Inter, system-ui, sans-serif`;
  x.fillText(g1 ? 'g' : 'kg', cx, cy - R * 0.2);
  x.fillStyle = '#d9342b';
  x.font = `800 ${Math.round(W * 0.042)}px Inter, system-ui, sans-serif`;
  x.fillText(g1 ? 'oz' : 'lb', cx, cy + R * 0.02);
  x.fillStyle = '#8a8d99';
  x.font = `600 ${Math.round(W * 0.028)}px Inter, system-ui, sans-serif`;
  x.fillText(g1 ? `0–${range * 1000} g` : `0–${range} kg`, cx, cy + R * 0.22);
}

export default function scaleScene(canvas) {
  const stage = createStage(canvas, { distance: 10.5, target: [0, 0.2, 0.55], yaw: -0.3, pitch: 0.78, minPitch: 0.25, maxPitch: 1.25 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(6, 6.4, 1); stage.floor.position.y = -0.005; }

  const scale = new Group();
  pivot.add(scale);
  const shell = new MeshPhysicalMaterial({ color: 0xf1f2f5, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 });
  const body = new Mesh(new RoundedBoxGeometry(3.4, 0.42, 3.9, 6, 0.2), shell);
  body.position.y = 0.21;
  scale.add(body);
  const feet = new MeshStandardMaterial({ color: 0x2a2c33, roughness: 0.8 });
  [[-1.4, -1.6], [1.4, -1.6], [-1.4, 1.6], [1.4, 1.6]].forEach(([fx, fz]) => {
    const f = new Mesh(new CylinderGeometry(0.16, 0.18, 0.06, 20), feet);
    f.position.set(fx, 0.01, fz);
    scale.add(f);
  });

  // The part you stand on moves down a little under weight
  const top = new Group();
  top.position.y = 0.42;
  scale.add(top);
  const grip = canvasTex(512, 512, (x, W, H) => {
    x.fillStyle = '#2b2e37';
    x.fillRect(0, 0, W, H);
    x.strokeStyle = '#3a3e4a';
    x.lineWidth = 10;
    for (let i = -H; i < W + H; i += 34) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H * 0.0, H); x.stroke(); }
  });
  grip.wrapS = grip.wrapT = RepeatWrapping;
  grip.repeat.set(3, 2);
  const mat = new Mesh(new RoundedBoxGeometry(3.0, 0.06, 1.9, 4, 0.03), new MeshStandardMaterial({ map: grip, roughness: 0.9 }));
  mat.position.set(0, 0.02, -0.82);
  top.add(mat);

  // Dial: a disc that turns under a fixed red pointer, behind a glass window
  const dialGroup = new Group();
  dialGroup.position.set(0, 0.0, 0.92);
  top.add(dialGroup);
  const bezel = new Mesh(new CylinderGeometry(1.08, 1.12, 0.07, 64), new MeshPhysicalMaterial({ color: 0xc9ccd4, metalness: 1, roughness: 0.22 }));
  bezel.position.y = 0.02;
  dialGroup.add(bezel);
  let range = 150;
  let mode = 'kg';
  const face = canvasTex(1024, 1024, (x, W, H) => drawDial(x, W, H, range, mode));
  const discMats = [
    new MeshStandardMaterial({ color: 0xe8e9ee, roughness: 0.6 }),
    new MeshStandardMaterial({ map: face, roughness: 0.45 }),
    new MeshStandardMaterial({ color: 0xe8e9ee, roughness: 0.6 }),
  ];
  const disc = new Mesh(new CylinderGeometry(1.0, 1.0, 0.02, 96), discMats);
  disc.position.y = 0.06;
  dialGroup.add(disc);
  const pointer = new Mesh(new BoxGeometry(0.04, 0.02, 0.5), new MeshStandardMaterial({ color: 0xe63329, emissive: 0x8a0e08, emissiveIntensity: 0.6 }));
  pointer.position.set(0, 0.085, -0.66);
  dialGroup.add(pointer);
  const glassCap = new Mesh(new SphereGeometry(1.6, 48, 12, 0, Math.PI * 2, 0, 0.5), new MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.18, envMapIntensity: 2, depthWrite: false,
  }));
  glassCap.scale.set(0.66, 0.12, 0.66);
  glassCap.position.y = -0.11;
  dialGroup.add(glassCap);

  // Weight blocks on the grip pad
  const blockGroup = new Group();
  blockGroup.position.set(0, 0.05, -0.82);
  top.add(blockGroup);
  const texCache = new Map();
  const blockTex = (m, bg, fg) => {
    const label = m >= 1 || (m === 0.5 && mode !== 'g') ? `${m} kg` : `${Math.round(m * 1000)} g`;
    if (!texCache.has(label)) {
      texCache.set(label, canvasTex(256, 160, (x, w, h) => {
        x.fillStyle = bg;
        x.fillRect(0, 0, w, h);
        x.fillStyle = fg;
        x.font = `800 ${label.length > 5 ? 52 : 64}px Inter, system-ui, sans-serif`;
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText(label, w / 2, h / 2 + 4);
      }));
    }
    return texCache.get(label);
  };
  let blocks = [];
  function dropBlocks(kg) {
    blocks.forEach((b) => { b.mesh.geometry.dispose(); b.mesh.material.dispose(); });
    blockGroup.clear();
    blocks = [];
    const list = splitWeight(kg, mode);
    let x = -1.38;
    let y = 0;
    let rowH = 0;
    list.forEach((it, i) => {
      const side = mode === 'g' && kg < 5 ? 0.3 + 0.4 * Math.cbrt(Math.min(it.m, 1)) : 0.34 + 0.42 * Math.cbrt(Math.min(it.m, 100) / 100);
      const h = side * 0.62;
      if (x + side > 1.38) { x = -1.38; y += rowH + 0.01; rowH = 0; }
      const mesh = new Mesh(new RoundedBoxGeometry(side, h, side * 0.9, 3, 0.05), new MeshStandardMaterial({ map: blockTex(it.m, it.bg, it.fg), roughness: 0.45, metalness: 0.15 }));
      const gx = x + side / 2;
      const gy = y + h / 2;
      mesh.position.set(gx, reduceMotion ? gy : gy + 2.4 + i * 0.35, 0);
      mesh.rotation.y = (Math.random() - 0.5) * 0.25;
      blockGroup.add(mesh);
      blocks.push({ mesh, gy, v: 0, wait: reduceMotion ? 0 : i * 0.08 });
      x += side + 0.07;
      rowH = Math.max(rowH, h);
    });
  }

  // The angle the disc has to turn for a weight to sit under the pointer
  const angleFor = (kg) => (Math.min(kg, range * 1.02) / range) * SWEEP;
  let ang = 0;
  let vel = 0;
  let goal = 0;
  let dip = 0;
  let dipVel = 0;
  let dipGoal = 0;
  let shownKg = -1;

  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  tag && tag.classList.add('is-right');
  const anchor = new Vector3();
  const spot = {};

  stage.onFrame((dt) => {
    if (reduceMotion) {
      ang = goal;
      dip = dipGoal;
    } else {
      // A damped spring, so the dial overshoots a little and settles
      vel += ((goal - ang) * 38 - vel * 7.5) * dt;
      ang += vel * dt;
      dipVel += ((dipGoal - dip) * 60 - dipVel * 9) * dt;
      dip += dipVel * dt;
    }
    disc.rotation.y = ang;
    top.position.y = 0.42 - dip;
    // Blocks fall with gravity and a small bounce
    blocks.forEach((b) => {
      if (b.wait > 0) { b.wait -= dt; return; }
      const m = b.mesh;
      if (m.position.y <= b.gy && Math.abs(b.v) < 0.4) { m.position.y = b.gy; b.v = 0; return; }
      b.v -= 16 * dt;
      m.position.y += b.v * dt;
      if (m.position.y < b.gy) { m.position.y = b.gy; b.v = -b.v * 0.28; if (!reduceMotion) dipVel -= 0.25; }
    });
    if (tag) {
      anchor.set(1.15, 0.5, 0.95);
      pivot.localToWorld(anchor);
      stage.toScreen(anchor, spot);
      tag.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    }
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(8, 2.9 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    set(kg, text, nextMode) {
      const v = Math.max(0, Number.isFinite(kg) ? kg : 0);
      const modeChanged = !!nextMode && nextMode !== mode;
      if (nextMode) mode = nextMode;
      const list = mode === 'g' ? [0.25, 0.5, 1, 2, 5, ...RANGES.slice(1)] : RANGES;
      const next = list.find((r) => v <= r) || list[list.length - 1];
      if (next !== range || modeChanged) {
        range = next;
        redraw(face, (x, W, H) => drawDial(x, W, H, range, mode));
        ang = angleFor(0);
      }
      goal = angleFor(v);
      if (Math.abs(v - shownKg) > 1e-6) { shownKg = v; dropBlocks(v); }
      dipGoal = Math.min(0.05, 0.012 + v / range * 0.03);
      if (!reduceMotion) dipVel -= 0.9;
      if (tag) { tag.innerHTML = text; tag.classList.toggle('is-on', v > 0); }
    },
  };
}
