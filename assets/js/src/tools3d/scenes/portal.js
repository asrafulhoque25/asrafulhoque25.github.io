// Image converter in 3D: your pictures travel through a glowing ring. On the way
// in they carry their old format and size, on the way out the new ones, with a
// burst of light as they pass through.
import {
  Mesh, Group, BoxGeometry, TorusGeometry, CircleGeometry, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture,
  SRGBColorSpace, AdditiveBlending, BufferGeometry, BufferAttribute, Points, PointsMaterial, Color, Vector3,
} from 'three';
import { createStage, reduceMotion } from '../core/stage.js';
import { textSprite, canvasTex } from '../core/tex.js';
import { samplePhoto } from '../core/files.js';
import { bytes } from '../core/ui.js';

export const FORMAT_COL = { JPG: '#ffb01f', PNG: '#17c3a2', WEBP: '#4d6bff', AVIF: '#ff4f7b', GIF: '#a35bff', BMP: '#9aa0b4', HEIC: '#ff7a3d', SVG: '#e6b422', PDF: '#e63329' };
const RUN = 4.3; // cards travel from -RUN to +RUN
const SPEED = 1.45;
const Y = 1.55;

export default function portalScene(canvas) {
  const stage = createStage(canvas, { distance: 12, target: [0, Y, 0], yaw: -0.62, pitch: 0.16, maxPitch: 0.9 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(9, 3, 1); stage.floor.position.y = 0.01; }

  // The ring stands across the path, facing along x
  const ringMat = new MeshStandardMaterial({ color: 0x20232e, metalness: 0.7, roughness: 0.25, emissive: new Color('#4d6bff'), emissiveIntensity: 1.2 });
  const ring = new Mesh(new TorusGeometry(1.45, 0.085, 24, 120), ringMat);
  ring.rotation.y = Math.PI / 2;
  ring.position.y = Y;
  pivot.add(ring);
  const outer = new Mesh(new TorusGeometry(1.62, 0.025, 12, 120), new MeshBasicMaterial({ color: 0x8ea2ff, transparent: true, opacity: 0.35 }));
  outer.rotation.y = Math.PI / 2;
  outer.position.y = Y;
  pivot.add(outer);
  const glowTex = canvasTex(256, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.72, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.95, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  });
  glowTex.center.set(0.5, 0.5);
  const veilMat = new MeshBasicMaterial({ map: glowTex, color: new Color('#4d6bff'), transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false, side: 2 });
  const veil = new Mesh(new CircleGeometry(1.45, 64), veilMat);
  veil.rotation.y = Math.PI / 2;
  veil.position.y = Y;
  pivot.add(veil);
  // Base the ring stands on
  const base = new Mesh(new BoxGeometry(0.5, 0.08, 0.9), new MeshStandardMaterial({ color: 0x1b1d26, metalness: 0.6, roughness: 0.3 }));
  base.position.set(0, 0.04, 0);
  pivot.add(base);
  const post = new Mesh(new BoxGeometry(0.08, Y - 1.45 + 0.05, 0.08), ringMat);
  post.position.set(0, (Y - 1.45) / 2 + 0.06, 0);
  pivot.add(post);

  // Sparks when a picture passes through
  const N = 90;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const life = new Float32Array(N);
  const pGeo = new BufferGeometry();
  pGeo.setAttribute('position', new BufferAttribute(pos, 3));
  const pMat = new PointsMaterial({ size: 0.07, color: new Color('#8ea2ff'), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  const sparks = new Points(pGeo, pMat);
  pivot.add(sparks);
  let sparkT = 0;
  function burst() {
    for (let i = 0; i < N; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.45;
      pos.set([0, Y + Math.sin(a) * r, Math.cos(a) * r], i * 3);
      const s = 0.6 + Math.random() * 1.6;
      vel.set([(Math.random() - 0.3) * 1.8, Math.sin(a) * s * 0.6, Math.cos(a) * s * 0.6], i * 3);
      life[i] = 1;
    }
    sparkT = 1;
  }

  const cardsGroup = new Group();
  pivot.add(cardsGroup);
  let cards = [];
  let to = 'WEBP';
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  let flash = 0;
  const anchor = new Vector3(0, Y + 1.66, 0);
  const spot = { x: 0, y: 0 };
  tag && tag.classList.add('is-right');

  function makeCard(item, i, n) {
    const src = item.src || samplePhoto();
    const w = src.width || 640;
    const h = src.height || 420;
    const k = Math.min(1, 512 / Math.max(w, h));
    const c = document.createElement('canvas');
    c.width = Math.max(2, Math.round(w * k));
    c.height = Math.max(2, Math.round(h * k));
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    const aspect = c.height / c.width;
    const cw = aspect > 1 ? 1.75 / aspect : 1.75;
    const ch = cw * aspect;
    const edge = new MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.5, transparent: true });
    const face = new MeshStandardMaterial({ map: tex, roughness: 0.4, transparent: true });
    const mesh = new Mesh(new BoxGeometry(cw, ch, 0.04), [edge, edge, edge, edge, face, face]);
    const from = item.from || 'PNG';
    const inLabel = textSprite(`${from} · ${bytes(item.inSize || 0)}`, { size: 40, color: '#ffffff', bg: FORMAT_COL[from] || '#5a5e6c', weight: 800, height: 0.24, pad: 16 });
    const outLabel = textSprite(`${to} · ${item.outSize ? bytes(item.outSize) : '…'}`, { size: 40, color: '#ffffff', bg: FORMAT_COL[to] || '#4d6bff', weight: 800, height: 0.24, pad: 16 });
    const g = new Group();
    g.add(mesh, inLabel, outLabel);
    inLabel.position.set(0, ch / 2 + 0.26, 0.05);
    outLabel.position.copy(inLabel.position);
    cardsGroup.add(g);
    return { g, mesh, inLabel, outLabel, edge, face, tex, phase: n > 1 ? i / n : 0.15, crossed: false };
  }

  function clear() {
    cards.forEach((c) => {
      c.tex.dispose();
      c.mesh.geometry.dispose();
      c.edge.dispose();
      c.face.dispose();
      [c.inLabel, c.outLabel].forEach((s) => { s.material.map.dispose(); s.material.dispose(); });
    });
    cardsGroup.clear();
    cards = [];
  }

  const span = RUN * 2;
  stage.onFrame((dt, t) => {
    flash = Math.max(0, flash - dt * 2);
    ringMat.emissiveIntensity = 1.1 + flash * 2.4 + Math.sin(t * 2) * 0.1;
    veilMat.opacity = 0.75 + flash * 0.5;
    glowTex.rotation += dt * 0.2;
    outer.rotation.x = t * 0.3;
    cards.forEach((c) => {
      // Where the card is on its loop, from 0 to 1
      const p = reduceMotion ? 0.62 : (c.phase + (t * SPEED) / span) % 1;
      const x = -RUN + p * span;
      const bob = Math.sin(t * 1.6 + c.phase * 6) * 0.05;
      c.g.position.set(x, Y + bob, 0);
      c.g.rotation.y = -0.25 + Math.sin(p * Math.PI * 2) * 0.08;
      const fade = Math.min(1, Math.min(p, 1 - p) * 7);
      c.edge.opacity = c.face.opacity = fade;
      const past = x > 0;
      c.inLabel.visible = !past;
      c.outLabel.visible = past;
      c.inLabel.material.opacity = c.outLabel.material.opacity = fade;
      if (past && !c.crossed) { c.crossed = true; if (!reduceMotion) { burst(); flash = 1; } }
      if (!past && c.crossed && x < -1) c.crossed = false;
    });
    if (sparkT > 0) {
      sparkT = Math.max(0, sparkT - dt * 0.9);
      for (let i = 0; i < N; i++) {
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt - dt * 0.4;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      }
      pGeo.attributes.position.needsUpdate = true;
    }
    pMat.opacity = sparkT;
    if (tag) {
      stage.toScreen(anchor, spot);
      tag.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    }
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(10, 4.2 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  stage.start();

  function set({ items = [], to: target = 'WEBP', from = '', hint = 'add images to convert' } = {}) {
    to = target;
    const col = new Color(FORMAT_COL[to] || '#4d6bff');
    ringMat.emissive.copy(col);
    veilMat.color.copy(col);
    pMat.color.copy(col).lerp(new Color('#ffffff'), 0.35);
    clear();
    const list = items.length ? items.slice(0, 3) : [{ src: null, from: from || 'PNG', inSize: 2400000, outSize: null }];
    list.forEach((it, i) => cards.push(makeCard(it, i, list.length)));
    if (tag) {
      const first = items[0];
      tag.innerHTML = first
        ? `<b>${first.from} → ${to}</b><span>${bytes(items.reduce((s, it) => s + it.inSize, 0))} → ${items.every((it) => it.outSize) ? bytes(items.reduce((s, it) => s + it.outSize, 0)) : '…'}</span>`
        : `<b>${from ? `${from} ` : ''}→ ${to}</b><span>${hint}</span>`;
      tag.classList.add('is-on');
    }
  }
  set();
  return { set };
}
