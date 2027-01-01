// A clear water tank on a stand. The level rises to the volume you type, with
// the main unit on the left of the scale and the other unit on the right.
// Water pours in from above while it fills.
import {
  Group, Mesh, CylinderGeometry, CircleGeometry, TorusGeometry, PlaneGeometry, SphereGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, DoubleSide,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const RT = 1.15; // tank radius
const HT = 3.3; // inside height
const FULL = 3.0; // the top mark of the scale
const Y0 = 0.9; // tank bottom, above the floor

function niceStep(range, ticks) {
  const raw = range / ticks;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) || 10 * p;
}
const clean = (v) => String(+v.toFixed(3));

function drawScale(x, W, H, { max, a, b, k }) {
  x.clearRect(0, 0, W, H);
  const y = (f) => H - 40 - f * (H - 80) * (FULL / HT) / (FULL / HT);
  const scaleTo = (f) => H - 30 - f * (H - 60);
  x.textBaseline = 'middle';
  const col = (top, side, color) => {
    const lab = niceStep(top, 6);
    const minor = lab / 5;
    x.strokeStyle = color;
    x.fillStyle = color;
    x.font = '800 30px Inter, system-ui, sans-serif';
    for (let v = 0; v <= top + 1e-9; v += minor) {
      const yy = scaleTo(v / top);
      const major = Math.abs(v / lab - Math.round(v / lab)) < 1e-6;
      x.lineWidth = major ? 5 : 2.5;
      const len = major ? 48 : 24;
      x.beginPath();
      if (side < 0) { x.moveTo(W / 2 - 6, yy); x.lineTo(W / 2 - 6 - len, yy); } else { x.moveTo(W / 2 + 6, yy); x.lineTo(W / 2 + 6 + len, yy); }
      x.stroke();
      if (major && v > 0) {
        x.textAlign = side < 0 ? 'right' : 'left';
        x.fillText(clean(v), side < 0 ? W / 2 - 66 : W / 2 + 66, yy);
      }
    }
  };
  col(max, -1, 'rgba(255,255,255,.95)');
  col(max * k, 1, 'rgba(255,196,110,1)');
  x.font = '800 30px Inter, system-ui, sans-serif';
  x.textAlign = 'right';
  x.fillStyle = '#fff';
  x.fillText(a, W / 2 - 66, 22);
  x.textAlign = 'left';
  x.fillStyle = 'rgb(255,196,110)';
  x.fillText(b, W / 2 + 66, 22);
  void y;
}

export default function tankScene(canvas) {
  const stage = createStage(canvas, { distance: 12, target: [0, 2.5, 0], yaw: -0.4, pitch: 0.16, maxPitch: 0.8 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(4.5, 3, 1); stage.floor.position.y = 0.01; }
  let cfg = { max: 10, a: 'L', b: 'US gal', k: 0.264172, ranges: [10] };

  const metal = new MeshStandardMaterial({ color: 0x2a2d38, metalness: 0.7, roughness: 0.35 });
  const glass = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.14, envMapIntensity: 1.8, side: DoubleSide, depthWrite: false });
  const water = new MeshPhysicalMaterial({ color: 0x1c74ff, roughness: 0.1, transparent: true, opacity: 0.86, emissive: 0x0b47d0, emissiveIntensity: 0.55, clearcoat: 0.6 });
  const surfaceMat = new MeshPhysicalMaterial({ color: 0x5aa2ff, roughness: 0.05, transparent: true, opacity: 0.92, emissive: 0x1d5fe0, emissiveIntensity: 0.5, clearcoat: 1 });

  const tank = new Group();
  tank.position.y = Y0;
  pivot.add(tank);
  const shell = new Mesh(new CylinderGeometry(RT + 0.04, RT + 0.04, HT, 80, 1, true), glass);
  shell.position.y = HT / 2;
  shell.renderOrder = 3;
  tank.add(shell);
  [0, HT].forEach((yy) => {
    const ring = new Mesh(new TorusGeometry(RT + 0.05, 0.06, 12, 80), metal);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = yy;
    tank.add(ring);
  });
  const bottom = new Mesh(new CylinderGeometry(RT + 0.08, RT + 0.08, 0.12, 80), metal);
  bottom.position.y = -0.06;
  tank.add(bottom);
  // Legs and a tap
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new Mesh(new CylinderGeometry(0.06, 0.07, Y0, 12), metal);
    leg.position.set(Math.cos(a) * (RT - 0.1), -Y0 / 2, Math.sin(a) * (RT - 0.1));
    tank.add(leg);
  }
  const tap = new Mesh(new RoundedBoxGeometry(0.5, 0.16, 0.16, 3, 0.05), metal);
  tap.position.set(RT + 0.2, 0.2, 0);
  tank.add(tap);

  const column = new Mesh(new CylinderGeometry(RT - 0.01, RT - 0.01, 1, 80), water);
  column.renderOrder = 1;
  tank.add(column);
  const surface = new Mesh(new CircleGeometry(RT - 0.01, 80), surfaceMat);
  surface.rotation.x = -Math.PI / 2;
  surface.renderOrder = 2;
  tank.add(surface);

  // Scale on a clear strip in front of the tank
  const scaleTex = canvasTex(512, 1024, (x, W, H) => drawScale(x, W, H, cfg));
  const strip = new Mesh(new PlaneGeometry(1.6, 3.2), new MeshBasicMaterial({ map: scaleTex, transparent: true, depthWrite: false }));
  strip.position.set(0, FULL / 2 + 0.05 - 0.05, RT + 0.07);
  strip.renderOrder = 4;
  tank.add(strip);

  // Pouring from above
  const stream = new Mesh(new CylinderGeometry(0.08, 0.06, 1, 16, 1, true), water);
  stream.visible = false;
  tank.add(stream);
  const drops = [];
  for (let i = 0; i < 8; i++) {
    const d = new Mesh(new SphereGeometry(0.045, 10, 8), surfaceMat);
    d.visible = false;
    tank.add(d);
    drops.push({ m: d, p: i / 8 });
  }

  let h = 0;
  let goal = 0;
  let wob = 0;
  let pour = 0;
  const TOP = HT + 1.6;
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  stage.onFrame((dt, t) => {
    const before = h;
    h += (goal - h) * (reduceMotion ? 1 : Math.min(1, dt * 2.4));
    const shownH = Math.max(0.002, h);
    column.scale.y = shownH;
    column.position.y = shownH / 2;
    column.visible = h > 0.005;
    surface.visible = h > 0.005;
    surface.position.y = shownH + 0.002;
    const rising = goal - h > 0.01;
    if (rising) wob = Math.max(wob, 0.8);
    wob *= Math.exp(-dt * 2.4);
    surface.rotation.x = -Math.PI / 2 + Math.sin(t * 8) * 0.05 * wob;
    surface.rotation.y = Math.cos(t * 6) * 0.05 * wob;
    pour += ((rising && !reduceMotion ? 1 : 0) - pour) * Math.min(1, dt * (rising ? 10 : 5));
    stream.visible = pour > 0.03;
    if (stream.visible) {
      stream.scale.set(pour, TOP - shownH, pour);
      stream.position.set(-0.25, (TOP + shownH) / 2, 0.1);
    }
    drops.forEach((d) => {
      d.m.visible = stream.visible;
      if (!d.m.visible) return;
      d.p = (d.p + dt * 1.7) % 1;
      d.m.position.set(-0.25 + Math.sin(d.p * 19) * 0.04, TOP - (TOP - shownH) * d.p, 0.1 + Math.cos(d.p * 13) * 0.04);
      d.m.scale.setScalar(pour);
    });
    void before;
  });
  stage.onResize((w, hh, aspect) => stage.frame({ distance: Math.max(11, 2.3 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    set(value, text, next) {
      if (next) cfg = { ...cfg, ...next };
      const v = Math.max(0, Number.isFinite(value) ? value : 0);
      const max = cfg.ranges.find((r) => v <= r) || cfg.ranges[cfg.ranges.length - 1];
      if (max !== cfg.max || next) {
        cfg.max = max;
        redraw(scaleTex, (x, W, H) => drawScale(x, W, H, cfg));
        h = 0; // empty and fill again on the new scale
      }
      // The scale's marks run from 30px to H-30px of a 3.2-tall strip
      const f = Math.min(1.03, v / cfg.max);
      const stripBottom = strip.position.y - 1.6;
      goal = Math.max(0, stripBottom + (30 / 1024) * 3.2 + f * (3.2 * (1 - 60 / 1024)));
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
