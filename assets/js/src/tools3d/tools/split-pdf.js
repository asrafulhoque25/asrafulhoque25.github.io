// Split PDF: every page as its own file, split by page ranges, or pull chosen
// pages into one new PDF. Pages are shown as thumbnails. pdf-lib writes the
// files and pdf.js draws the thumbnails; nothing is uploaded.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, zip } from '../core/files.js';
import { openPdf, drawPage } from '../core/pdfjs.js';

const root = $('[data-split]');
let scene = null;
let file = null;
let buf = null;
let count = 0;
let mode = 'ranges';
let chosen = new Set();
const parse = (t) => t.split(',').map((p) => p.trim()).filter(Boolean).map((p) => {
  const m = p.match(/^(\d+)\s*(?:-\s*(\d*))?$/);
  if (!m) return null;
  const a = +m[1];
  const b = m[2] === undefined ? a : m[2] === '' ? count : +m[2];
  return a >= 1 && b <= count && a <= b ? [a, b] : null;
});
function plan() {
  if (!count) return [];
  if (mode === 'each') return Array.from({ length: count }, (_, i) => ({ name: `page-${i + 1}`, pages: [i] }));
  if (mode === 'pick') return chosen.size ? [{ name: 'selected-pages', pages: [...chosen].sort((a, b) => a - b) }] : [];
  const r = parse($('[data-ranges]', root).value);
  if (r.some((x) => !x)) return null;
  return r.map(([a, b]) => ({ name: a === b ? `page-${a}` : `pages-${a}-${b}`, pages: Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i) }));
}
function show() {
  const p = plan();
  const bad = p === null;
  $('[data-ranges]', root).classList.toggle('is-bad', bad);
  $('[data-plan]', root).textContent = bad ? `Use page numbers from 1 to ${count}, like 1-3, 4-6, 7-` : p.length ? `${p.length} file${p.length > 1 ? 's' : ''}: ${p.slice(0, 6).map((x) => `${x.name} (${x.pages.length} p)`).join(', ')}${p.length > 6 ? '…' : ''}` : 'Pick pages first.';
  $('[data-go]', root).disabled = bad || !p.length;
  root.dataset.mode = mode;
  if (scene && !bad) scene.set(count ? p.map((x) => ({ name: `${x.name}.pdf`, pages: x.pages.length })) : []);
}
async function thumbs(doc) {
  const grid = $('[data-pages]', root);
  grid.innerHTML = Array.from({ length: count }, (_, i) => `<button type="button" class="t3-page" data-p="${i}"><span class="t3-page__img"></span><b>${i + 1}</b></button>`).join('');
  for (let i = 0; i < Math.min(count, 120); i++) {
    const c = await drawPage(doc, i + 1, 180);
    const slot = grid.querySelector(`[data-p="${i}"] .t3-page__img`);
    if (slot) slot.append(c);
  }
}
dropZone($('.t3-drop', root), $('[data-file]', root), async (files) => {
  const f = files.find((x) => x.type === 'application/pdf' || /\.pdf$/i.test(x.name));
  if (!f) { toast('Add a PDF file.'); return; }
  file = f;
  buf = await f.arrayBuffer();
  try {
    const doc = await openPdf(new Uint8Array(buf));
    count = doc.numPages;
    chosen = new Set();
    $('[data-name]', root).textContent = `${f.name} · ${count} pages · ${bytes(f.size)}`;
    root.classList.add('has-file');
    show();
    thumbs(doc);
  } catch (e) { toast('This PDF could not be opened. It may be damaged or password-protected.'); }
});
$('[data-pages]', root).addEventListener('click', (e) => {
  const b = e.target.closest('[data-p]');
  if (!b || mode !== 'pick') return;
  const i = +b.dataset.p;
  if (chosen.has(i)) chosen.delete(i); else chosen.add(i);
  b.classList.toggle('is-on', chosen.has(i));
  show();
});
$$('[data-mode]', root).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; $$('[data-mode]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); show(); }));
$('[data-ranges]', root).addEventListener('input', show);
$('[data-go]', root).addEventListener('click', async () => {
  const p = plan();
  if (!p || !p.length) return;
  const btn = $('[data-go]', root);
  btn.disabled = true;
  try {
    const { PDFDocument } = await import('pdf-lib');
    const src = await PDFDocument.load(buf, { ignoreEncryption: true });
    const out = [];
    for (const part of p) {
      const d = await PDFDocument.create();
      (await d.copyPages(src, part.pages)).forEach((pg) => d.addPage(pg));
      out.push({ name: `${file.name.replace(/\.pdf$/i, '')}-${part.name}.pdf`, blob: new Blob([await d.save()], { type: 'application/pdf' }) });
    }
    if (out.length === 1) download(out[0].blob, out[0].name); else download(await zip(out), `${file.name.replace(/\.pdf$/i, '')}-split.zip`);
    if (scene) scene.done(p.reduce((s, x) => s + x.pages.length, 0));
  } catch (e) { toast('The split stopped. The PDF may be damaged or locked.'); }
  btn.disabled = false;
});
show();
mountScene($('[data-stage]'), () => import('../scenes/stack.js'), (s) => { scene = s; show(); });
reveals();
