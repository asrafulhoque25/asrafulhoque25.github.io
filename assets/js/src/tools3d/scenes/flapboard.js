// A split-flap board, like an old station departures board. Each row shows a
// piece of text (your input, the result); tiles flip one after another when a
// character changes, so you can see exactly what the tool did.
import { Group, Mesh, BoxGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, textSprite } from '../core/tex.js';

const COLS = 14;
const TW = 0.34; // tile width
const TH = 0.5;
const GAP = 0.05;

const texCache = new Map();
function charTex(ch, fg) {
  const key = ch + fg;
  if (!texCache.has(key)) {
    texCache.set(key, canvasTex(128, 192, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#22252f');
      g.addColorStop(0.5, '#1a1c24');
      g.addColorStop(0.5, '#15171e');
      g.addColorStop(1, '#1d2029');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(0,0,0,.55)';
      x.fillRect(0, h / 2 - 2, w, 4);
      x.fillStyle = fg;
      let size = 118;
      x.font = `800 ${size}px Inter, "Noto Sans Bengali", system-ui, sans-serif`;
      while (x.measureText(ch).width > w - 14 && size > 40) { size -= 6; x.font = `800 ${size}px Inter, system-ui, sans-serif`; }
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(ch, w / 2, h / 2 + 6);
    }));
  }
  return texCache.get(key);
}

export default function flapScene(canvas) {
  const stage = createStage(canvas, { distance: 11, target: [0, 1.9, 0], yaw: -0.3, pitch: 0.1, maxPitch: 0.6 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(7, 2.6, 1); stage.floor.position.y = 0.01; }

  const frameMat = new MeshStandardMaterial({ color: 0x0f1015, metalness: 0.5, roughness: 0.4 });
  const board = new Group();
  pivot.add(board);
  const frame = new Mesh(new RoundedBoxGeometry(1, 1, 0.3, 4, 0.08), frameMat);
  frame.position.z = -0.2;
  board.add(frame);
  const legs = [-1, 1].map((s) => { const m = new Mesh(new BoxGeometry(0.12, 1, 0.12), frameMat); board.add(m); return { m, s }; });

  let rows = [];
  const labels = new Group();
  board.add(labels);
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  function build(n) {
    rows.forEach((r) => r.tiles.forEach((t) => { board.remove(t.m); t.m.geometry.dispose(); t.m.material.dispose(); }));
    rows = [];
    const width = COLS * (TW + GAP) + 0.9;
    const height = n * (TH + 0.22) + 0.5;
    frame.scale.set(width + 0.3, height, 1);
    board.position.y = 0.9 + height / 2;
    legs.forEach(({ m, s }) => { m.scale.y = 0.9; m.position.set(s * (width / 2 - 0.3), -height / 2 - 0.45, -0.2); });
    for (let r = 0; r < n; r++) {
      const y = height / 2 - 0.45 - r * (TH + 0.22);
      const tiles = [];
      for (let c = 0; c < COLS; c++) {
        const m = new Mesh(new BoxGeometry(TW, TH, 0.06), new MeshBasicMaterial({ map: charTex(' ', '#fff') }));
        m.position.set(-width / 2 + 0.75 + c * (TW + GAP) + TW / 2, y, 0);
        board.add(m);
        tiles.push({ m, ch: ' ', fg: '#fff', next: null, t: 1, delay: 0 });
      }
      rows.push({ y, tiles });
    }
    stage.frame({ target: [0, board.position.y, 0] });
  }

  stage.onFrame((dt) => {
    rows.forEach((row) => row.tiles.forEach((t) => {
      if (t.next === null) return;
      if (t.delay > 0) { t.delay -= dt; return; }
      t.t += dt * (reduceMotion ? 100 : 7);
      // Flip round the middle line; swap the face half way through
      const a = Math.min(1, t.t) * Math.PI;
      if (t.t >= 0.5 && t.ch !== t.next.ch) { t.ch = t.next.ch; t.fg = t.next.fg; t.m.material.map = charTex(t.ch, t.fg); }
      t.m.rotation.x = t.t >= 1 ? 0 : a > Math.PI / 2 ? a - Math.PI : a;
      if (t.t >= 1) { t.next = null; t.m.rotation.x = 0; }
    }));
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(9.5, (COLS * (TW + GAP) + 1.4) / 2 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  return {
    // list: [{ label, text, color }]
    set(list, text) {
      if (list.length !== rows.length) build(list.length);
      labels.children.forEach((s) => { s.material.map.dispose(); s.material.dispose(); });
      labels.clear();
      let wave = 0;
      list.forEach((item, r) => {
        const chars = [...String(item.text ?? '')];
        const shown = chars.length > COLS ? [...chars.slice(0, COLS - 1), '…'] : chars;
        rows[r].tiles.forEach((t, c) => {
          const ch = shown[c] ?? ' ';
          const fg = item.color || '#f4f2ee';
          if (ch !== t.ch || fg !== t.fg) {
            t.next = { ch: ch === ' ' ? ' ' : ch, fg };
            t.t = 0;
            t.delay = reduceMotion ? 0 : wave * 0.025;
            wave += 1;
          }
        });
        const lab = textSprite(item.label, { size: 34, color: item.color || '#9aa0b4', weight: 800, height: 0.17 });
        const first = rows[r].tiles[0].m.position;
        lab.position.set(first.x - TW / 2 + lab.scale.x / 2, rows[r].y + TH / 2 + 0.11, 0.05);
        labels.add(lab);
      });
      if (tag) { tag.innerHTML = text; tag.classList.add('is-on'); }
    },
  };
}
