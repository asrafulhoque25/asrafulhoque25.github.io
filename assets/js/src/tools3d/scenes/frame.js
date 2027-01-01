// Image resizer in 3D: your photo as a print standing on the floor, with the
// original size as a faint ghost behind it, measuring lines for width and
// height, and glowing corner handles. The print changes shape as you resize.
import { Mesh, Group, BoxGeometry, PlaneGeometry, SphereGeometry, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, Vector3, Color } from 'three';
import { createStage, reduceMotion } from '../core/stage.js';
import { textSprite } from '../core/tex.js';
import { drawResized, samplePhoto } from '../core/files.js';

const BASE = 0.32; // bottom edge of the print, above the floor
const BIG = 3.2; // the larger picture's longest side, in scene units
const ACCENT = new Color('#4d6bff');

export default function frameScene(canvas) {
  const stage = createStage(canvas, { distance: 10, target: [0, 1.9, 0], yaw: -0.32, pitch: 0.14, maxPitch: 0.8 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(5, 2.4, 1); stage.floor.position.y = 0.01; }

  // The print: a thin box, the picture on the front
  const previewCanvas = document.createElement('canvas');
  const tex = new CanvasTexture(previewCanvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  const paper = new MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.6 });
  const face = new MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0 });
  const back = new MeshStandardMaterial({ color: 0x2a2c36, roughness: 0.7 });
  const print = new Mesh(new BoxGeometry(1, 1, 0.05), [paper, paper, paper, paper, face, back]);
  pivot.add(print);

  // The original size, as a faint ghost a little behind
  const ghostCanvas = document.createElement('canvas');
  const ghostTex = new CanvasTexture(ghostCanvas);
  ghostTex.colorSpace = SRGBColorSpace;
  const ghost = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: ghostTex, transparent: true, opacity: 0.16, depthWrite: false }));
  ghost.position.z = -0.5;
  pivot.add(ghost);
  const edgeMat = new MeshBasicMaterial({ color: 0x8ea2ff, transparent: true, opacity: 0.55 });
  const edges = [0, 1, 2, 3].map(() => { const m = new Mesh(new BoxGeometry(1, 1, 1), edgeMat); pivot.add(m); return m; });

  // Measuring lines under and beside the print
  const lineMat = new MeshBasicMaterial({ color: ACCENT });
  const mk = () => { const m = new Mesh(new BoxGeometry(1, 1, 1), lineMat); pivot.add(m); return m; };
  const wLine = mk();
  const wEnds = [mk(), mk()];
  const hLine = mk();
  const hEnds = [mk(), mk()];
  const labels = new Group();
  pivot.add(labels);
  let wLabel = null;
  let hLabel = null;
  let gLabel = null;

  // Corner handles
  const handleMat = new MeshStandardMaterial({ color: 0xffffff, emissive: ACCENT, emissiveIntensity: 1.1, roughness: 0.3 });
  const handles = [0, 1, 2, 3].map(() => { const m = new Mesh(new SphereGeometry(0.075, 20, 14), handleMat); pivot.add(m); return m; });

  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  tag && tag.classList.add('is-right');
  const anchor = new Vector3();
  const spot = { x: 0, y: 0 };

  let src = samplePhoto(1600, 1050);
  let ow = src.width;
  let oh = src.height;
  let tw = 1080;
  let th = 1080;
  let fit = 'cover';
  let bg = '#ffffff';
  let result = null; // a finished picture to show on the print (crop, watermark...)
  let spin = 0; // turn still to play, in radians
  let flipX = 1;
  let flipY = 1;
  const cur = { w: 1, h: 1, gw: 1, gh: 1 };
  const goal = { w: 1, h: 1, gw: 1, gh: 1 };
  let pulse = 0;

  function paint() {
    // Preview of the result, at most 1024 px on its longest side
    const k = Math.min(1, 1024 / Math.max(tw, th));
    const pw = Math.max(2, Math.round(tw * k));
    const ph = Math.max(2, Math.round(th * k));
    const out = result ? drawResized(result, result.width, result.height, pw, ph, { fit: 'stretch' }) : drawResized(src, ow, oh, pw, ph, { fit, bg: fit === 'contain' ? bg : null });
    previewCanvas.width = pw;
    previewCanvas.height = ph;
    previewCanvas.getContext('2d').drawImage(out, 0, 0);
    tex.needsUpdate = true;
    const gk = Math.min(1, 512 / Math.max(ow, oh));
    ghostCanvas.width = Math.max(2, Math.round(ow * gk));
    ghostCanvas.height = Math.max(2, Math.round(oh * gk));
    ghostCanvas.getContext('2d').drawImage(src, 0, 0, ghostCanvas.width, ghostCanvas.height);
    ghostTex.needsUpdate = true;

    // Sizes in the scene: the bigger picture gets BIG, the other is scaled by
    // the square root of the ratio, so a tiny result is still easy to see
    const tMax = Math.max(tw, th);
    const oMax = Math.max(ow, oh);
    const tSide = tMax >= oMax ? BIG : BIG * Math.sqrt(tMax / oMax);
    const oSide = oMax >= tMax ? BIG : BIG * Math.sqrt(oMax / tMax);
    goal.w = (tw / tMax) * tSide;
    goal.h = (th / tMax) * tSide;
    goal.gw = (ow / oMax) * oSide;
    goal.gh = (oh / oMax) * oSide;
    if (reduceMotion) Object.assign(cur, goal);

    labels.children.forEach((c) => { c.material.map.dispose(); c.material.dispose(); });
    labels.clear();
    wLabel = textSprite(`${tw.toLocaleString('en-US')} px`, { size: 46, color: '#8ea2ff', weight: 800, height: 0.24 });
    hLabel = textSprite(`${th.toLocaleString('en-US')} px`, { size: 46, color: '#8ea2ff', weight: 800, height: 0.24 });
    gLabel = textSprite(`Original ${ow.toLocaleString('en-US')} × ${oh.toLocaleString('en-US')}`, { size: 36, color: '#9aa0b4', weight: 700, height: 0.17 });
    labels.add(wLabel, hLabel, gLabel);
    pulse = 1;
    stage.frame({ target: [0, BASE + Math.max(goal.h, goal.gh) / 2 + 0.05, 0] });
    if (tag) {
      tag.innerHTML = `<b>${tw.toLocaleString('en-US')} × ${th.toLocaleString('en-US')}</b><span>was ${ow.toLocaleString('en-US')} × ${oh.toLocaleString('en-US')}</span>`;
      tag.classList.add('is-on');
    }
  }

  const bar = (m, x, y, z, sx, sy, sz) => { m.position.set(x, y, z); m.scale.set(sx, sy, sz); };
  stage.onFrame((dt, t) => {
    const k = Math.min(1, dt * 5);
    cur.w += (goal.w - cur.w) * k;
    cur.h += (goal.h - cur.h) * k;
    cur.gw += (goal.gw - cur.gw) * k;
    cur.gh += (goal.gh - cur.gh) * k;
    pulse = Math.max(0, pulse - dt * 1.4);

    const y = BASE + cur.h / 2;
    spin *= reduceMotion ? 0 : Math.exp(-dt * 5);
    flipX += (1 - flipX) * (reduceMotion ? 1 : Math.min(1, dt * 5));
    flipY += (1 - flipY) * (reduceMotion ? 1 : Math.min(1, dt * 5));
    print.scale.set(cur.w * flipX, cur.h * flipY, 1);
    print.position.set(0, y, 0);
    print.rotation.x = -0.02;
    print.rotation.z = spin;

    ghost.scale.set(cur.gw, cur.gh, 1);
    ghost.position.set(0, BASE + cur.gh / 2, -0.5);
    const gy = BASE + cur.gh / 2;
    const e = 0.018;
    bar(edges[0], 0, BASE + cur.gh, -0.5, cur.gw + e, e, e);
    bar(edges[1], 0, BASE, -0.5, cur.gw + e, e, e);
    bar(edges[2], -cur.gw / 2, gy, -0.5, e, cur.gh, e);
    bar(edges[3], cur.gw / 2, gy, -0.5, e, cur.gh, e);
    if (gLabel) gLabel.position.set(-cur.gw / 2 + gLabel.scale.x / 2, BASE + cur.gh + 0.16, -0.5);

    // Width line just in front of the floor, height line on the right
    const lw = 0.02;
    bar(wLine, 0, BASE - 0.16, 0.2, cur.w, lw, lw);
    bar(wEnds[0], -cur.w / 2, BASE - 0.16, 0.2, lw, 0.16, lw);
    bar(wEnds[1], cur.w / 2, BASE - 0.16, 0.2, lw, 0.16, lw);
    const hx = Math.max(cur.w, cur.gw) / 2 + 0.28;
    bar(hLine, hx, y, 0.05, lw, cur.h, lw);
    bar(hEnds[0], hx, BASE, 0.05, 0.16, lw, lw);
    bar(hEnds[1], hx, BASE + cur.h, 0.05, 0.16, lw, lw);
    if (wLabel) wLabel.position.set(0, BASE - 0.38, 0.2);
    if (hLabel) hLabel.position.set(hx + hLabel.scale.x / 2 + 0.1, y, 0.05);

    const hs = 1 + pulse * 0.8 + Math.sin(t * 3) * 0.08;
    handles.forEach((m, i) => {
      m.position.set((i % 2 ? 1 : -1) * cur.w / 2, BASE + (i < 2 ? cur.h : 0), 0.04);
      m.scale.setScalar(hs);
    });
    handleMat.emissiveIntensity = 0.9 + pulse * 1.5;

    if (tag) {
      anchor.set(cur.w / 2, BASE + cur.h, 0.05);
      stage.toScreen(anchor, spot);
      tag.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    }
  });
  stage.onResize((w, h, aspect) => stage.frame({ distance: Math.max(8.6, 2.75 / (Math.tan((15 * Math.PI) / 180) * aspect)) }));
  paint();
  stage.start();

  return {
    set(o) {
      if (o.src) { src = o.src; ow = o.ow; oh = o.oh; }
      if (o.src === null) { src = samplePhoto(1600, 1050); ow = src.width; oh = src.height; }
      tw = Math.max(1, Math.round(o.w || tw));
      th = Math.max(1, Math.round(o.h || th));
      fit = o.fit || fit;
      bg = o.bg || bg;
      if (o.result !== undefined) result = o.result;
      if (o.turn) spin += (o.turn * Math.PI) / 180; // the print turns into its new position
      if (o.flip === 'h') flipX = -1;
      if (o.flip === 'v') flipY = -1;
      paint();
    },
  };
}
