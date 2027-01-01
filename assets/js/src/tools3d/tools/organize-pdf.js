// Organise PDF pages: rotate, delete and reorder pages by dragging their
// thumbnails, then save a new PDF. pdf.js draws the pages, pdf-lib saves.
import { $, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone } from '../core/files.js';
import { openPdf, drawPage } from '../core/pdfjs.js';

const root = $('[data-org]');
const grid = $('[data-pages]', root);
let scene = null;
let file = null;
let buf = null;
let pages = []; // { i: original index, rot, thumb }
let doc = null;

function render() {
  grid.innerHTML = pages.map((p, k) => `<div class="t3-page t3-page--org" draggable="true" data-k="${k}"><span class="t3-page__img" style="--r:${p.rot}deg"></span><b>${k + 1}</b><span class="t3-page__acts"><button type="button" data-ml="${k}" aria-label="Move page ${k + 1} earlier" title="Move earlier"${k ? '' : ' disabled'}>‹</button><button type="button" data-rl="${k}" aria-label="Turn page ${k + 1} left" title="Turn left">⟲</button><button type="button" data-rr="${k}" aria-label="Turn page ${k + 1} right" title="Turn right">⟳</button><button type="button" data-del="${k}" aria-label="Delete page ${k + 1}" title="Delete">×</button><button type="button" data-mr="${k}" aria-label="Move page ${k + 1} later" title="Move later"${k < pages.length - 1 ? '' : ' disabled'}>›</button></span></div>`).join('');
  pages.forEach((p, k) => { if (p.thumb) grid.querySelector(`[data-k="${k}"] .t3-page__img`).append(p.thumb.cloneNode ? cloneCanvas(p.thumb) : p.thumb); });
  $('[data-info]', root).textContent = file ? `${pages.length} page${pages.length === 1 ? '' : 's'} · ${pages.filter((p) => p.rot).length} turned` : '';
  $('[data-go]', root).disabled = !pages.length;
  if (scene) scene.set(file ? [{ name: file.name, pages: pages.length }] : []);
}
function cloneCanvas(c) { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; n.getContext('2d').drawImage(c, 0, 0); return n; }
dropZone($('.t3-drop', root), $('[data-file]', root), async (files) => {
  const f = files.find((x) => x.type === 'application/pdf' || /\.pdf$/i.test(x.name));
  if (!f) { toast('Add a PDF file.'); return; }
  try {
    file = f;
    buf = await f.arrayBuffer();
    doc = await openPdf(new Uint8Array(buf));
    pages = Array.from({ length: doc.numPages }, (_, i) => ({ i, rot: 0, thumb: null }));
    $('[data-name]', root).textContent = `${f.name} · ${doc.numPages} pages · ${bytes(f.size)}`;
    render();
    for (let k = 0; k < Math.min(pages.length, 200); k++) {
      pages[k].thumb = await drawPage(doc, k + 1, 200);
      const slot = grid.querySelector(`[data-k="${pages.findIndex((p) => p.i === k)}"] .t3-page__img`);
      if (slot && !slot.firstChild) slot.append(cloneCanvas(pages[k].thumb));
    }
  } catch (e) { toast('This PDF could not be opened. It may be damaged or password-protected.'); }
});
grid.addEventListener('click', (e) => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.rl) pages[+t.dataset.rl].rot = (pages[+t.dataset.rl].rot + 270) % 360;
  if (t.dataset.rr) pages[+t.dataset.rr].rot = (pages[+t.dataset.rr].rot + 90) % 360;
  if (t.dataset.del) pages.splice(+t.dataset.del, 1);
  // Move buttons, so reordering also works on touch screens
  const mv = t.dataset.ml ?? t.dataset.mr;
  if (mv !== undefined) { const a = +mv, b = a + (t.dataset.ml !== undefined ? -1 : 1); if (b >= 0 && b < pages.length) [pages[a], pages[b]] = [pages[b], pages[a]]; }
  render();
});
let from = -1;
grid.addEventListener('dragstart', (e) => { const el = e.target.closest('[data-k]'); if (el) { from = +el.dataset.k; el.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(from)); } });
grid.addEventListener('dragover', (e) => { if (from >= 0) e.preventDefault(); });
grid.addEventListener('drop', (e) => {
  e.preventDefault();
  const el = e.target.closest('[data-k]');
  if (el && from >= 0) { const to = +el.dataset.k; const [p] = pages.splice(from, 1); pages.splice(to, 0, p); }
  from = -1;
  render();
});
grid.addEventListener('dragend', () => { from = -1; });
$('[data-reverse]', root).addEventListener('click', () => { pages.reverse(); render(); });
$('[data-reset]', root).addEventListener('click', () => { if (doc) { const old = pages; pages = Array.from({ length: doc.numPages }, (_, i) => ({ i, rot: 0, thumb: (old.find((p) => p.i === i) || {}).thumb })); render(); } });
$('[data-go]', root).addEventListener('click', async () => {
  const btn = $('[data-go]', root);
  btn.disabled = true;
  try {
    const { PDFDocument, degrees } = await import('pdf-lib');
    const src = await PDFDocument.load(buf, { ignoreEncryption: true });
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, pages.map((p) => p.i));
    copied.forEach((pg, k) => { pg.setRotation(degrees((pg.getRotation().angle + pages[k].rot) % 360)); out.addPage(pg); });
    const blob = new Blob([await out.save()], { type: 'application/pdf' });
    download(blob, `${file.name.replace(/\.pdf$/i, '')}-organised.pdf`);
    if (scene) scene.done(pages.length);
  } catch (e) { toast('The PDF could not be saved. It may be damaged or locked.'); }
  btn.disabled = false;
});
render();
mountScene($('[data-stage]'), () => import('../scenes/stack.js'), (s) => { scene = s; render(); });
reveals();
