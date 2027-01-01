// A tape measure. The tape runs out of the case to the length you type, with
// centimetres along the top edge and inches along the bottom edge.
import {
  SphereGeometry, Group, Mesh, BoxGeometry, CylinderGeometry, PlaneGeometry, MeshPhysicalMaterial, MeshStandardMaterial, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const IN = 2.54;
const TAPE = 7; // the longest the tape gets on screen, in scene units
const W = 0.8; // tape width
const RANGES = [15, 30, 100, 300, 1000, 3000];

function steps(maxCm) {
  // [minor cm tick, labelled cm], [minor inch tick, labelled inch]
  if (maxCm <= 15) return [[0.1, 1], [1 / 16, 1]];
  if (maxCm <= 30) return [[0.1, 1], [1 / 8, 1]];
  if (maxCm <= 100) return [[0.5, 5], [0.5, 2]];
  if (maxCm <= 300) return [[1, 10], [1, 12]];
  if (maxCm <= 1000) return [[5, 50], [6, 60]];
  return [[10, 200], [12, 120]];
}

function drawTape(x, CW, CH, maxCm) {
  x.fillStyle = '#ffd21f';
  x.fillRect(0, 0, CW, CH);
  x.fillStyle = 'rgba(0,0,0,.08)';
  x.fillRect(0, 0, CW, 10);
  x.fillRect(0, CH - 10, CW, 10);
  const px = CW / maxCm;
  const [[cmMinor, cmLab], [inMinor, inLab]] = steps(maxCm);
  x.textBaseline = 'middle';
  // Centimetres, top edge, black
  x.strokeStyle = '#111';
  x.fillStyle = '#111';
  x.font = `800 ${Math.round(CH * 0.28)}px Inter, system-ui, sans-serif`;
  for (let v = 0; v <= maxCm + 1e-9; v += cmMinor) {
    const X = v * px;
    const lab = Math.abs(v / cmLab - Math.round(v / cmLab)) < 1e-6;
    const half = Math.abs((v * 2) / cmLab - Math.round((v * 2) / cmLab)) < 1e-6;
    x.lineWidth = lab ? 6 : 3;
    x.beginPath(); x.moveTo(X, 10); x.lineTo(X, 10 + CH * (lab ? 0.4 : half ? 0.26 : 0.15)); x.stroke();
    if (lab && v > 0) { x.textAlign = 'left'; x.fillText(String(+v.toFixed(1)), X + 8, 10 + CH * 0.24); }
  }
  // Inches, bottom edge, red
  x.strokeStyle = '#c2211b';
  x.fillStyle = '#c2211b';
  const maxIn = maxCm / IN;
  for (let v = 0; v <= maxIn + 1e-9; v += inMinor) {
    const X = v * IN * px;
    const lab = Math.abs(v / inLab - Math.round(v / inLab)) < 1e-6;
    const half = Math.abs((v * 2) / inLab - Math.round((v * 2) / inLab)) < 1e-6;
    x.lineWidth = lab ? 6 : 3;
    x.beginPath(); x.moveTo(X, CH - 10); x.lineTo(X, CH - 10 - CH * (lab ? 0.4 : half ? 0.26 : 0.15)); x.stroke();
    if (lab && v > 0) { x.textAlign = 'left'; x.fillText(String(+v.toFixed(2)), X + 8, CH - 10 - CH * 0.24); }
  }
  x.fillStyle = '#111';
  x.font = `800 ${Math.round(CH * 0.13)}px Inter, system-ui, sans-serif`;
  x.textAlign = 'left';
  x.fillText('cm', 12, CH * 0.5 - CH * 0.08);
  x.fillStyle = '#c2211b';
  x.fillText('in', 12, CH * 0.5 + CH * 0.1);
}

export default function tapeScene(canvas) {
  const stage = createStage(canvas, { distance: 14, target: [1.8, 0.35, 0.3], yaw: -0.5, pitch: 0.6, minPitch: 0.2, maxPitch: 1.3 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(12, 4, 1); stage.floor.position.set(2.8, -0.005, 0.2); }

  // The case: a yellow box with black rubber sides and a chrome drum cover
  const caseG = new Group();
  caseG.position.set(-1.35, 0.95, 0);
  pivot.add(caseG);
  const yellow = new MeshPhysicalMaterial({ color: 0xffc400, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.25 });
  const rubber = new MeshStandardMaterial({ color: 0x1c1d22, roughness: 0.85 });
  const chrome = new MeshPhysicalMaterial({ color: 0xdfe3ea, metalness: 1, roughness: 0.18 });
  caseG.add(new Mesh(new RoundedBoxGeometry(1.9, 1.9, 0.86, 8, 0.32), yellow));
  const grip = new Mesh(new RoundedBoxGeometry(1.96, 0.62, 0.92, 6, 0.22), rubber);
  grip.position.y = -0.58;
  caseG.add(grip);
  [-1, 1].forEach((s) => {
    const cap = new Mesh(new CylinderGeometry(0.58, 0.58, 0.05, 64), chrome);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = s * 0.445;
    caseG.add(cap);
    const ring = new Mesh(new CylinderGeometry(0.66, 0.66, 0.03, 64), rubber);
    ring.rotation.x = Math.PI / 2;
    ring.position.z = s * 0.43;
    caseG.add(ring);
  });
  // The drum cover turns as the tape runs out: a slot and three rivets show the spin
  const reel = new Group();
  reel.position.z = 0.475;
  caseG.add(reel);
  const slot = new Mesh(new BoxGeometry(0.78, 0.07, 0.03), rubber);
  reel.add(slot);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.5;
    const rv = new Mesh(new SphereGeometry(0.05, 12, 8), rubber);
    rv.position.set(Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0);
    reel.add(rv);
  }
  const lock = new Mesh(new RoundedBoxGeometry(0.5, 0.16, 0.32, 3, 0.06), rubber);
  lock.position.set(0.25, 0.98, 0);
  caseG.add(lock);
  const mouth = new Mesh(new BoxGeometry(0.2, 0.2, 0.66), rubber);
  mouth.position.set(0.93, -0.82, 0);
  caseG.add(mouth);

  // The tape: a thin strip lying flat, starting at the case mouth
  let maxCm = 30;
  const face = canvasTex(4096, 256, (x, CW, CH) => drawTape(x, CW, CH, maxCm));
  const geo = new PlaneGeometry(1, W);
  geo.translate(0.5, 0, 0);
  const tape = new Mesh(geo, new MeshStandardMaterial({ map: face, roughness: 0.45, metalness: 0.15 }));
  tape.rotation.x = -Math.PI / 2;
  tape.position.set(-0.4, 0.035, 0);
  pivot.add(tape);
  const under = new Mesh(new BoxGeometry(1, 0.012, W), new MeshStandardMaterial({ color: 0xb9951a, metalness: 0.5, roughness: 0.4 }));
  under.geometry.translate(0.5, 0, 0);
  under.position.set(-0.4, 0.027, 0);
  pivot.add(under);
  // The metal hook on the end
  const hook = new Group();
  const hookMat = new MeshPhysicalMaterial({ color: 0xcfd4dc, metalness: 1, roughness: 0.25 });
  const h1 = new Mesh(new BoxGeometry(0.05, 0.22, W + 0.06), hookMat);
  h1.position.set(0.02, 0.1, 0);
  hook.add(h1);
  const h2 = new Mesh(new BoxGeometry(0.16, 0.02, W + 0.06), hookMat);
  h2.position.set(-0.05, 0.04, 0);
  hook.add(h2);
  pivot.add(hook);

  let len = 0; // current shown length, scene units
  let goal = 0;
  let cm = 0;
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
    const anchor = new Vector3();
  const spot = {};

  function show() {
    const L = Math.max(0.0001, len);
    tape.scale.x = L;
    under.scale.x = L;
    face.repeat.x = L / TAPE;
    hook.position.set(-0.4 + L, 0.02, 0);
  }

  stage.onFrame((dt) => {
    const before = len;
    len += (goal - len) * (reduceMotion ? 1 : Math.min(1, dt * 3.2));
    show();
    reel.rotation.z = -len * 1.9;
    // The case kicks back a little while the tape shoots out
    const speed = (len - before) / Math.max(dt, 1e-3);
    caseG.position.x += ((-1.35 - Math.max(-0.12, Math.min(0.12, speed * 0.02))) - caseG.position.x) * Math.min(1, dt * 10);
    if (tag) {
      anchor.set(-0.4 + len - 0.1, 0.35, -W / 2);
      pivot.localToWorld(anchor);
      stage.toScreen(anchor, spot);
      tag.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    }
  });
  // Far enough back that the case and the full tape fit across the stage
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(9, 5 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    set(nextCm, text) {
      cm = Math.max(0, Number.isFinite(nextCm) ? nextCm : 0);
      const r = RANGES.find((x) => cm <= x) || RANGES[RANGES.length - 1];
      if (r !== maxCm) {
        maxCm = r;
        redraw(face, (x, CW, CH) => drawTape(x, CW, CH, maxCm));
        len = 0; // pull the tape back in and run it out again on the new scale
      }
      goal = (Math.min(cm, maxCm) / maxCm) * TAPE;
      if (tag) { tag.innerHTML = text; tag.classList.toggle('is-on', cm > 0); }
    },
  };
}
