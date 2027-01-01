// Image colour picker: click anywhere on a photo to get the colour, and get
// the main colours of the whole image as a palette. The 3D fan deck shows them.
import { $, reveals, mountScene, copyText, toast } from '../core/ui.js';
import { dropZone, loadImage, samplePhoto } from '../core/files.js';

const root = $('[data-pick-root]');
const view = $('[data-view]', root);
const ctx = view.getContext('2d', { willReadFrequently: true });
let scene = null;
let palette = [];
let picked = '#4d6bff';
const hex = (r, g, b) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
const hsl = (r, g, b) => {
  const R = r / 255; const G = g / 255; const B = b / 255;
  const mx = Math.max(R, G, B); const mn = Math.min(R, G, B); const l = (mx + mn) / 2;
  let h = 0; let s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === R ? (G - B) / d + (G < B ? 6 : 0) : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; h *= 60; }
  return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
};

function draw(src, w, h) {
  const maxW = view.parentElement.clientWidth || 560;
  const k = Math.min(maxW / w, 420 / h, 1);
  view.width = Math.max(1, Math.round(w * k));
  view.height = Math.max(1, Math.round(h * k));
  ctx.drawImage(src, 0, 0, view.width, view.height);
  extract();
}
// Main colours with k-means on a small sample of the pixels
function extract() {
  const n = +$('[data-n]', root).value;
  const d = ctx.getImageData(0, 0, view.width, view.height).data;
  const px = [];
  const step = Math.max(1, Math.floor((d.length / 4) / 6000));
  for (let i = 0; i < d.length; i += 4 * step) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]);
  if (!px.length) return;
  let cs = Array.from({ length: n }, (_, i) => px[Math.floor((i + 0.5) * (px.length / n))].slice());
  const lab = new Int32Array(px.length);
  for (let it = 0; it < 12; it++) {
    px.forEach((p, i) => { let best = 0; let bd = Infinity; cs.forEach((c, j) => { const dd = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2; if (dd < bd) { bd = dd; best = j; } }); lab[i] = best; });
    const sum = cs.map(() => [0, 0, 0, 0]);
    px.forEach((p, i) => { const s = sum[lab[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    cs = sum.map((s, j) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : cs[j]));
  }
  const counts = cs.map((_, j) => lab.reduce((a, l) => a + (l === j), 0));
  palette = cs.map((c, j) => ({ hex: hex(...c.map(Math.round)), share: counts[j] / px.length })).sort((a, b) => b.share - a.share);
  $('[data-palette]', root).innerHTML = palette.map((p) => `<button type="button" style="background:${p.hex};flex:${Math.max(0.6, p.share * 10)}" data-hex="${p.hex}" title="Copy ${p.hex}"><span>${p.hex.toUpperCase()}<small>${Math.round(p.share * 100)}%</small></span></button>`).join('');
  $('[data-css]', root).value = `:root {\n${palette.map((p, i) => `  --image-${i + 1}: ${p.hex};`).join('\n')}\n}`;
  if (scene) scene.set(palette.map((p) => ({ hex: p.hex, label: `${Math.round(p.share * 100)}%` })), `<b>${palette.length} colours</b><span>main: ${palette[0].hex.toUpperCase()}</span>`);
}
function pickAt(e) {
  const r = view.getBoundingClientRect();
  const x = Math.floor((e.clientX - r.left) * (view.width / r.width));
  const y = Math.floor((e.clientY - r.top) * (view.height / r.height));
  const [R, G, B] = ctx.getImageData(Math.max(0, x), Math.max(0, y), 1, 1).data;
  picked = hex(R, G, B);
  $('[data-swatch]', root).style.background = picked;
  $('[data-hex]', root).textContent = picked.toUpperCase();
  $('[data-rgb]', root).textContent = `rgb(${R}, ${G}, ${B}) · ${hsl(R, G, B)}`;
}
view.addEventListener('click', pickAt);
view.addEventListener('pointermove', (e) => { if (e.buttons) pickAt(e); });
$('[data-n]', root).addEventListener('change', extract);
$('[data-palette]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-hex]'); if (b) copyText(b.dataset.hex, b); });
$('[data-copy-pick]', root).addEventListener('click', (e) => copyText(picked, e.currentTarget));
$('[data-copy-css]', root).addEventListener('click', (e) => copyText($('[data-css]', root).value, e.currentTarget));
dropZone($('.t3-drop', root), $('[data-file]', root), async (files) => {
  const f = files.find((x) => /^image\//.test(x.type));
  if (!f) { toast('Add a JPG, PNG, WebP or GIF image.'); return; }
  const r = await loadImage(f);
  $('[data-name]', root).textContent = f.name;
  draw(r.img, r.w, r.h);
});
const s0 = samplePhoto(1600, 1050);
draw(s0, s0.width, s0.height);
mountScene($('[data-stage]'), () => import('../scenes/swatches.js'), (s) => { scene = s; extract(); });
reveals();
