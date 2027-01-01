// Image resizer: resize one image or many at once, by pixels, by percent or to a
// social media size, keep the shape or crop to fit, pick the format and quality,
// and download one by one or all in a ZIP. Nothing is uploaded.
import { $, $$, reveals, mountScene, download, bytes, toast, parseNum } from '../core/ui.js';
import { dropZone, loadImage, drawResized, encode, writable, baseName, zip, EXT, MIME } from '../core/files.js';

const root = $('[data-rs]');
const list = $('[data-list]', root);
const wIn = $('#rs-w', root);
const hIn = $('#rs-h', root);
const lockBtn = $('[data-lock]', root);
const pctIn = $('[data-pct]', root);
const pctOut = $('[data-pct-out]', root);
const fmtSel = $('[data-fmt]', root);
const qIn = $('[data-q]', root);
const qOut = $('[data-q-out]', root);
const bgIn = $('[data-bg]', root);
const noUp = $('[data-noup]', root);
const summary = $('[data-summary]', root);
const allBtn = $('[data-all]', root);
const MAX_SIDE = 16384;

const state = { unit: 'px', lock: true, lead: 'w', w: 1080, h: 1080, pct: 50, fit: 'cover', fmt: 'same', q: 0.85, bg: '#ffffff' };
let items = [];
let active = 0;
let scene = null;
let canWrite = { jpg: true, png: true, webp: true, avif: false };
writable().then((w) => {
  canWrite = w;
  const avif = fmtSel.querySelector('option[value="avif"]');
  if (avif && !w.avif) avif.remove();
});

const icon = {
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12"/><path d="m6 10 6 6 6-6"/><path d="M4 20h16"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
};

// The size and fit for one image, from the current settings
function target(it) {
  const ow = it ? it.w : 1600;
  const oh = it ? it.h : 1050;
  let w;
  let h;
  let fit = 'stretch';
  if (state.unit === 'pct') {
    w = ow * state.pct / 100;
    h = oh * state.pct / 100;
  } else if (state.lock) {
    if (state.lead === 'w') { w = state.w; h = oh * (state.w / ow); } else { h = state.h; w = ow * (state.h / oh); }
  } else {
    w = state.w;
    h = state.h;
    fit = state.fit;
  }
  if (noUp.checked && fit === 'stretch' && (w > ow || h > oh)) { w = ow; h = oh; }
  const k = Math.min(1, MAX_SIDE / Math.max(w, h));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)), fit };
}

function outType(it) {
  if (state.fmt !== 'same') return MIME[state.fmt];
  const t = it.file.type;
  const ext = EXT[t];
  return ext && canWrite[ext] ? t : 'image/png';
}

async function process(it) {
  const t = target(it);
  const type = outType(it);
  const pad = t.fit === 'contain' || type === 'image/jpeg';
  const c = drawResized(it.img, it.w, it.h, t.w, t.h, { fit: t.fit, bg: pad ? state.bg : null });
  const blob = await encode(c, type, type === 'image/png' ? undefined : state.q);
  it.out = { blob, w: t.w, h: t.h, type };
}

function row(it, i) {
  const o = it.out;
  const save = o ? Math.round((1 - o.blob.size / it.file.size) * 100) : 0;
  const change = o ? (save > 0 ? ` <em>−${save}%</em>` : save < 0 ? ` <span>+${-save}%</span>` : '') : '';
  return `<li class="t3-file${i === active ? ' is-active' : ''}" data-i="${i}">
    <img src="${it.thumb}" alt="">
    <button type="button" class="t3-file__main" data-pick="${i}" aria-label="Show ${it.file.name.replace(/"/g, '')} in the 3D view"><b>${it.file.name.replace(/</g, '&lt;')}</b><small>${it.w} × ${it.h} · ${bytes(it.file.size)}${o ? ` → <strong>${o.w} × ${o.h}</strong> · ${bytes(o.blob.size)}${change}` : ' · working…'}</small></button>
    <span class="t3-file__acts"><button type="button" class="t3-icon-btn" data-dl="${i}" aria-label="Download" title="Download"${o ? '' : ' disabled'}>${icon.down}</button><button type="button" class="t3-icon-btn" data-rm="${i}" aria-label="Remove" title="Remove">${icon.x}</button></span>
  </li>`;
}

function render() {
  list.innerHTML = items.map(row).join('');
  const done = items.filter((it) => it.out);
  allBtn.disabled = !done.length;
  allBtn.textContent = items.length > 1 ? `Download all ${items.length} (ZIP)` : 'Download';
  root.classList.toggle('has-files', items.length > 0);
  if (!items.length) { summary.textContent = 'Add images to start. Until then, the 3D view shows a sample photo.'; return; }
  const before = items.reduce((s, it) => s + it.file.size, 0);
  const after = done.reduce((s, it) => s + it.out.blob.size, 0);
  summary.innerHTML = done.length === items.length
    ? `${items.length} image${items.length > 1 ? 's' : ''}: <b>${bytes(before)} → ${bytes(after)}</b>`
    : `Resizing ${done.length} of ${items.length}…`;
}

function showActive() {
  const it = items[active];
  const t = target(it);
  // With the shape kept, show the other side as the result for this image
  if (state.unit === 'px' && state.lock) {
    if (state.lead === 'w' && document.activeElement !== hIn) hIn.value = t.h;
    if (state.lead === 'h' && document.activeElement !== wIn) wIn.value = t.w;
  }
  if (scene) scene.set(it ? { src: it.img, ow: it.w, oh: it.h, w: t.w, h: t.h, fit: t.fit === 'stretch' ? 'stretch' : t.fit, bg: state.bg } : { src: null, w: t.w, h: t.h, fit: t.fit, bg: state.bg });
}

let job = 0;
let timer = 0;
function schedule() {
  showActive();
  clearTimeout(timer);
  timer = setTimeout(runAll, 220);
}
async function runAll() {
  const my = ++job;
  items.forEach((it) => { it.out = null; });
  render();
  for (const it of items) {
    if (my !== job) return;
    try { await process(it); } catch (e) { toast(`Could not resize ${it.file.name}.`); }
    if (my === job) render();
  }
}

async function add(files) {
  const imgs = files.filter((f) => /^image\//.test(f.type) && !/svg/.test(f.type));
  if (imgs.length < files.length) toast('Some files were skipped. Add JPG, PNG, WebP, GIF, BMP or AVIF images.');
  for (const f of imgs) {
    try {
      const { img, w, h } = await loadImage(f);
      const th = document.createElement('canvas');
      const k = 88 / Math.max(w, h);
      th.width = Math.max(1, Math.round(w * k));
      th.height = Math.max(1, Math.round(h * k));
      th.getContext('2d').drawImage(img, 0, 0, th.width, th.height);
      items.push({ file: f, img, w, h, thumb: th.toDataURL('image/png'), out: null });
    } catch (e) {
      toast(`${f.name} could not be opened. It may be damaged or in a format this browser can't read.`);
    }
  }
  if (items.length && active >= items.length) active = 0;
  schedule();
}

dropZone($('.t3-drop', root), $('[data-file]', root), add);

list.addEventListener('click', async (e) => {
  const pick = e.target.closest('[data-pick]');
  const dl = e.target.closest('[data-dl]');
  const rm = e.target.closest('[data-rm]');
  if (pick) { active = +pick.dataset.pick; render(); showActive(); }
  if (dl) {
    const it = items[+dl.dataset.dl];
    if (it.out) download(it.out.blob, `${baseName(it.file.name)}-${it.out.w}x${it.out.h}.${EXT[it.out.type]}`);
  }
  if (rm) {
    const i = +rm.dataset.rm;
    items.splice(i, 1);
    if (active >= items.length) active = Math.max(0, items.length - 1);
    render();
    showActive();
  }
});

allBtn.addEventListener('click', async () => {
  const done = items.filter((it) => it.out);
  if (done.length === 1) {
    const it = done[0];
    download(it.out.blob, `${baseName(it.file.name)}-${it.out.w}x${it.out.h}.${EXT[it.out.type]}`);
    return;
  }
  allBtn.disabled = true;
  const z = await zip(done.map((it) => ({ name: `${baseName(it.file.name)}-${it.out.w}x${it.out.h}.${EXT[it.out.type]}`, blob: it.out.blob })));
  download(z, 'resized-images.zip');
  allBtn.disabled = false;
});
$('[data-clear]', root).addEventListener('click', () => { items = []; active = 0; job++; render(); showActive(); });

// Settings
function setUnit(u) {
  state.unit = u;
  $$('[data-unit]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.unit === u)));
  root.classList.toggle('is-pct', u === 'pct');
}
function setLock(on) {
  state.lock = on;
  lockBtn.setAttribute('aria-pressed', String(on));
  lockBtn.title = on ? 'Shape kept. Press to set width and height freely.' : 'Press to keep the shape';
  root.classList.toggle('is-free', !on);
}
function setFit(f) {
  state.fit = f;
  $$('[data-fit]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fit === f)));
}
$$('[data-unit]', root).forEach((b) => b.addEventListener('click', () => { setUnit(b.dataset.unit); schedule(); }));
lockBtn.addEventListener('click', () => { setLock(!state.lock); markPreset(); schedule(); });
$$('[data-fit]', root).forEach((b) => b.addEventListener('click', () => { setFit(b.dataset.fit); schedule(); }));
const num = (inp) => { const v = parseNum(inp.value); return Number.isFinite(v) && v > 0 ? Math.min(MAX_SIDE, v) : null; };
wIn.addEventListener('input', () => { const v = num(wIn); if (v) { state.w = v; state.lead = 'w'; markPreset(); schedule(); } });
hIn.addEventListener('input', () => { const v = num(hIn); if (v) { state.h = v; state.lead = 'h'; markPreset(); schedule(); } });
[wIn, hIn].forEach((inp) => inp.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  e.preventDefault();
  const v = (num(inp) || 0) + (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1);
  inp.value = Math.max(1, Math.round(v));
  inp.dispatchEvent(new Event('input'));
}));
pctIn.addEventListener('input', () => { state.pct = +pctIn.value; pctOut.textContent = `${state.pct}%`; schedule(); });
fmtSel.addEventListener('change', () => { state.fmt = fmtSel.value; root.classList.toggle('no-q', state.fmt === 'png'); schedule(); });
qIn.addEventListener('input', () => { state.q = +qIn.value / 100; qOut.textContent = `${qIn.value}%`; schedule(); });
bgIn.addEventListener('input', () => { state.bg = bgIn.value; schedule(); });
noUp.addEventListener('change', schedule);

function markPreset() {
  $$('[data-preset]', root).forEach((b) => {
    const on = state.unit === 'px' && !state.lock && +b.dataset.w === state.w && +b.dataset.h === state.h;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}
$$('[data-preset]', root).forEach((b) => b.addEventListener('click', () => {
  setUnit('px');
  setLock(false);
  state.w = +b.dataset.w;
  state.h = +b.dataset.h;
  wIn.value = state.w;
  hIn.value = state.h;
  setFit('cover');
  markPreset();
  schedule();
}));

wIn.value = state.w;
hIn.value = state.h;
setUnit('px');
setLock(true);
setFit('cover');
render();
mountScene($('[data-stage]'), () => import('../scenes/frame.js'), (s) => { scene = s; showActive(); });
reveals();
