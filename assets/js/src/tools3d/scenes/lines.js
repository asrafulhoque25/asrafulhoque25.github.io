// Lines of text as 3D strips on a sheet. When you sort, the strips slide into
// their new places; removed or duplicate lines lift off and fade; added lines
// glow green and removed ones red. Used by the text cleaner, diff and lorem tools.
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const MAX = 12;
const W = 4.6;
const H = 0.32;
const STEP = 0.4;
const COL = { keep: ['#f4f2ee', '#15171f'], add: ['#1f9d55', '#ffffff'], del: ['#e63329', '#ffffff'], dup: ['#ffb01f', '#15171f'], head: ['#4d6bff', '#ffffff'] };

function drawStrip(x, w, h, text, state) {
  const [bg, fg] = COL[state] || COL.keep;
  x.clearRect(0, 0, w, h);
  x.fillStyle = bg;
  x.beginPath(); x.roundRect(0, 0, w, h, 14); x.fill();
  x.fillStyle = fg;
  x.font = '600 40px Inter, system-ui, sans-serif';
  x.textBaseline = 'middle';
  let t = text || ' ';
  while (x.measureText(t).width > w - 60 && t.length > 2) t = `${t.slice(0, -2)}…`;
  const mark = state === 'add' ? '+ ' : state === 'del' ? '− ' : state === 'dup' ? '× ' : '';
  x.fillText(mark + t, 24, h / 2 + 2);
}

export default function linesScene(canvas) {
  const stage = createStage(canvas, { distance: 11, target: [0, 2.2, 0], yaw: -0.32, pitch: 0.32, maxPitch: 1.1 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(6, 3, 1); stage.floor.position.y = 0.01; }
  // A sheet the strips lie on, tilted towards you like a lectern
  const desk = new Group();
  desk.position.set(0, 2.2, 0);
  desk.rotation.x = -0.35;
  pivot.add(desk);
  const sheet = new Mesh(new RoundedBoxGeometry(W + 0.6, MAX * STEP + 0.6, 0.08, 3, 0.04), new MeshStandardMaterial({ color: 0x1a1c24, roughness: 0.8 }));
  sheet.position.z = -0.08;
  desk.add(sheet);
  const stand = new Mesh(new RoundedBoxGeometry(0.4, 2.0, 0.3, 3, 0.08), new MeshStandardMaterial({ color: 0x15171d }));
  stand.position.set(0, 1.0, -0.6);
  pivot.add(stand);

  let strips = new Map(); // key -> strip
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  const geo = new RoundedBoxGeometry(W, H, 0.06, 2, 0.04);
  const yAt = (i) => (MAX * STEP) / 2 - 0.3 - i * STEP;

  function make(text, state) {
    const tex = canvasTex(1024, 72, (x, w, h) => drawStrip(x, w, h, text, state));
    const mat = new MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: true });
    const m = new Mesh(geo, mat);
    desk.add(m);
    return { m, tex, mat, text, state, goal: 0, gone: false, life: 1, z: 0 };
  }

  stage.onFrame((dt) => {
    const k = reduceMotion ? 1 : Math.min(1, dt * 7);
    strips.forEach((s, key) => {
      if (s.gone) {
        s.life -= dt * (reduceMotion ? 10 : 1.6);
        s.m.position.z += dt * 1.5;
        s.m.position.x += dt * 2.2;
        s.mat.opacity = Math.max(0, s.life);
        if (s.life <= 0) { desk.remove(s.m); s.tex.dispose(); s.mat.dispose(); strips.delete(key); }
        return;
      }
      s.m.position.y += (s.goal - s.m.position.y) * k;
      s.m.position.z += (0 - s.m.position.z) * k;
      s.m.position.x += (0 - s.m.position.x) * k;
      s.mat.opacity += (1 - s.mat.opacity) * k;
    });
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(10, (W + 1.4) / 2 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    // list: [{ key, text, state }] in order; lines no longer in the list lift off
    set(list, text) {
      const shown = list.slice(0, MAX);
      const keep = new Set(shown.map((l) => l.key));
      strips.forEach((s, key) => { if (!keep.has(key) && !s.gone) s.gone = true; });
      shown.forEach((l, i) => {
        let s = strips.get(l.key);
        if (s && s.gone) { desk.remove(s.m); s.tex.dispose(); s.mat.dispose(); strips.delete(l.key); s = null; }
        if (!s) {
          s = make(l.text, l.state);
          s.m.position.set(-1.5, yAt(i), 0.6);
          s.mat.opacity = 0;
          strips.set(l.key, s);
        } else if (s.state !== l.state || s.text !== l.text) {
          s.state = l.state;
          s.text = l.text;
          redraw(s.tex, (x, w, h) => drawStrip(x, w, h, l.text, l.state));
        }
        s.goal = yAt(i);
      });
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
