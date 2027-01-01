// Image compressor: JPG, WebP or PNG, a quality slider or a target file size
// (e.g. under 200 KB), a maximum width, many images at once and a ZIP. In 3D the
// pictures pass through a ring and come out smaller, with the new size.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, loadImage, encode, writable, baseName, zip, EXT, MIME, samplePhoto } from '../core/files.js';

const root = $('[data-cmp]');
const list = $('[data-list]', root);
const summary = $('[data-summary]', root);
const allBtn = $('[data-all]', root);
const state = { to: 'webp', mode: 'q', q: 0.8, target: 200, maxW: 0 };
let items = [];
let scene = null;
let sample = true;

const label = (type, name = '') => { const e = EXT[type] || (name.split('.').pop() || '').toLowerCase(); return (e === 'jpeg' ? 'JPG' : e || 'FILE').toUpperCase(); };
const icon = {
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12"/><path d="m6 10 6 6 6-6"/><path d="M4 20h16"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
};

function canvasFor(it, scale = 1) {
  let w = it.w; let h = it.h;
  if (state.maxW && w > state.maxW) { h = Math.round(h * (state.maxW / w)); w = state.maxW; }
  w = Math.max(1, Math.round(w * scale)); h = Math.max(1, Math.round(h * scale));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  if (state.to === 'jpg') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); } // JPG has no see-through parts
  x.imageSmoothingQuality = 'high';
  x.drawImage(it.img, 0, 0, w, h);
  return c;
}
async function compress(it) {
  const type = MIME[state.to];
  if (type === 'image/png' || state.mode === 'q') {
    const c = canvasFor(it);
    it.out = { blob: await encode(c, type, type === 'image/png' ? undefined : state.q), type, w: c.width, h: c.height, q: state.q };
    return;
  }
  // Target size: search the quality that lands just under the target, then shrink the picture if even low quality is too big
  const goal = state.target * 1024;
  let scale = 1;
  for (let round = 0; round < 6; round++) {
    const c = canvasFor(it, scale);
    let lo = 0.3; let hi = 0.95; let best = null;
    for (let i = 0; i < 7; i++) {
      const q = (lo + hi) / 2;
      const b = await encode(c, type, q);
      if (b.size <= goal) { best = { blob: b, q }; lo = q; } else hi = q;
    }
    if (best) { it.out = { blob: best.blob, type, w: c.width, h: c.height, q: best.q }; return; }
    scale *= 0.8;
  }
  const c = canvasFor(it, scale);
  it.out = { blob: await encode(c, type, 0.3), type, w: c.width, h: c.height, q: 0.3, missed: true };
}
function row(it, i) {
  const o = it.out;
  const diff = o ? Math.round((1 - o.blob.size / it.file.size) * 100) : 0;
  const change = o ? (diff > 0 ? ` <em>−${diff}%</em>` : ` <span class="is-up">+${-diff}%</span>`) : '';
  const dims = o && o.w !== it.w ? ` · ${it.w}×${it.h} → ${o.w}×${o.h}` : o ? ` · ${o.w}×${o.h}` : '';
  const note = o && diff <= 0 ? ' · bigger than the original, keep your original' : o && o.missed ? ' · could not reach the target size' : '';
  return `<li class="t3-file" data-i="${i}"><img src="${it.thumb}" alt=""><div><b>${it.file.name.replace(/</g, '&lt;')}</b><small>${bytes(it.file.size)}${o ? ` → <span class="t3-fmtchip" data-f="${label(o.type)}">${label(o.type)}</span> ${bytes(o.blob.size)}${change}${dims}${state.mode === 't' && o.type !== 'image/png' ? ` · quality ${Math.round(o.q * 100)}%` : ''}${note}` : ' · working…'}</small></div>
    <span class="t3-file__acts"><button type="button" class="t3-icon-btn" data-dl="${i}" aria-label="Download" title="Download"${o ? '' : ' disabled'}>${icon.down}</button><button type="button" class="t3-icon-btn" data-rm="${i}" aria-label="Remove" title="Remove">${icon.x}</button></span></li>`;
}
function render() {
  list.innerHTML = items.map(row).join('');
  const done = items.filter((it) => it.out);
  allBtn.disabled = !done.length || sample;
  allBtn.textContent = items.length > 1 ? `Download all ${items.length} (ZIP)` : 'Download';
  const a = done.reduce((s, it) => s + it.file.size, 0);
  const b = done.reduce((s, it) => s + it.out.blob.size, 0);
  if (!items.length) summary.textContent = 'Add images to start.';
  else if (done.length < items.length) summary.textContent = `Compressing ${done.length} of ${items.length}…`;
  else summary.innerHTML = `${sample ? 'Sample photo: ' : ''}<b>${bytes(a)} → ${bytes(b)}</b>${b < a ? ` · saved ${bytes(a - b)} (${Math.round((1 - b / a) * 100)}% smaller)` : ''}`;
  const pct = a ? Math.round((1 - b / a) * 100) : 0;
  $('[data-meter]', root).style.setProperty('--p', `${Math.max(0, Math.min(100, pct))}%`);
  $('[data-meter-out]', root).textContent = done.length ? `${pct}% smaller` : '';
  if (scene) scene.set({ to: label(MIME[state.to]), items: items.map((it) => ({ src: it.img, from: label(it.file.type, it.file.name), inSize: it.file.size, outSize: it.out ? it.out.blob.size : null })) });
}
let job = 0;
let timer = 0;
function schedule() { clearTimeout(timer); timer = setTimeout(runAll, 220); }
async function runAll() {
  const my = ++job;
  items.forEach((it) => { it.out = null; });
  render();
  for (const it of items) {
    if (my !== job) return;
    try { await compress(it); } catch (e) { toast(`Could not compress ${it.file.name}.`); }
    if (my === job) render();
  }
}
function push(f, { img, w, h }) {
  const th = document.createElement('canvas');
  const k = 88 / Math.max(w, h);
  th.width = Math.max(1, Math.round(w * k)); th.height = Math.max(1, Math.round(h * k));
  th.getContext('2d').drawImage(img, 0, 0, th.width, th.height);
  items.push({ file: f, img, w, h, thumb: th.toDataURL('image/png'), out: null });
}
async function add(files) {
  if (sample) { items = []; sample = false; }
  for (const f of files) {
    if (items.length >= 60) { toast('Up to 60 images at a time.'); break; }
    if (!/^image\//.test(f.type) && !/\.(heic|heif)$/i.test(f.name)) { toast(`${f.name} is not an image.`); continue; }
    try { push(f, await loadImage(f)); } catch (e) { toast(/heic|heif/i.test(f.name) ? 'HEIC photos only open in Safari. Open this page in Safari, or set the iPhone camera to “Most Compatible”.' : `${f.name} could not be opened.`); }
  }
  schedule();
}
dropZone($('.t3-drop', root), $('[data-file]', root), add);
const nameFor = (it) => `${baseName(it.file.name)}-small.${EXT[it.out.type]}`;
list.addEventListener('click', (e) => {
  const dl = e.target.closest('[data-dl]'); const rm = e.target.closest('[data-rm]');
  if (dl) { const it = items[+dl.dataset.dl]; if (it.out) download(it.out.blob, nameFor(it)); }
  if (rm) { items.splice(+rm.dataset.rm, 1); render(); }
});
allBtn.addEventListener('click', async () => {
  const done = items.filter((it) => it.out);
  if (done.length === 1) { download(done[0].out.blob, nameFor(done[0])); return; }
  allBtn.disabled = true;
  download(await zip(done.map((it) => ({ name: nameFor(it), blob: it.out.blob }))), 'compressed-images.zip');
  allBtn.disabled = false;
});
$('[data-clear]', root).addEventListener('click', () => { items = []; sample = false; job++; render(); });
$$('[data-to]', root).forEach((b) => b.addEventListener('click', () => { state.to = b.dataset.to; $$('[data-to]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); root.dataset.to = state.to; schedule(); }));
$$('[data-mode]', root).forEach((b) => b.addEventListener('click', () => { state.mode = b.dataset.mode; $$('[data-mode]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); root.dataset.mode = state.mode; schedule(); }));
$('[data-q]', root).addEventListener('input', (e) => { state.q = +e.target.value / 100; $('[data-q-out]', root).textContent = `${e.target.value}%`; schedule(); });
$('[data-target]', root).addEventListener('input', (e) => { state.target = Math.max(5, +e.target.value || 200); schedule(); });
$$('[data-t]', root).forEach((b) => b.addEventListener('click', () => { $('[data-target]', root).value = b.dataset.t; state.target = +b.dataset.t; schedule(); }));
$('[data-maxw]', root).addEventListener('change', (e) => { state.maxW = +e.target.value; schedule(); });
root.dataset.to = state.to; root.dataset.mode = state.mode;
writable().then((w) => { if (!w.webp) { $('[data-to="jpg"]', root).click(); } });
// Start with a sample photo so the numbers and the 3D ring show something straight away
(async () => {
  const c = samplePhoto(1600, 1050);
  const blob = await encode(c, 'image/jpeg', 0.95);
  const f = new File([blob], 'sample-photo.jpg', { type: 'image/jpeg' });
  if (sample && !items.length) { push(f, await loadImage(f)); schedule(); }
})().catch((e) => console.error(e));
render();
mountScene($('[data-stage]'), () => import('../scenes/portal.js'), (s) => { scene = s; render(); });
reveals();
