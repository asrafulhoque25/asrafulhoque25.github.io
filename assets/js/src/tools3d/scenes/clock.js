// A clock and a flip calendar showing the moment a timestamp stands for.
// The hands swing to the time, and the calendar page flips when the date changes.
import {
  Group, Mesh, CylinderGeometry, TorusGeometry, BoxGeometry, SphereGeometry, PlaneGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, Vector3, DoubleSide,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function drawFace(x, W, H) {
  // Undo the way a cylinder's end face maps a canvas, so 12 is at the top
  x.setTransform(0, -1, 1, 0, 0, H);
  const c = W / 2;
  const g = x.createRadialGradient(c, c, W * 0.1, c, c, c);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#e9ebf1');
  x.fillStyle = g;
  x.beginPath(); x.arc(c, c, c, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#15171f';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const big = i % 5 === 0;
    x.lineWidth = big ? 12 : 4;
    const r0 = c * (big ? 0.8 : 0.86);
    x.beginPath(); x.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); x.lineTo(c + Math.cos(a) * c * 0.92, c + Math.sin(a) * c * 0.92); x.stroke();
  }
  x.fillStyle = '#15171f';
  x.font = `800 ${Math.round(W * 0.1)}px Inter, system-ui, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    x.fillText(String(i), c + Math.cos(a) * c * 0.64, c + Math.sin(a) * c * 0.64 + W * 0.004);
  }
  x.fillStyle = '#4d6bff';
  x.font = `700 ${Math.round(W * 0.045)}px Inter, system-ui, sans-serif`;
  x.fillText('UNIX TIME', c, c + c * 0.34);
}

function drawPage(x, W, H, d) {
  x.fillStyle = '#fbfbfd';
  x.fillRect(0, 0, W, H);
  x.fillStyle = '#e63329';
  x.fillRect(0, 0, W, H * 0.26);
  x.fillStyle = '#fff';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `800 ${Math.round(H * 0.15)}px Inter, system-ui, sans-serif`;
  x.fillText(`${MONTHS[d.mo]} ${d.y}`, W / 2, H * 0.135);
  x.fillStyle = '#15171f';
  x.font = `900 ${Math.round(H * 0.46)}px Inter, system-ui, sans-serif`;
  x.fillText(String(d.d), W / 2, H * 0.6);
  x.fillStyle = '#6b6f7e';
  x.font = `700 ${Math.round(H * 0.1)}px Inter, system-ui, sans-serif`;
  x.fillText(DAYS[d.wd], W / 2, H * 0.89);
}

export default function clockScene(canvas) {
  const stage = createStage(canvas, { distance: 11, target: [0.9, 1.9, 0], yaw: -0.42, pitch: 0.12, maxPitch: 0.7 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(7, 3, 1); stage.floor.position.set(0.9, -0.005, 0); }

  // The clock
  const clock = new Group();
  clock.position.set(-0.55, 2.05, 0);
  pivot.add(clock);
  const metal = new MeshPhysicalMaterial({ color: 0xd4d8e0, metalness: 1, roughness: 0.2 });
  const faceMats = [
    new MeshStandardMaterial({ color: 0x20232c, roughness: 0.5 }),
    new MeshStandardMaterial({ map: canvasTex(1024, 1024, drawFace), roughness: 0.5 }),
    new MeshStandardMaterial({ color: 0x20232c }),
  ];
  const face = new Mesh(new CylinderGeometry(1.55, 1.55, 0.18, 96), faceMats);
  face.rotation.x = Math.PI / 2;
  clock.add(face);
  const bezel = new Mesh(new TorusGeometry(1.6, 0.1, 18, 96), metal);
  bezel.position.z = 0.06;
  clock.add(bezel);
  const glass = new Mesh(new CylinderGeometry(1.55, 1.55, 0.02, 64), new MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.12, envMapIntensity: 2, depthWrite: false,
  }));
  glass.rotation.x = Math.PI / 2;
  glass.position.z = 0.2;
  clock.add(glass);
  const handMat = new MeshStandardMaterial({ color: 0x15171f, roughness: 0.4, metalness: 0.3 });
  const mkHand = (len, w, z, mat) => {
    const g = new Group();
    const m = new Mesh(new BoxGeometry(w, len, 0.03), mat);
    m.position.y = len / 2 - len * 0.16;
    g.add(m);
    g.position.z = z;
    clock.add(g);
    return g;
  };
  const hourH = mkHand(0.85, 0.11, 0.11, handMat);
  const minH = mkHand(1.25, 0.07, 0.13, handMat);
  const secH = mkHand(1.36, 0.025, 0.15, new MeshStandardMaterial({ color: 0xe63329, emissive: 0x7a0c06, emissiveIntensity: 0.5 }));
  const pin = new Mesh(new SphereGeometry(0.07, 16, 12), metal);
  pin.position.z = 0.17;
  clock.add(pin);
  const standMat = new MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.6 });
  const stand = new Mesh(new RoundedBoxGeometry(1.4, 0.18, 0.9, 4, 0.06), standMat);
  stand.position.set(-0.55, 0.09, 0);
  pivot.add(stand);
  const post = new Mesh(new CylinderGeometry(0.06, 0.08, 0.5, 16), metal);
  post.position.set(-0.55, 0.4, -0.05);
  pivot.add(post);

  // The flip calendar
  const cal = new Group();
  cal.position.set(2.35, 0, 0.1);
  cal.rotation.y = -0.25;
  pivot.add(cal);
  const base = new Mesh(new RoundedBoxGeometry(1.75, 2.05, 0.5, 5, 0.1), new MeshStandardMaterial({ color: 0x20232c, roughness: 0.55 }));
  base.position.y = 1.02;
  cal.add(base);
  let date = { y: 2027, mo: 0, d: 1, wd: 5 };
  const pageTex = canvasTex(512, 560, (x, W, H) => drawPage(x, W, H, date));
  const page = new Mesh(new PlaneGeometry(1.5, 1.64), new MeshStandardMaterial({ map: pageTex, roughness: 0.6, side: DoubleSide }));
  // Hinged at the top edge, so it can flip over
  const hinge = new Group();
  hinge.position.set(0, 1.92, 0.26);
  cal.add(hinge);
  page.position.y = -0.82;
  hinge.add(page);
  const rings = new Mesh(new BoxGeometry(1.2, 0.06, 0.08), metal);
  rings.position.set(0, 1.94, 0.27);
  cal.add(rings);

  const goal = { h: 0, m: 0, s: 0 };
  const cur = { h: 0, m: 0, s: 0 };
  let flip = 1; // 1 = resting; runs 0 → 1 during a flip
  let pending = null;
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  const anchor = new Vector3();
  const spot = {};

  // Turn the shortest way round, so 11:59 to 12:01 does not spin backwards
  const near = (from, to, full) => from + ((((to - from) % full) + full * 1.5) % full) - full / 2;

  stage.onFrame((dt) => {
    const k = reduceMotion ? 1 : Math.min(1, dt * 6);
    ['h', 'm', 's'].forEach((key) => { cur[key] += (goal[key] - cur[key]) * k; });
    hourH.rotation.z = -cur.h;
    minH.rotation.z = -cur.m;
    secH.rotation.z = -cur.s;
    if (flip < 1) {
      flip = Math.min(1, flip + dt * (reduceMotion ? 10 : 2.2));
      // First half: the old page lifts away; halfway, the new date is drawn
      if (flip >= 0.5 && pending) { date = pending; pending = null; redraw(pageTex, (x, W, H) => drawPage(x, W, H, date)); }
      hinge.rotation.x = flip < 0.5 ? flip * 2 * -Math.PI * 0.55 : (1 - flip) * 2 * -Math.PI * 0.55;
    }
    if (tag) {
      anchor.set(-0.55, 0.35, 0.3);
      pivot.localToWorld(anchor);
      stage.toScreen(anchor, spot);
      tag.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    }
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(10, 3.9 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    // t: { y, mo (0–11), d, wd (0–6), h, mi, s, ms }
    set(t, text) {
      const TAU = Math.PI * 2;
      goal.h = near(cur.h, (((t.h % 12) + t.mi / 60) / 12) * TAU, TAU);
      goal.m = near(cur.m, ((t.mi + t.s / 60) / 60) * TAU, TAU);
      goal.s = near(cur.s, ((t.s + t.ms / 1000) / 60) * TAU, TAU);
      if (t.y !== date.y || t.mo !== date.mo || t.d !== date.d) {
        pending = { y: t.y, mo: t.mo, d: t.d, wd: t.wd };
        if (flip >= 1) flip = 0;
      }
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
