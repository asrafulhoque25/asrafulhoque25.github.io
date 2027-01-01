// A round dashboard gauge: the main unit round the outside, the other unit on
// an inner ring, a needle on a spring and a ring of lights that fills up with
// the value. Used for speed, tyre pressure and fuel economy.
import {
  Group, Mesh, CylinderGeometry, CircleGeometry, TorusGeometry, BoxGeometry, SphereGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, Color,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const START = (225 * Math.PI) / 180; // zero sits at the bottom left
const SWEEP = (270 * Math.PI) / 180; // and the scale runs clockwise round 270 degrees
const LEDS = 54;

function niceStep(range, ticks) {
  const raw = range / ticks;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) || 10 * p;
}
const clean = (v) => String(+v.toFixed(3));

function drawFace(x, W, H, { max, a, b, k, title, accent, zones }) {
  const cx = W / 2;
  const cy = H / 2;
  const R = W / 2;
  const g = x.createRadialGradient(cx, cy * 0.9, R * 0.1, cx, cy, R);
  g.addColorStop(0, '#1d2030');
  g.addColorStop(1, '#0a0b10');
  x.fillStyle = g;
  x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.fill();
  const ang = (f) => START - f * SWEEP; // canvas angles, y down
  const pt = (f, r) => [cx + Math.cos(ang(f)) * r, cy - Math.sin(ang(f)) * r];
  // Coloured zones when given ([[from, to, colour], ...] in the main unit), else a warning arc in the last eighth
  const arc = (f0, f1, color, alpha) => {
    x.strokeStyle = color;
    x.globalAlpha = alpha;
    x.lineWidth = R * 0.05;
    x.beginPath();
    for (let i = 0; i <= 30; i++) { const [px, py] = pt(f0 + (i / 30) * (f1 - f0), R * 0.9); if (i) x.lineTo(px, py); else x.moveTo(px, py); }
    x.stroke();
    x.globalAlpha = 1;
  };
  if (zones) zones.forEach(([z0, z1, color]) => { const f0 = Math.min(1, z0 / max); const f1 = Math.min(1, z1 / max); if (f1 > f0) arc(f0, f1, color, 0.55); });
  else arc(0.875, 1, accent, 0.35);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const ring = (top, r0, r1, rl, color, size) => {
    const lab = niceStep(top, 8);
    const minor = lab / 5;
    x.strokeStyle = color;
    x.fillStyle = color;
    x.font = `800 ${size}px Inter, system-ui, sans-serif`;
    for (let v = 0; v <= top + 1e-9; v += minor) {
      const f = v / top;
      const major = Math.abs(v / lab - Math.round(v / lab)) < 1e-6;
      x.lineWidth = major ? R * 0.018 : R * 0.008;
      const [x0, y0] = pt(f, r0);
      const [x1, y1] = pt(f, major ? r1 : r0 + (r1 - r0) * 0.45);
      x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      if (major) { const [lx, ly] = pt(f, rl); x.fillText(clean(v), lx, ly); }
    }
  };
  ring(max, R * 0.9, R * 0.78, R * 0.66, '#f4f2ee', Math.round(R * 0.11));
  if (k) ring(max * k, R * 0.5, R * 0.44, R * 0.36, accent, Math.round(R * 0.07));
  x.fillStyle = '#f4f2ee';
  x.font = `800 ${Math.round(R * 0.1)}px Inter, system-ui, sans-serif`;
  x.fillText(a, cx, cy + R * 0.34);
  x.fillStyle = accent;
  x.font = `800 ${Math.round(R * 0.075)}px Inter, system-ui, sans-serif`;
  x.fillText(b, cx, cy + R * 0.47);
  x.fillStyle = 'rgba(244,242,238,.45)';
  x.font = `700 ${Math.round(R * 0.055)}px Inter, system-ui, sans-serif`;
  x.fillText(title, cx, cy - R * 0.2);
}

function drawReadout(x, W, H, { value, a, b2, accent }) {
  x.clearRect(0, 0, W, H);
  x.fillStyle = 'rgba(5,6,10,.9)';
  x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 24); x.fill();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#ffffff';
  x.font = `800 ${Math.round(H * 0.42)}px Inter, system-ui, sans-serif`;
  x.fillText(`${value} ${a}`, W / 2, H * 0.4);
  x.fillStyle = accent;
  x.font = `700 ${Math.round(H * 0.24)}px Inter, system-ui, sans-serif`;
  x.fillText(b2, W / 2, H * 0.78);
}

export default function gaugeScene(canvas) {
  const stage = createStage(canvas, { distance: 11, target: [0, 2.1, 0], yaw: -0.32, pitch: 0.12, maxPitch: 0.7 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(5.5, 3, 1); stage.floor.position.y = 0.01; }

  let cfg = { max: 200, a: 'km/h', b: 'mph', k: 0.621371, title: 'SPEED', accent: '#ff4f7b', ranges: [200] };
  const accent = new Color(cfg.accent);

  const gauge = new Group();
  gauge.position.set(0, 2.35, 0);
  gauge.rotation.x = -0.12;
  pivot.add(gauge);
  const R = 1.9;
  const metal = new MeshPhysicalMaterial({ color: 0x1b1d26, metalness: 0.8, roughness: 0.3, clearcoat: 0.6 });
  const chrome = new MeshPhysicalMaterial({ color: 0xe3e6ee, metalness: 1, roughness: 0.15 });
  const housing = new Mesh(new CylinderGeometry(R + 0.12, R + 0.2, 0.5, 96), metal);
  housing.rotation.x = Math.PI / 2;
  housing.position.z = -0.2;
  gauge.add(housing);
  const bezel = new Mesh(new TorusGeometry(R + 0.08, 0.09, 20, 120), chrome);
  bezel.position.z = 0.06;
  gauge.add(bezel);
  const faceTex = canvasTex(1024, 1024, (x, W, H) => drawFace(x, W, H, cfg));
  const face = new Mesh(new CircleGeometry(R, 96), new MeshStandardMaterial({ map: faceTex, roughness: 0.55 }));
  face.position.z = 0.04;
  gauge.add(face);

  // Lights round the edge that fill up to the value
  const ledOff = new MeshBasicMaterial({ color: 0x2a2d3a });
  const ledOn = new MeshBasicMaterial({ color: accent });
  const leds = [];
  for (let i = 0; i < LEDS; i++) {
    const f = i / (LEDS - 1);
    const a = START - f * SWEEP;
    const m = new Mesh(new BoxGeometry(0.05, 0.16, 0.02), ledOff);
    m.position.set(Math.cos(a) * (R - 0.06), Math.sin(a) * (R - 0.06), 0.06);
    m.rotation.z = a - Math.PI / 2;
    gauge.add(m);
    leds.push(m);
  }

  // Needle on a cap in the middle
  const needle = new Group();
  needle.position.z = 0.12;
  gauge.add(needle);
  const needleMat = new MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff2d20, emissiveIntensity: 0.8, roughness: 0.3 });
  const arm = new Mesh(new BoxGeometry(0.07, R * 0.86, 0.04), needleMat);
  arm.position.y = R * 0.36;
  needle.add(arm);
  const tail = new Mesh(new BoxGeometry(0.1, 0.42, 0.04), needleMat);
  tail.position.y = -0.18;
  needle.add(tail);
  const cap = new Mesh(new CylinderGeometry(0.2, 0.22, 0.14, 40), chrome);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = 0.16;
  gauge.add(cap);

  // Digital readout under the middle
  const readTex = canvasTex(512, 200, () => {});
  const readout = new Mesh(new BoxGeometry(1.5, 0.58, 0.02), new MeshBasicMaterial({ map: readTex, transparent: true }));
  readout.position.set(0, -R * 0.66, 0.09);
  gauge.add(readout);
  const glass = new Mesh(new CircleGeometry(R + 0.02, 96), new MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.08, envMapIntensity: 2, depthWrite: false,
  }));
  glass.position.z = 0.24;
  gauge.add(glass);

  // Stand
  const neck = new Mesh(new RoundedBoxGeometry(0.5, 0.7, 0.4, 3, 0.1), metal);
  neck.position.set(0, 0.35, -0.25);
  pivot.add(neck);
  const base = new Mesh(new RoundedBoxGeometry(2.4, 0.16, 1.3, 3, 0.07), metal);
  base.position.set(0, 0.08, -0.1);
  pivot.add(base);

  let ang = 0;
  let vel = 0;
  let goal = 0;
  let frac = 0;
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  stage.onFrame((dt, t) => {
    if (reduceMotion) ang = goal;
    else {
      vel += ((goal - ang) * 42 - vel * 7) * dt;
      ang += vel * dt;
    }
    needle.rotation.z = START - Math.PI / 2 - ang;
    const shown = Math.max(0, Math.min(1, ang / SWEEP));
    leds.forEach((m, i) => { m.material = i / (LEDS - 1) <= shown + 1e-3 && frac > 0 ? ledOn : ledOff; });
    ledOn.color.copy(accent).multiplyScalar(0.85 + Math.sin(t * 5) * 0.15);
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(11.8, 2.6 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    // value in the main unit; next: { a, b, k, title, accent, ranges, zones, sub }
    // k = 0 hides the inner ring; sub(value) sets the readout's second line
    set(value, text, next) {
      if (next) {
        cfg = { ...cfg, ...next };
        accent.set(cfg.accent);
        ledOn.color.copy(accent);
      }
      const v = Math.max(0, Number.isFinite(value) ? value : 0);
      const max = cfg.ranges.find((r) => v <= r) || cfg.ranges[cfg.ranges.length - 1];
      if (max !== cfg.max || next) {
        cfg.max = max;
        redraw(faceTex, (x, W, H) => drawFace(x, W, H, cfg));
      }
      frac = Math.min(1.02, v / cfg.max);
      goal = frac * SWEEP;
      if (!reduceMotion && next === undefined) vel += 0.6;
      const d = v >= 100 ? 0 : v >= 10 ? 1 : 2;
      redraw(readTex, (x, W, H) => drawReadout(x, W, H, { value: clean(+v.toFixed(d)), a: cfg.a, b2: cfg.sub ? cfg.sub(v) : `${clean(+(v * cfg.k).toFixed(d))} ${cfg.b}`, accent: cfg.accent }));
      if (tag) { tag.innerHTML = text; tag.classList.toggle('is-on', true); }
    },
  };
}
