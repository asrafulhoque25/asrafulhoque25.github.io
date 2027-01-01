// A paint fan deck: one chip per colour, pinned at the bottom and fanned out.
// Chips swing into place and change colour smoothly as the palette changes,
// each with its hex code printed at the bottom.
import { Group, Mesh, CylinderGeometry, MeshStandardMaterial, Color } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const MAX = 10;
const L = 3.0; // chip length

function drawChip(x, w, h, hex, label) {
  x.fillStyle = hex;
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#fbfaf7';
  x.fillRect(0, h * 0.8, w, h * 0.2);
  x.fillStyle = '#15171f';
  x.font = '800 40px Inter, system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(hex.toUpperCase(), w / 2, h * 0.87);
  x.fillStyle = '#6b6f7e';
  x.font = '600 26px Inter, system-ui, sans-serif';
  x.fillText(label || '', w / 2, h * 0.94);
}

export default function swatchScene(canvas) {
  const stage = createStage(canvas, { distance: 10, target: [0, 2.0, 0], yaw: -0.2, pitch: 0.2, maxPitch: 0.9 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(6, 2.6, 1); stage.floor.position.y = 0.01; }
  const deck = new Group();
  deck.position.set(0, 0.5, 0);
  pivot.add(deck);
  const pin = new Mesh(new CylinderGeometry(0.12, 0.12, 0.9, 24), new MeshStandardMaterial({ color: 0xd9dce6, metalness: 1, roughness: 0.2 }));
  pin.rotation.x = Math.PI / 2;
  pin.position.set(0, 0.25, 0);
  deck.add(pin);
  const geo = new RoundedBoxGeometry(0.78, L, 0.03, 2, 0.02);
  geo.translate(0, L / 2, 0); // turn round the bottom end
  const chips = [];
  for (let i = 0; i < MAX; i++) {
    const tex = canvasTex(256, 1024, (x, w, h) => drawChip(x, w, h, '#888888', ''));
    const m = new Mesh(geo, new MeshStandardMaterial({ map: tex, roughness: 0.5 }));
    m.position.set(0, 0.25, -0.35 + i * 0.07);
    deck.add(m);
    chips.push({ m, tex, ang: 0, goal: 0, hex: '', on: false });
  }
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  stage.onFrame((dt, t) => {
    const k = reduceMotion ? 1 : Math.min(1, dt * 5);
    chips.forEach((c, i) => {
      c.ang += (c.goal - c.ang) * k;
      c.m.rotation.z = c.ang + (reduceMotion ? 0 : Math.sin(t * 1.2 + i) * 0.004);
      const s = c.m.scale.x + ((c.on ? 1 : 0.001) - c.m.scale.x) * k;
      c.m.scale.set(s, s, 1);
      c.m.visible = s > 0.01;
    });
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(9, 3.3 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    // list: [{ hex, label }]
    set(list, text) {
      const n = Math.min(MAX, list.length);
      const spread = Math.min(1.9, 0.22 * (n - 1));
      chips.forEach((c, i) => {
        c.on = i < n;
        if (!c.on) return;
        const item = list[i];
        c.goal = n === 1 ? 0 : spread / 2 - (i / (n - 1)) * spread;
        if (item.hex !== c.hex || item.label !== c.label) {
          c.hex = item.hex;
          c.label = item.label;
          redraw(c.tex, (x, w, h) => drawChip(x, w, h, item.hex, item.label));
          if (!reduceMotion) c.ang += (i % 2 ? 0.06 : -0.06); // a small wobble when it changes
        }
      });
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
void Color;
