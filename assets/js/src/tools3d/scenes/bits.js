// How Base64 works, in 3D: three bytes are three rows of 8 bit blocks. The same
// 24 bits then flow into four rows of 6, and each row of 6 becomes one Base64
// character. It steps through your text three bytes at a time.
import { Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial, Color, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { textSprite } from '../core/tex.js';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const BYTE_COL = ['#4d6bff', '#a35bff', '#17c3a2'].map((c) => new Color(c));
const SEXT_COL = ['#ffb01f', '#ff7a3d', '#ff4f7b', '#ff3fb4'].map((c) => new Color(c));
const DARK = new Color('#1b1d26');
const S = 0.5; // gap between bit centres
const ROW = 0.62; // gap between rows
const TOP = 2.75;

export default function bitsScene(canvas) {
  const stage = createStage(canvas, { distance: 13, target: [0, 1.75, 0], yaw: -0.38, pitch: 0.16, maxPitch: 0.9 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(7, 3, 1); stage.floor.position.y = 0.02; }

  const cache = new Map();
  const sprite = (text, opts) => {
    const key = text + JSON.stringify(opts);
    if (!cache.has(key)) cache.set(key, textSprite(text, opts));
    return cache.get(key).clone();
  };

  // A backing plate per row: 3 byte rows become 4 rows of six
  const plateGeo = new RoundedBoxGeometry(1, 0.5, 0.12, 3, 0.06);
  const plates = [0, 1, 2, 3].map(() => {
    const m = new Mesh(plateGeo, new MeshPhysicalMaterial({ color: 0x20232e, roughness: 0.25, metalness: 0.2, clearcoat: 1, emissive: 0x000000, transparent: true }));
    m.position.z = -0.26;
    pivot.add(m);
    return m;
  });

  const geo = new RoundedBoxGeometry(0.4, 0.4, 0.4, 4, 0.08);
  const bits = [];
  for (let i = 0; i < 24; i++) {
    const m = new Mesh(geo, new MeshStandardMaterial({ roughness: 0.3, metalness: 0.05 }));
    const one = sprite('1', { size: 72, color: '#ffffff', height: 0.3 });
    const zero = sprite('0', { size: 72, color: '#8a90a6', weight: 700, height: 0.28 });
    pivot.add(m, one, zero);
    bits.push({ m, one, zero, on: 0, ghost: false, col: new Color(), goal: new Vector3(), pop: 0 });
  }

  const labels = new Group();
  pivot.add(labels);
  let bytes = new Uint8Array([77, 97, 110]); // "Man"
  let group = 0;
  let phase = 0; // 0 = bytes, 1 = groups of six
  let timer = 0;
  let mix = 0;
  let shownMode = -1;
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');

  const groupBytes = () => [0, 1, 2].map((k) => (group * 3 + k < bytes.length ? bytes[group * 3 + k] : null));
  const rowY = (r) => TOP - r * ROW;

  function buildLabels(mode) {
    shownMode = mode;
    labels.clear();
    const g = groupBytes();
    const n = g.filter((v) => v !== null).length;
    if (mode === 0) {
      const head = sprite(`${n || 0} byte${n === 1 ? '' : 's'} = ${n * 8} bits`, { size: 44, color: '#c9ccd6', weight: 700, height: 0.24 });
      head.position.set(0, TOP + 0.75, 0);
      labels.add(head);
      g.forEach((b, k) => {
        const ch = b === null ? '—' : b >= 33 && b < 127 ? String.fromCharCode(b) : b === 32 ? '␣' : '·';
        const s = sprite(ch, { size: 110, color: b === null ? '#4a4e5c' : `#${BYTE_COL[k].getHexString()}`, height: 0.5 });
        s.position.set(-4 * S - 0.75, rowY(k), 0);
        labels.add(s);
        const v = sprite(b === null ? '' : `${b}`, { size: 46, color: '#c9ccd6', weight: 700, height: 0.22 });
        v.position.set(4 * S + 0.6, rowY(k), 0);
        labels.add(v);
      });
    } else {
      const chars = n === 3 ? 4 : n === 0 ? 0 : n + 1;
      const head = sprite(`4 × 6 bits = ${chars ? `${chars} character${chars === 1 ? '' : 's'}` : 'nothing'}${chars && chars < 4 ? ' + =' : ''}`, { size: 44, color: '#c9ccd6', weight: 700, height: 0.24 });
      head.position.set(0, TOP + 0.75, 0);
      labels.add(head);
      for (let k = 0; k < 4; k++) {
        let val = 0;
        for (let j = 0; j < 6; j++) val = val * 2 + (bits[k * 6 + j].on ? 1 : 0);
        const real = k < chars;
        const v = sprite(real ? `${val}` : '', { size: 46, color: '#c9ccd6', weight: 700, height: 0.22 });
        v.position.set(-3 * S - 0.55, rowY(k), 0);
        labels.add(v);
        const s = sprite(real ? ALPHA[val] : '=', { size: 110, color: real ? `#${SEXT_COL[k].getHexString()}` : '#5a5e6c', height: 0.5 });
        s.position.set(3 * S + 0.6, rowY(k), 0);
        labels.add(s);
      }
    }
  }

  function setGroup() {
    groupBytes().forEach((b, k) => {
      for (let j = 0; j < 8; j++) {
        const bit = bits[k * 8 + j];
        bit.on = b === null ? 0 : (b >> (7 - j)) & 1;
        bit.ghost = b === null;
      }
    });
    buildLabels(mix < 0.5 ? 0 : 1);
    const n = Math.max(1, Math.ceil(bytes.length / 3));
    if (tag) {
      tag.innerHTML = bytes.length
        ? `<b>Bytes ${group * 3 + 1}–${Math.min(bytes.length, group * 3 + 3)}</b><span>group ${group + 1} of ${n}</span>`
        : '<b>Empty</b><span>type some text</span>';
      tag.classList.add('is-on');
    }
  }

  const ease = (t) => t * t * (3 - 2 * t);
  stage.onFrame((dt, t) => {
    timer += dt;
    const hold = phase === 0 ? 1.9 : 2.6;
    if (!reduceMotion && timer > hold) {
      timer = 0;
      if (phase === 0) phase = 1;
      else {
        phase = 0;
        group = (group + 1) % Math.max(1, Math.ceil(bytes.length / 3));
        setGroup();
      }
    }
    mix += ((reduceMotion ? 1 : phase) - mix) * Math.min(1, dt * 2.6);
    const mode = mix < 0.5 ? 0 : 1;
    if (mode !== shownMode) buildLabels(mode);

    bits.forEach((b, i) => {
      // Each bit flows a little after the one before it, along an arc
      const local = ease(Math.min(1, Math.max(0, mix * 1.6 - (i / 23) * 0.6)));
      const bx = ((i % 8) - 3.5) * S;
      const by = rowY(Math.floor(i / 8));
      const sx = ((i % 6) - 2.5) * S;
      const sy = rowY(Math.floor(i / 6));
      const arc = Math.sin(local * Math.PI) * 0.9;
      b.pop += ((b.on ? 0.16 : -0.06) - b.pop) * Math.min(1, dt * 6);
      b.goal.set(bx + (sx - bx) * local, by + (sy - by) * local, b.pop + arc);
      b.m.position.lerp(b.goal, Math.min(1, dt * 10));
      b.col.copy(BYTE_COL[Math.floor(i / 8)]).lerp(SEXT_COL[Math.floor(i / 6)], local);
      const mat = b.m.material;
      if (b.ghost) {
        mat.color.copy(DARK);
        mat.emissive.setRGB(0, 0, 0);
      } else if (b.on) {
        mat.color.copy(b.col);
        mat.emissive.copy(b.col).multiplyScalar(0.55 + Math.sin(t * 3 + i) * 0.08);
      } else {
        mat.color.copy(DARK).lerp(b.col, 0.22);
        mat.emissive.copy(b.col).multiplyScalar(0.06);
      }
      b.one.visible = !!b.on && !b.ghost;
      b.zero.visible = !b.on && !b.ghost;
      const face = b.on ? b.one : b.zero;
      face.position.set(b.m.position.x, b.m.position.y, b.m.position.z + 0.3);
    });

    // Plates: 8 wide for bytes, 6 wide for groups of six
    const n = bytes.length ? Math.min(3, bytes.length - group * 3) : 0;
    plates.forEach((p, k) => {
      const wide = 8 * S + 0.16 + (6 * S + 0.16 - (8 * S + 0.16)) * mix;
      p.scale.set(wide, 1, 1);
      p.position.y = rowY(k);
      const show = k < 3 ? 1 - mix * 0 : mix;
      p.material.opacity = k < 3 ? 1 : mix;
      p.visible = show > 0.02;
      const col = k < 3 ? BYTE_COL[k].clone().lerp(SEXT_COL[k], mix) : SEXT_COL[3];
      const live = mix < 0.5 ? k < n : k < (n === 3 ? 4 : n ? n + 1 : 0);
      p.material.emissive.copy(col).multiplyScalar(live ? 0.16 : 0.03);
    });
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(10, 3.1 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  setGroup();
  stage.start();

  return {
    set(nextBytes) {
      bytes = nextBytes && nextBytes.length ? nextBytes : new Uint8Array([]);
      group = 0;
      phase = 0;
      timer = 0;
      mix = reduceMotion ? 1 : 0;
      setGroup();
    },
  };
}
