// A road with kilometre posts on one side and mile posts on the other. A small
// car drives out to the distance you type and leaves a glowing trail behind it.
import { Group, Mesh, BoxGeometry, CylinderGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, Color, RepeatWrapping } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex } from '../core/tex.js';

const LEN = 11; // road length on screen
const X0 = -LEN / 2 + 0.4; // the start line
const RW = 1.5; // road width
const KM_PER_MI = 1.609344;

function niceStep(range, ticks) {
  const raw = range / ticks;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) || 10 * p;
}
const clean = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(+v.toFixed(2)));

function postLabel(text, bg, fg) {
  return canvasTex(256, 128, (x, w, h) => {
    x.fillStyle = bg;
    x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 18); x.fill();
    x.fillStyle = fg;
    x.font = '800 54px Inter, system-ui, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(text, w / 2, h / 2 + 3);
  });
}

function makeCar(color) {
  const car = new Group();
  const paint = new MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.3 });
  const dark = new MeshStandardMaterial({ color: 0x15161c, roughness: 0.6 });
  const glass = new MeshStandardMaterial({ color: 0x9fc3ff, metalness: 0.2, roughness: 0.1, emissive: 0x1c3a80, emissiveIntensity: 0.4 });
  const body = new Mesh(new RoundedBoxGeometry(1.0, 0.28, 0.56, 4, 0.1), paint);
  body.position.y = 0.26;
  car.add(body);
  const cabin = new Mesh(new RoundedBoxGeometry(0.56, 0.24, 0.5, 4, 0.1), glass);
  cabin.position.set(-0.06, 0.48, 0);
  car.add(cabin);
  const lamp = new Mesh(new BoxGeometry(0.04, 0.07, 0.4), new MeshBasicMaterial({ color: 0xfff3c4 }));
  lamp.position.set(0.5, 0.28, 0);
  car.add(lamp);
  const wheels = [];
  [[-0.32, 0.29], [0.32, 0.29], [-0.32, -0.29], [0.32, -0.29]].forEach(([wx, wz]) => {
    const w = new Mesh(new CylinderGeometry(0.13, 0.13, 0.1, 18), dark);
    w.rotation.x = Math.PI / 2;
    w.position.set(wx, 0.13, wz);
    car.add(w);
    wheels.push(w);
  });
  return { car, wheels };
}

export default function roadScene(canvas) {
  const stage = createStage(canvas, { distance: 14, target: [0, 0.2, 0], yaw: -0.78, pitch: 0.58, minPitch: 0.25, maxPitch: 1.2 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(LEN + 2, 4, 1); stage.floor.position.y = 0.001; }

  // Asphalt with a dashed centre line
  const lineTex = canvasTex(512, 64, (x, w, h) => {
    x.fillStyle = '#2b2d36';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#f4f2ee';
    for (let i = 0; i < 4; i++) x.fillRect(i * 128 + 16, h / 2 - 3, 80, 6);
    x.fillStyle = '#d9d6cf';
    x.fillRect(0, 2, w, 3);
    x.fillRect(0, h - 5, w, 3);
  });
  lineTex.wrapS = RepeatWrapping;
  lineTex.repeat.x = LEN / 1.3;
  const road = new Mesh(new BoxGeometry(LEN, 0.06, RW), [null, null, new MeshStandardMaterial({ map: lineTex, roughness: 0.85 }), null, null, null].map((m) => m || new MeshStandardMaterial({ color: 0x1d1f27 })));
  road.position.y = 0.03;
  pivot.add(road);
  // Start line
  const start = new Mesh(new BoxGeometry(0.12, 0.065, RW), new MeshBasicMaterial({ color: 0xffffff }));
  start.position.set(X0, 0.035, 0);
  pivot.add(start);

  // The distance covered glows under the car
  const trailMat = new MeshBasicMaterial({ color: new Color('#4d6bff'), transparent: true, opacity: 0.55 });
  const trail = new Mesh(new PlaneGeometry(1, RW * 0.55), trailMat);
  trail.rotation.x = -Math.PI / 2;
  trail.position.y = 0.064;
  pivot.add(trail);

  const { car, wheels } = makeCar(0xff4f7b);
  car.position.set(X0, 0.06, 0.32);
  pivot.add(car);

  const posts = new Group();
  pivot.add(posts);
  let maxKm = 10;
  let shownKm = 0;
  let goalKm = 0;
  let lastX = X0;
  const xAt = (km) => X0 + (Math.min(km, maxKm * 1.02) / maxKm) * (LEN - 0.8);

  function buildPosts() {
    posts.children.forEach((p) => p.traverse((o) => { if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); } }));
    posts.clear();
    const add = (pos, label, side, bg, fg) => {
      const g = new Group();
      const pole = new Mesh(new CylinderGeometry(0.03, 0.03, 0.64, 8), new MeshStandardMaterial({ color: 0xc9ccd6 }));
      pole.position.y = 0.32;
      g.add(pole);
      const sign = new Mesh(new BoxGeometry(0.9, 0.45, 0.03), new MeshBasicMaterial({ map: postLabel(label, bg, fg) }));
      sign.position.y = 0.86;
      g.add(sign);
      g.position.set(pos, 0, side * (RW / 2 + 0.3));
      posts.add(g);
    };
    const kStep = niceStep(maxKm, 5);
    for (let v = kStep; v <= maxKm + 1e-9; v += kStep) add(xAt(v), `${clean(v)} km`, -1, '#f4f2ee', '#15171f');
    const maxMi = maxKm / KM_PER_MI;
    const mStep = niceStep(maxMi, 5);
    for (let v = mStep; v <= maxMi + 1e-9; v += mStep) add(xAt(v * KM_PER_MI), `${clean(v)} mi`, 1, '#ffb01f', '#15171f');
  }
  buildPosts();

  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  stage.onFrame((dt) => {
    shownKm += (goalKm - shownKm) * (reduceMotion ? 1 : Math.min(1, dt * 2.2));
    const x = xAt(shownKm);
    const dx = x - lastX;
    lastX = x;
    car.position.x = x;
    wheels.forEach((w) => { w.rotation.y += dx / 0.13; });
    // Nose up a touch when it speeds off, down when it brakes
    car.rotation.z += (Math.max(-0.08, Math.min(0.08, dx * 4)) - car.rotation.z) * Math.min(1, dt * 8);
    const L = Math.max(0.001, x - X0);
    trail.scale.x = L;
    trail.position.x = X0 + L / 2;
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(12, 5.4 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  const RANGES = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
  return {
    set(km, text) {
      const v = Math.max(0, Number.isFinite(km) ? km : 0);
      const r = RANGES.find((x) => v <= x) || RANGES[RANGES.length - 1];
      if (r !== maxKm) {
        maxKm = r;
        buildPosts();
        shownKm = 0; // drive again from the start on the new scale
      }
      goalKm = v;
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
