// Image converter: JPG, PNG, WebP and AVIF, one image or many, with quality and
// a background colour for see-through parts. Nothing is uploaded.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, loadImage, encode, writable, baseName, zip, EXT, MIME } from '../core/files.js';

const root = $('[data-ic]');
const list = $('[data-list]', root);
const qIn = $('[data-q]', root);
const qOut = $('[data-q-out]', root);
const bgIn = $('[data-bg]', root);
const summary = $('[data-summary]', root);
const allBtn = $('[data-all]', root);

const state = { to: 'webp', q: 0.82, bg: '#ffffff' };
let items = [];
let scene = null;
let canWrite = { jpg: true, png: true, webp: true, avif: false };

const label = (type, name = '') => {
  const e = EXT[type] || (name.split('.').pop() || '').toLowerCase();
  return (e === 'jpeg' ? 'JPG' : e || 'FILE').toUpperCase();
};
const icon = {
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12"/><path d="m6 10 6 6 6-6"/><path d="M4 20h16"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
};

function setTo(f) {
  state.to = f;
  $$('[data-to]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.to === f)));
  root.dataset.to = f;
}

async function convert(it) {
  const type = MIME[state.to];
  const c = document.createElement('canvas');
  c.width = it.w;
  c.height = it.h;
  const x = c.getContext('2d');
  // JPG has no see-through parts, so they get the background colour
  if (type === 'image/jpeg') { x.fillStyle = state.bg; x.fillRect(0, 0, it.w, it.h); }
  x.drawImage(it.img, 0, 0);
  const blob = await encode(c, type, type === 'image/png' ? undefined : state.q);
  it.out = { blob, type };
}

function row(it, i) {
  const o = it.out;
  const diff = o ? Math.round((1 - o.blob.size / it.file.size) * 100) : 0;
  const change = o ? (diff > 0 ? ` <em>−${diff}%</em>` : diff < 0 ? ` <span class="is-up">+${-diff}%</span>` : '') : '';
  return `<li class="t3-file" data-i="${i}">
    <img src="${it.thumb}" alt="">
    <div><b>${it.file.name.replace(/</g, '&lt;')}</b><small><span class="t3-fmtchip" data-f="${label(it.file.type, it.file.name)}">${label(it.file.type, it.file.name)}</span> ${bytes(it.file.size)}${o ? ` → <span class="t3-fmtchip" data-f="${label(o.type)}">${label(o.type)}</span> ${bytes(o.blob.size)}${change}` : ' · working…'}</small></div>
    <span class="t3-file__acts"><button type="button" class="t3-icon-btn" data-dl="${i}" aria-label="Download" title="Download"${o ? '' : ' disabled'}>${icon.down}</button><button type="button" class="t3-icon-btn" data-rm="${i}" aria-label="Remove" title="Remove">${icon.x}</button></span>
  </li>`;
}

function render() {
  list.innerHTML = items.map(row).join('');
  const done = items.filter((it) => it.out);
  allBtn.disabled = !done.length;
  allBtn.textContent = items.length > 1 ? `Download all ${items.length} (ZIP)` : 'Download';
  if (!items.length) summary.textContent = 'Add images to start.';
  else if (done.length < items.length) summary.textContent = `Converting ${done.length} of ${items.length}…`;
  else {
    const a = items.reduce((s, it) => s + it.file.size, 0);
    const b = done.reduce((s, it) => s + it.out.blob.size, 0);
    summary.innerHTML = `${items.length} image${items.length > 1 ? 's' : ''}: <b>${bytes(a)} → ${bytes(b)}</b>${b < a ? ` (${Math.round((1 - b / a) * 100)}% smaller)` : ''}`;
  }
  const warn = $('[data-warn]', root);
  const alpha = state.to === 'jpg' && items.some((it) => it.file.type === 'image/png' || it.file.type === 'image/webp' || it.file.type === 'image/gif');
  warn.hidden = !alpha;
  if (scene) {
    scene.set({
      to: label(MIME[state.to]),
      items: items.map((it) => ({ src: it.img, from: label(it.file.type, it.file.name), inSize: it.file.size, outSize: it.out ? it.out.blob.size : null })),
    });
  }
}

let job = 0;
let timer = 0;
function schedule() { clearTimeout(timer); timer = setTimeout(runAll, 200); }
async function runAll() {
  const my = ++job;
  items.forEach((it) => { it.out = null; });
  render();
  for (const it of items) {
    if (my !== job) return;
    try { await convert(it); } catch (e) { toast(`Could not convert ${it.file.name}.`); }
  }
  if (my === job) render();
}

async function add(files) {
  for (const f of files) {
    if (/\.(heic|heif)$/i.test(f.name) || /heic|heif/.test(f.type)) {
      // Only Safari can open HEIC photos
      try {
        const r = await loadImage(f);
        push(f, r);
      } catch (e) {
        toast('HEIC photos from an iPhone only open in Safari. Open this page in Safari, or set the iPhone camera to "Most Compatible".');
      }
      continue;
    }
    if (!/^image\//.test(f.type) || /svg/.test(f.type)) { toast(`${f.name} is not an image this tool can convert.`); continue; }
    try { push(f, await loadImage(f)); } catch (e) { toast(`${f.name} could not be opened.`); }
  }
  schedule();
}
function push(f, { img, w, h }) {
  const th = document.createElement('canvas');
  const k = 88 / Math.max(w, h);
  th.width = Math.max(1, Math.round(w * k));
  th.height = Math.max(1, Math.round(h * k));
  th.getContext('2d').drawImage(img, 0, 0, th.width, th.height);
  items.push({ file: f, img, w, h, thumb: th.toDataURL('image/png'), out: null });
}

dropZone($('.t3-drop', root), $('[data-file]', root), add);
const nameFor = (it) => `${baseName(it.file.name)}.${EXT[it.out.type]}`;
list.addEventListener('click', (e) => {
  const dl = e.target.closest('[data-dl]');
  const rm = e.target.closest('[data-rm]');
  if (dl) { const it = items[+dl.dataset.dl]; if (it.out) download(it.out.blob, nameFor(it)); }
  if (rm) { items.splice(+rm.dataset.rm, 1); render(); }
});
allBtn.addEventListener('click', async () => {
  const done = items.filter((it) => it.out);
  if (done.length === 1) { download(done[0].out.blob, nameFor(done[0])); return; }
  allBtn.disabled = true;
  download(await zip(done.map((it) => ({ name: nameFor(it), blob: it.out.blob }))), `converted-${state.to}.zip`);
  allBtn.disabled = false;
});
$('[data-clear]', root).addEventListener('click', () => { items = []; job++; render(); });

$$('[data-to]', root).forEach((b) => b.addEventListener('click', () => { setTo(b.dataset.to); schedule(); render(); }));
qIn.addEventListener('input', () => { state.q = +qIn.value / 100; qOut.textContent = `${qIn.value}%`; schedule(); });
bgIn.addEventListener('input', () => { state.bg = bgIn.value; schedule(); });

// The format can come from the link, e.g. ?to=jpg
const want = new URLSearchParams(location.search).get('to');
setTo(['jpg', 'png', 'webp', 'avif'].includes(want) ? want : 'webp');
writable().then((w) => {
  canWrite = w;
  const avif = $('[data-to="avif"]', root);
  if (avif && !w.avif) {
    avif.disabled = true;
    avif.title = 'This browser cannot save AVIF. Try Chrome or Firefox.';
    if (state.to === 'avif') setTo('webp');
  }
});
render();
mountScene($('[data-stage]'), () => import('../scenes/portal.js'), (s) => { scene = s; render(); });
reveals();
