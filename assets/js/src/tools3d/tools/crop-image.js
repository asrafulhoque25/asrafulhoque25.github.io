// Crop image: drag the box or its corners, pick a shape (1:1, 16:9, 4:5...),
// type exact pixels, and download. The 3D print shows the cropped picture with
// the whole original faintly behind it.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, loadImage, encode, baseName, MIME, EXT, samplePhoto } from '../core/files.js';

const root = $('[data-crop]');
const view = $('[data-view]', root);
const ctx = view.getContext('2d');
let scene = null;
let img = samplePhoto(1600, 1050);
let W = img.width;
let H = img.height;
let file = null;
let ratio = 0; // 0 = free
let box = { x: 200, y: 100, w: 1200, h: 850 };
let scale = 1;

function fitView() {
  const maxW = view.parentElement.clientWidth || 560;
  scale = Math.min(maxW / W, 420 / H);
  view.width = Math.round(W * scale);
  view.height = Math.round(H * scale);
}
function clamp() {
  box.w = Math.max(8, Math.min(W, box.w));
  box.h = Math.max(8, Math.min(H, box.h));
  if (ratio) { box.h = box.w / ratio; if (box.h > H) { box.h = H; box.w = H * ratio; } }
  box.x = Math.max(0, Math.min(W - box.w, box.x));
  box.y = Math.max(0, Math.min(H - box.h, box.y));
}
function draw() {
  ctx.clearRect(0, 0, view.width, view.height);
  ctx.drawImage(img, 0, 0, view.width, view.height);
  const b = { x: box.x * scale, y: box.y * scale, w: box.w * scale, h: box.h * scale };
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.fillRect(0, 0, view.width, b.y);
  ctx.fillRect(0, b.y + b.h, view.width, view.height - b.y - b.h);
  ctx.fillRect(0, b.y, b.x, b.h);
  ctx.fillRect(b.x + b.w, b.y, view.width - b.x - b.w, b.h);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x, b.y, b.w, b.h);
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(b.x + (b.w * i) / 3, b.y); ctx.lineTo(b.x + (b.w * i) / 3, b.y + b.h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.x, b.y + (b.h * i) / 3); ctx.lineTo(b.x + b.w, b.y + (b.h * i) / 3); ctx.stroke();
  }
  ctx.fillStyle = '#4d6bff';
  corners(b).forEach(([cx, cy]) => { ctx.fillRect(cx - 7, cy - 7, 14, 14); });
}
const corners = (b) => [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]];
let timer = 0;
function update() {
  clamp();
  draw();
  ['x', 'y', 'w', 'h'].forEach((k) => { const inp = $(`[data-n="${k}"]`, root); if (document.activeElement !== inp) inp.value = Math.round(box[k]); });
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (!scene) return;
    const c = cropCanvas(Math.min(1, 900 / Math.max(box.w, box.h)));
    scene.set({ src: img, ow: W, oh: H, w: Math.round(box.w), h: Math.round(box.h), result: c });
  }, 60);
  $('[data-size]', root).textContent = `${Math.round(box.w)} × ${Math.round(box.h)} px`;
}
function cropCanvas(k = 1) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(box.w * k));
  c.height = Math.max(1, Math.round(box.h * k));
  const x = c.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(img, box.x, box.y, box.w, box.h, 0, 0, c.width, c.height);
  return c;
}

// Dragging: inside the box moves it, near a corner resizes from the far corner
let drag = null;
view.addEventListener('pointerdown', (e) => {
  const r = view.getBoundingClientRect();
  const px = (e.clientX - r.left) / scale * (view.width / r.width);
  const py = (e.clientY - r.top) / scale * (view.height / r.height);
  const hit = 18 / scale;
  const cs = corners(box);
  const ci = cs.findIndex(([cx, cy]) => Math.abs(cx - px) < hit && Math.abs(cy - py) < hit);
  if (ci >= 0) drag = { mode: 'size', ci, ax: ci % 2 ? box.x : box.x + box.w, ay: ci < 2 ? box.y + box.h : box.y };
  else if (px > box.x && px < box.x + box.w && py > box.y && py < box.y + box.h) drag = { mode: 'move', dx: px - box.x, dy: py - box.y };
  else drag = { mode: 'size', ci: 3, ax: px, ay: py };
  view.setPointerCapture(e.pointerId);
});
view.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const r = view.getBoundingClientRect();
  const px = Math.max(0, Math.min(W, (e.clientX - r.left) / scale * (view.width / r.width)));
  const py = Math.max(0, Math.min(H, (e.clientY - r.top) / scale * (view.height / r.height)));
  if (drag.mode === 'move') { box.x = px - drag.dx; box.y = py - drag.dy; } else {
    let w = Math.abs(px - drag.ax);
    let h = Math.abs(py - drag.ay);
    if (ratio) h = w / ratio;
    box = { x: px < drag.ax ? drag.ax - w : drag.ax, y: py < drag.ay ? drag.ay - h : drag.ay, w, h };
  }
  update();
});
view.addEventListener('pointerup', () => { drag = null; });
$$('[data-n]', root).forEach((inp) => inp.addEventListener('input', () => { const v = +inp.value; if (Number.isFinite(v)) { box[inp.dataset.n] = v; if (ratio && inp.dataset.n === 'h') box.w = v * ratio; update(); } }));
$$('[data-ratio]', root).forEach((b) => b.addEventListener('click', () => {
  $$('[data-ratio]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const [a, c] = b.dataset.ratio.split(':').map(Number);
  ratio = c ? a / c : 0;
  if (ratio) { const w = Math.min(W, H * ratio) * 0.9; box = { x: (W - w) / 2, y: (H - w / ratio) / 2, w, h: w / ratio }; }
  update();
}));
async function open(files) {
  const f = files.find((x) => /^image\//.test(x.type));
  if (!f) { toast('Add a JPG, PNG, WebP or GIF image.'); return; }
  const r = await loadImage(f);
  img = r.img; W = r.w; H = r.h; file = f;
  box = { x: W * 0.1, y: H * 0.1, w: W * 0.8, h: H * 0.8 };
  $('[data-name]', root).textContent = `${f.name} · ${W} × ${H} · ${bytes(f.size)}`;
  fitView();
  update();
}
dropZone($('.t3-drop', root), $('[data-file]', root), open);
$('[data-save]', root).addEventListener('click', async () => {
  const fmt = $('[data-fmt]', root).value;
  const type = fmt === 'same' && file && EXT[file.type] ? file.type : MIME[fmt === 'same' ? 'png' : fmt];
  const blob = await encode(cropCanvas(1), type, 0.92);
  download(blob, `${file ? baseName(file.name) : 'photo'}-cropped.${EXT[type]}`);
});
window.addEventListener('resize', () => { fitView(); draw(); });
fitView();
update();
mountScene($('[data-stage]'), () => import('../scenes/frame.js'), (s) => { scene = s; update(); });
reveals();
