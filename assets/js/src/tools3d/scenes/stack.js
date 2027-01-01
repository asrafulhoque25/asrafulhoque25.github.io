// Merge PDF in 3D: each file is a stack of paper, one sheet per page (up to a
// point). The stacks fly together, in your order, into one stack with a clip.
import { Mesh, Group, BoxGeometry, TorusGeometry, MeshStandardMaterial, Color, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createStage, reduceMotion } from '../core/stage.js';
import { canvasTex, redraw } from '../core/tex.js';

const COLS = ['#4d6bff', '#ff4f7b', '#17c3a2', '#ffb01f', '#a35bff', '#ff7a3d'];
const PW = 1.3;
const PD = 1.84; // A4 shape, lying flat
const T = 0.03; // one sheet
const GAP = 0.01;
const MAX_SHEETS = 12;
const MAX_FILES = 6;
const SAMPLE = [{ name: 'report.pdf', pages: 6 }, { name: 'invoice.pdf', pages: 2 }, { name: 'scan.jpg', pages: 1, image: true }];

function drawPage(x, w, h, { title, sub, col, image, merged }) {
  x.fillStyle = '#fbfaf7';
  x.fillRect(0, 0, w, h);
  x.fillStyle = col;
  x.fillRect(0, 0, w, merged ? 70 : 56);
  x.fillStyle = '#fff';
  x.font = `800 ${merged ? 30 : 26}px Inter, system-ui, sans-serif`;
  x.textBaseline = 'middle';
  let name = title;
  while (x.measureText(name).width > w - 36 && name.length > 4) name = `${name.slice(0, -2)}…`;
  x.fillText(name, 18, merged ? 36 : 29);
  if (image) {
    x.fillStyle = '#ffd29a';
    x.fillRect(22, 70, w - 44, h * 0.42);
    x.fillStyle = '#ff7a3d';
    x.beginPath();
    x.arc(w * 0.66, 70 + h * 0.16, 22, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = '#4a2f9e';
    x.beginPath();
    x.moveTo(22, 70 + h * 0.42);
    x.lineTo(w * 0.38, 70 + h * 0.2);
    x.lineTo(w * 0.6, 70 + h * 0.34);
    x.lineTo(w - 22, 70 + h * 0.24);
    x.lineTo(w - 22, 70 + h * 0.42);
    x.fill();
  } else {
    x.fillStyle = '#d9d6cf';
    for (let i = 0; i < 9; i++) x.fillRect(22, 84 + i * 22, (w - 44) * (i % 3 === 2 ? 0.6 : 1), 8);
  }
  x.fillStyle = '#1a1c24';
  x.font = `800 ${merged ? 58 : 50}px Inter, system-ui, sans-serif`;
  x.fillText(sub, 20, h - 40);
}

export default function stackScene(canvas) {
  const stage = createStage(canvas, { distance: 11, target: [0, 0.3, 0.1], yaw: -0.36, pitch: 0.72, minPitch: 0.3, maxPitch: 1.3 });
  const { pivot } = stage;
  if (stage.floor) { stage.floor.scale.set(8, 5, 1); stage.floor.position.y = 0.002; }

  const sheetGeo = new RoundedBoxGeometry(PW, T, PD, 2, 0.008);
  const paperMat = new MeshStandardMaterial({ color: 0xf1efe9, roughness: 0.75 });
  const root = new Group();
  pivot.add(root);

  // The merged cover sheet and the clip, shown once the stacks come together
  const coverTex = canvasTex(360, 508, () => {});
  const coverMat = new MeshStandardMaterial({ map: coverTex, roughness: 0.6, transparent: true, opacity: 0 });
  const cover = new Mesh(new BoxGeometry(PW, T * 0.6, PD), [paperMat, paperMat, coverMat, paperMat, paperMat, paperMat]);
  pivot.add(cover);
  const clip = new Group();
  const clipMat = new MeshStandardMaterial({ color: 0x15161c, metalness: 0.6, roughness: 0.3 });
  const wire = new MeshStandardMaterial({ color: 0xd9dce6, metalness: 1, roughness: 0.2 });
  const jaw = new Mesh(new RoundedBoxGeometry(0.5, 0.1, 0.22, 2, 0.03), clipMat);
  clip.add(jaw);
  [-0.16, 0.16].forEach((x) => {
    const loop = new Mesh(new TorusGeometry(0.12, 0.014, 8, 24, Math.PI), wire);
    loop.position.set(x, 0.05, -0.05);
    loop.rotation.set(-0.5, 0, 0);
    clip.add(loop);
  });
  pivot.add(clip);

  let stacks = [];
  let total = 0;
  let mode = 0; // 0 spread, 1 merged
  let mix = 0;
  let timer = 0;
  let celebrate = 0;
  let sample = true;
  const tag = canvas.parentElement.querySelector('.t3-stage__tag');
  const anchor = new Vector3();
  const spot = { x: 0, y: 0 };

  function clear() {
    stacks.forEach((s) => { s.topTex.dispose(); s.topMat.dispose(); s.sideMat.dispose(); });
    root.clear();
    stacks = [];
  }

  let cols = 1;
  let lastAspect = 1;
  function build(files) {
    clear();
    const shown = files.slice(0, MAX_FILES);
    const n = shown.length;
    const perRow = n > 3 ? Math.ceil(n / 2) : n;
    cols = Math.max(1, perRow);
    refit();
    total = files.reduce((s, f) => s + f.pages, 0);
    const mergedSheets = [];
    shown.forEach((f, i) => {
      const col = COLS[i % COLS.length];
      const count = Math.max(1, Math.min(MAX_SHEETS, f.pages));
      const topTex = canvasTex(360, 508, (x, w, h) => drawPage(x, w, h, { title: f.name, sub: `${f.pages} page${f.pages === 1 ? '' : 's'}`, col, image: f.image }));
      const topMat = new MeshStandardMaterial({ map: topTex, roughness: 0.6 });
      const sideMat = new MeshStandardMaterial({ color: new Color(col).lerp(new Color('#f1efe9'), 0.55), roughness: 0.7 });
      const r = Math.floor(i / perRow);
      const c = i % perRow;
      const rowN = r === 0 ? perRow : n - perRow;
      const home = new Vector3((c - (rowN - 1) / 2) * (PW + 0.42), 0, n > 3 ? (r - 0.5) * (PD + 0.4) : 0);
      const sheets = [];
      for (let k = 0; k < count; k++) {
        const top = k === count - 1;
        const m = new Mesh(sheetGeo, top ? [paperMat, paperMat, topMat, paperMat, paperMat, paperMat] : k % 2 ? sideMat : paperMat);
        root.add(m);
        sheets.push({ m, k, rot: (Math.random() - 0.5) * 0.06 });
        mergedSheets.push({ file: i, k, count });
      }
      stacks.push({ f, home, sheets, topTex, topMat, sideMat, count, order: i });
    });
    // In the merged stack, file 1 sits on top, because it comes first
    const totalSheets = mergedSheets.length;
    let level = totalSheets;
    stacks.forEach((s) => {
      s.mergedBase = level - s.count; // bottom level of this file's sheets
      level -= s.count;
    });
    redraw(coverTex, (x, w, h) => drawPage(x, w, h, { title: 'merged.pdf', sub: `${total} page${total === 1 ? '' : 's'}`, col: '#1a1c24', merged: true }));
    root.userData.height = totalSheets * (T + GAP);
    updateTag();
  }

  function updateTag() {
    if (!tag) return;
    const more = stacks.length && stacks[0] && total;
    tag.innerHTML = sample
      ? '<b>Sample</b><span>add PDFs or images</span>'
      : `<b>${total} page${total === 1 ? '' : 's'}</b><span>from ${stacks.length}${stacks.length >= MAX_FILES ? '+' : ''} file${stacks.length === 1 ? '' : 's'}</span>`;
    tag.classList.toggle('is-on', !!more || sample);
    tag.classList.remove('is-right');
  }

  const ease = (t) => t * t * (3 - 2 * t);
  stage.onFrame((dt, t) => {
    timer += dt;
    celebrate = Math.max(0, celebrate - dt * 0.25);
    if (!reduceMotion && celebrate <= 0 && stacks.length > 1) {
      const hold = mode === 0 ? 2.6 : 3.4;
      if (timer > hold) { mode = 1 - mode; timer = 0; }
    }
    if (stacks.length < 2) mode = 0;
    if (celebrate > 0) mode = 1;
    if (reduceMotion) mix = stacks.length > 1 ? 1 : 0;
    else mix += (mode - mix) * Math.min(1, dt * 2.2);
    const H = root.userData.height || 0;

    stacks.forEach((s, i) => {
      // Later files start moving a little later
      const local = ease(Math.min(1, Math.max(0, mix * 1.5 - i * (0.5 / Math.max(1, stacks.length - 1)))));
      s.sheets.forEach((sh) => {
        const spreadY = T / 2 + sh.k * (T + GAP);
        const mergedY = T / 2 + (s.mergedBase + sh.k) * (T + GAP);
        const arc = Math.sin(local * Math.PI) * (0.9 + i * 0.12);
        sh.m.position.set(
          s.home.x * (1 - local),
          spreadY + (mergedY - spreadY) * local + arc,
          s.home.z * (1 - local),
        );
        sh.m.rotation.y = sh.rot * (1 - local) + Math.sin(local * Math.PI) * 0.25;
      });
    });

    const show = stacks.length > 1 ? Math.max(0, (mix - 0.85) / 0.15) : 0;
    cover.position.set(0, H + T * 0.3 + 0.002, 0);
    coverMat.opacity = show;
    cover.visible = show > 0.01;
    clip.visible = show > 0.01;
    clip.position.set(0, H + 0.02 + (1 - show) * 0.6, -PD / 2 + 0.08);
    clip.scale.setScalar(Math.max(0.001, show) * (1 + celebrate * 0.15 * Math.sin(t * 8)));

    if (tag) {
      // Point at the left edge of the first stack, or of the merged stack
      anchor.set(-PW / 2, H * mix + 0.1, 0);
      if (mix < 0.5 && stacks.length) {
        const first = stacks[0];
        anchor.set(first.home.x - PW / 2, first.count * (T + GAP), first.home.z);
      }
      stage.toScreen(anchor, spot);
      tag.style.transform = `translate(${spot.x}px, ${spot.y}px)`;
    }
  });
  // Frame the camera on the stacks that are actually shown, so one file fills the stage
  function refit() {
    const half = (cols * (PW + 0.42)) / 2 + 0.5;
    stage.frame({ distance: Math.min(22, Math.max(5.6, half / (Math.tan((15 * Math.PI) / 180) * lastAspect), cols > 1 ? 7.5 : 5.6)) });
  }
  stage.onResize((w, h, aspect) => { lastAspect = aspect; refit(); });
  build(SAMPLE);
  stage.start();

  return {
    set(files) {
      sample = !files || !files.length;
      build(sample ? SAMPLE : files);
      mode = 0;
      mix = 0;
      timer = 0;
    },
    done(pages) {
      total = pages;
      redraw(coverTex, (x, w, h) => drawPage(x, w, h, { title: 'merged.pdf', sub: `${pages} page${pages === 1 ? '' : 's'}`, col: '#17c3a2', merged: true }));
      celebrate = 1;
      timer = 0;
    },
  };
}
