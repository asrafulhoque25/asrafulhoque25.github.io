// Two wall clocks side by side, one per city. Each face turns light in the day
// and dark at night, with a sun or moon, the city name and the date under it.
// The hands swing the short way round when the time changes.
import { Group, Mesh, CircleGeometry, TorusGeometry, BoxGeometry, CylinderGeometry, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial } from 'three';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

function drawFace(x, W, H, night) {
  const c = W / 2;
  const g = x.createRadialGradient(c, c * 0.8, W * 0.05, c, c, c);
  if (night) { g.addColorStop(0, '#1d2440'); g.addColorStop(1, '#0b0e1c'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e6e9f0'); }
  x.fillStyle = g;
  x.beginPath(); x.arc(c, c, c, 0, Math.PI * 2); x.fill();
  const ink = night ? '#e8ebff' : '#15171f';
  x.strokeStyle = ink;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const big = i % 5 === 0;
    x.lineWidth = big ? 11 : 4;
    const r0 = c * (big ? 0.8 : 0.86);
    x.beginPath(); x.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); x.lineTo(c + Math.cos(a) * c * 0.92, c + Math.sin(a) * c * 0.92); x.stroke();
  }
  x.fillStyle = ink;
  x.font = `800 ${Math.round(W * 0.095)}px Inter, system-ui, sans-serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    x.fillText(String(i), c + Math.cos(a) * c * 0.64, c + Math.sin(a) * c * 0.64 + 3);
  }
  // Sun or moon above the middle
  if (night) {
    x.fillStyle = '#ffe7a3';
    x.beginPath(); x.arc(c, c * 0.6, W * 0.06, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#151a30';
    x.beginPath(); x.arc(c + W * 0.03, c * 0.58, W * 0.055, 0, Math.PI * 2); x.fill();
  } else {
    x.fillStyle = '#ffb01f';
    x.beginPath(); x.arc(c, c * 0.6, W * 0.045, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#ffb01f';
    x.lineWidth = 6;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      x.beginPath(); x.moveTo(c + Math.cos(a) * W * 0.065, c * 0.6 + Math.sin(a) * W * 0.065); x.lineTo(c + Math.cos(a) * W * 0.09, c * 0.6 + Math.sin(a) * W * 0.09); x.stroke();
    }
  }
}

function drawPlate(x, W, H, { city, line }) {
  x.clearRect(0, 0, W, H);
  x.fillStyle = 'rgba(10,11,16,.85)';
  x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 26); x.fill();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#ffffff';
  let size = 60;
  x.font = `800 ${size}px Inter, system-ui, sans-serif`;
  while (x.measureText(city).width > W - 40 && size > 30) { size -= 2; x.font = `800 ${size}px Inter, system-ui, sans-serif`; }
  x.fillText(city, W / 2, H * 0.38);
  x.fillStyle = '#8ea2ff';
  x.font = '700 38px Inter, system-ui, sans-serif';
  x.fillText(line, W / 2, H * 0.74);
}

function makeClock() {
  const g = new Group();
  const R = 1.35;
  const frame = new Mesh(new TorusGeometry(R + 0.06, 0.1, 18, 96), new MeshPhysicalMaterial({ color: 0x2a2d38, metalness: 0.8, roughness: 0.25, clearcoat: 0.6 }));
  g.add(frame);
  const back = new Mesh(new CylinderGeometry(R + 0.06, R + 0.06, 0.22, 64), new MeshStandardMaterial({ color: 0x1b1d26 }));
  back.rotation.x = Math.PI / 2;
  back.position.z = -0.12;
  g.add(back);
  let night = false;
  const tex = canvasTex(768, 768, (x, W, H) => drawFace(x, W, H, night));
  const face = new Mesh(new CircleGeometry(R, 96), new MeshStandardMaterial({ map: tex, roughness: 0.5 }));
  face.position.z = 0.0;
  g.add(face);
  const handMat = new MeshStandardMaterial({ color: 0x15171f, roughness: 0.4 });
  const mk = (len, w, z, mat) => {
    const p = new Group();
    const m = new Mesh(new BoxGeometry(w, len, 0.03), mat);
    m.position.y = len / 2 - 0.08;
    p.add(m);
    p.position.z = z;
    g.add(p);
    return { p, m };
  };
  const hour = mk(R * 0.55, 0.09, 0.05, handMat);
  const min = mk(R * 0.8, 0.06, 0.08, handMat);
  const sec = mk(R * 0.86, 0.025, 0.11, new MeshStandardMaterial({ color: 0xff3b30, emissive: 0xaa1508, emissiveIntensity: 0.5 }));
  const pin = new Mesh(new CylinderGeometry(0.07, 0.07, 0.08, 20), new MeshStandardMaterial({ color: 0xff3b30 }));
  pin.rotation.x = Math.PI / 2;
  pin.position.z = 0.13;
  g.add(pin);
  const glass = new Mesh(new CircleGeometry(R + 0.02, 96), new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.07, depthWrite: false }));
  glass.position.z = 0.16;
  g.add(glass);
  const plateTex = canvasTex(512, 200, () => {});
  const plate = new Mesh(new BoxGeometry(2.2, 0.86, 0.02), new MeshBasicMaterial({ map: plateTex, transparent: true }));
  plate.position.set(0, -R - 0.75, 0.05);
  g.add(plate);
  return {
    g, hour, min, sec, tex, plateTex,
    cur: { h: 0, m: 0, s: 0 }, goal: { h: 0, m: 0, s: 0 },
    setNight(n) { if (n !== night) { night = n; redraw(tex, (x, W, H) => drawFace(x, W, H, night)); handMat.color.set(n ? 0xe8ebff : 0x15171f); } },
    handMat,
  };
}

// Turn the short way round: keep the new angle within half a turn of the old one
const near = (from, to) => from + ((((to - from) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

export default function worldClockScene(canvas) {
  const stage = createStage(canvas, { distance: 11, target: [0, 2.0, 0], yaw: -0.25, pitch: 0.1, maxPitch: 0.6 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(7, 3, 1); stage.floor.position.y = 0.01; }
  const clocks = [makeClock(), makeClock()];
  clocks.forEach((c, i) => {
    c.g.position.set((i ? 1 : -1) * 1.75, 2.55, 0);
    c.g.rotation.y = i ? -0.12 : 0.12;
    pivot.add(c.g);
  });
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  stage.onFrame((dt) => {
    const k = reduceMotion ? 1 : Math.min(1, dt * 6);
    clocks.forEach((c) => {
      ['h', 'm', 's'].forEach((key) => { c.cur[key] += (c.goal[key] - c.cur[key]) * k; });
      c.hour.p.rotation.z = -c.cur.h;
      c.min.p.rotation.z = -c.cur.m;
      c.sec.p.rotation.z = -c.cur.s;
    });
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(10, 3.9 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    // list: [{ h, mi, s, city, line, night }, { ... }]
    set(list, text) {
      list.slice(0, 2).forEach((t, i) => {
        const c = clocks[i];
        const hAng = ((t.h % 12) + t.mi / 60) / 12 * Math.PI * 2;
        const mAng = (t.mi + t.s / 60) / 60 * Math.PI * 2;
        const sAng = t.s / 60 * Math.PI * 2;
        c.goal.h = near(c.goal.h, hAng);
        c.goal.m = near(c.goal.m, mAng);
        c.goal.s = near(c.goal.s, sAng);
        c.setNight(t.night);
        redraw(c.plateTex, (x, W, H) => drawPlate(x, W, H, t));
      });
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
