// SVG to PNG (or JPG, WebP): upload SVG files or paste SVG code, pick a size
// or scale and a background, and download. Pictures pass through the 3D ring.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, encode, baseName, zip, MIME, EXT } from '../core/files.js';

const root = $('[data-svg]');
let scene = null;
let items = [];
let outType = 'png';

async function svgImage(text) {
  // Give the SVG a size if it only has a viewBox, so it draws at a known size
  let t = text;
  const doc = new DOMParser().parseFromString(t, 'image/svg+xml');
  const svg = doc.documentElement;
  if (svg.nodeName !== 'svg' || doc.querySelector('parsererror')) throw new Error('not svg');
  const vb = (svg.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
  let w = parseFloat(svg.getAttribute('width')) || vb[2] || 300;
  let h = parseFloat(svg.getAttribute('height')) || vb[3] || 150;
  if (!svg.getAttribute('width')) { svg.setAttribute('width', w); svg.setAttribute('height', h); }
  if (!svg.getAttribute('xmlns')) svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  t = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(new Blob([t], { type: 'image/svg+xml' }));
  const img = new Image();
  img.src = url;
  await img.decode();
  return { img, w, h };
}
function size(it) {
  const mode = $('[data-size]', root).value;
  if (mode === 'w') { const W = +$('[data-w]', root).value || it.w; return [W, Math.round((it.h / it.w) * W)]; }
  const k = +mode;
  return [Math.round(it.w * k), Math.round(it.h * k)];
}
async function render(it) {
  const [w, h] = size(it);
  const c = document.createElement('canvas');
  c.width = Math.max(1, w); c.height = Math.max(1, h);
  const x = c.getContext('2d');
  if ($('[data-bg-on]', root).checked || outType === 'jpg') { x.fillStyle = $('[data-bg]', root).value; x.fillRect(0, 0, w, h); }
  x.drawImage(it.img, 0, 0, w, h);
  it.canvas = c;
  it.out = await encode(c, MIME[outType], 0.92);
}
// Runs one after another, so a slow earlier run never overwrites a newer one
let queue = Promise.resolve();
function run() { queue = queue.then(runNow, runNow); return queue; }
async function runNow() {
  for (const it of items) await render(it);
  $('[data-list]', root).innerHTML = items.map((it, i) => `<li class="t3-file"><img src="${it.thumb}" alt=""><div><b>${it.name.replace(/</g, '&lt;')}</b><small>SVG ${bytes(it.size)} → ${outType.toUpperCase()} ${it.canvas.width} × ${it.canvas.height} · ${bytes(it.out.size)}</small></div><span class="t3-file__acts"><button type="button" class="t3-icon-btn" data-dl="${i}" aria-label="Download">↓</button></span></li>`).join('');
  $('[data-save]', root).textContent = items.length > 1 ? `Download all ${items.length} (ZIP)` : 'Download';
  $('[data-save]', root).disabled = !items.length;
  if (scene) scene.set({ to: outType === 'jpg' ? 'JPG' : outType.toUpperCase(), items: items.map((it) => ({ src: it.canvas, from: 'SVG', inSize: it.size, outSize: it.out.size })) });
}
async function addText(text, name, sizeBytes) {
  try {
    const r = await svgImage(text);
    const t = document.createElement('canvas');
    const k = 88 / Math.max(r.w, r.h);
    t.width = Math.max(1, Math.round(r.w * k)); t.height = Math.max(1, Math.round(r.h * k));
    t.getContext('2d').drawImage(r.img, 0, 0, t.width, t.height);
    items.push({ ...r, name, size: sizeBytes, thumb: t.toDataURL() });
  } catch (e) { toast(`${name} is not a valid SVG.`); }
}
dropZone($('.t3-drop', root), $('[data-file]', root), async (files) => {
  for (const f of files) { if (/svg/.test(f.type) || /\.svg$/i.test(f.name)) await addText(await f.text(), f.name, f.size); else toast(`${f.name} is not an SVG file.`); }
  run();
});
$('[data-paste]', root).addEventListener('click', async () => { const t = $('#sv-code', root).value.trim(); if (t) { await addText(t, 'pasted.svg', new Blob([t]).size); run(); } });
$$('[data-to]', root).forEach((b) => b.addEventListener('click', () => { outType = b.dataset.to; $$('[data-to]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); run(); }));
$$('[data-size], [data-w], [data-bg], [data-bg-on]', root).forEach((el) => el.addEventListener('input', () => { root.classList.toggle('is-w', $('[data-size]', root).value === 'w'); run(); }));
$('[data-list]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-dl]'); if (b) { const it = items[+b.dataset.dl]; download(it.out, `${baseName(it.name)}.${EXT[MIME[outType]]}`); } });
$('[data-save]', root).addEventListener('click', async () => {
  if (items.length === 1) { download(items[0].out, `${baseName(items[0].name)}.${EXT[MIME[outType]]}`); return; }
  download(await zip(items.map((it) => ({ name: `${baseName(it.name)}.${EXT[MIME[outType]]}`, blob: it.out }))), `svg-to-${outType}.zip`);
});
(async () => { await addText($('#sv-code', root).value, 'sample.svg', new Blob([$('#sv-code', root).value]).size); run(); })();
mountScene($('[data-stage]'), () => import('../scenes/portal.js'), (s) => { scene = s; run(); });
reveals();
