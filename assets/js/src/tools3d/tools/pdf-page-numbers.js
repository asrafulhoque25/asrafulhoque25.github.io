// Add page numbers to a PDF: position, style ("Page 3 of 10"...), start number,
// skip the first pages (cover, contents), size and margin. Preview on the first page; pdf-lib saves.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone } from '../core/files.js';
import { openPdf, drawPage } from '../core/pdfjs.js';

const root = $('[data-pn]');
let scene = null;
let file = null;
let buf = null;
let count = 0;
let first = null;
let doc = null;
let shownPage = 0;
let pos = 'bc';
const label = (n, total) => ({ n: `${n}`, page: `Page ${n}`, of: `Page ${n} of ${total}`, slash: `${n} / ${total}`, dash: `- ${n} -` }[$('[data-style]', root).value]);
function opts() { return { start: +$('[data-start]', root).value || 1, skip: Math.max(0, Math.floor(+$('[data-skip]', root).value || 0)), size: +$('[data-size]', root).value || 11, margin: +$('[data-margin]', root).value || 28 }; }
async function preview() {
  const cv = $('[data-preview]', root);
  if (!doc) { cv.width = 0; return; }
  const o = opts();
  // Show the first page that gets a number (or the last page if all are skipped)
  const at = Math.min(count, o.skip + 1);
  if (at !== shownPage) { first = await drawPage(doc, at, 520); shownPage = at; }
  cv.width = first.width; cv.height = first.height;
  const x = cv.getContext('2d');
  x.drawImage(first, 0, 0);
  const k = first.width / 595; // points to preview pixels, roughly A4 width
  const total = count - o.skip + o.start - 1;
  const none = o.skip >= count;
  const txt = none ? '(no pages left to number)' : label(o.start, total);
  x.font = `600 ${o.size * k}px Helvetica, Arial, sans-serif`;
  x.fillStyle = none ? '#9aa0b4' : '#15171f';
  x.textBaseline = pos[0] === 't' ? 'top' : 'bottom';
  x.textAlign = pos[1] === 'l' ? 'left' : pos[1] === 'r' ? 'right' : 'center';
  x.fillText(txt, pos[1] === 'l' ? o.margin * k : pos[1] === 'r' ? cv.width - o.margin * k : cv.width / 2, pos[0] === 't' ? o.margin * k : cv.height - o.margin * k);
}
function show() {
  preview();
  $('[data-go]', root).disabled = !file;
  if (scene) scene.set(file ? [{ name: file.name, pages: count }] : []);
}
dropZone($('.t3-drop', root), $('[data-file]', root), async (files) => {
  const f = files.find((x) => x.type === 'application/pdf' || /\.pdf$/i.test(x.name));
  if (!f) { toast('Add a PDF file.'); return; }
  try {
    file = f;
    buf = await f.arrayBuffer();
    doc = await openPdf(new Uint8Array(buf.slice(0)));
    count = doc.numPages;
    shownPage = 0;
    $('[data-name]', root).textContent = `${f.name} · ${count} pages · ${bytes(f.size)}`;
    show();
  } catch (e) { toast('This PDF could not be opened. It may be damaged or password-protected.'); }
});
$$('[data-pos]', root).forEach((b) => b.addEventListener('click', () => { pos = b.dataset.pos; $$('[data-pos]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); show(); }));
$$('[data-style], [data-start], [data-skip], [data-size], [data-margin]', root).forEach((el) => el.addEventListener('input', show));
$('[data-go]', root).addEventListener('click', async () => {
  const btn = $('[data-go]', root);
  btn.disabled = true;
  try {
    const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
    const pdf = await PDFDocument.load(buf, { ignoreEncryption: true });
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const o = opts();
    const list = pdf.getPages();
    const total = list.length - o.skip + o.start - 1;
    list.forEach((page, i) => {
      if (i < o.skip) return;
      const n = o.start + i - o.skip;
      const text = label(n, total);
      const { width, height } = page.getSize();
      const tw = font.widthOfTextAtSize(text, o.size);
      const x = pos[1] === 'l' ? o.margin : pos[1] === 'r' ? width - o.margin - tw : (width - tw) / 2;
      const y = pos[0] === 't' ? height - o.margin - o.size : o.margin;
      page.drawText(text, { x, y, size: o.size, font, color: rgb(0.1, 0.11, 0.14) });
    });
    const blob = new Blob([await pdf.save()], { type: 'application/pdf' });
    download(blob, `${file.name.replace(/\.pdf$/i, '')}-numbered.pdf`);
    if (scene) scene.done(count);
  } catch (e) { toast('Page numbers could not be added. The PDF may be damaged or locked.'); }
  btn.disabled = false;
});
show();
mountScene($('[data-stage]'), () => import('../scenes/stack.js'), (s) => { scene = s; show(); });
reveals();
