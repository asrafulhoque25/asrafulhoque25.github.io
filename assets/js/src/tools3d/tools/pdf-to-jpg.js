// PDF to JPG: turn each page of a PDF into a JPG, PNG or WebP image at the
// quality you choose, then download one page or all of them as a ZIP.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, encode, zip, MIME, EXT } from '../core/files.js';
import { openPdf, drawPage } from '../core/pdfjs.js';

const root = $('[data-p2j]');
let scene = null;
let file = null;
let doc = null;
let outs = [];
let fmt = 'jpg';
async function run() {
  if (!doc) { if (scene) scene.set({ to: fmt.toUpperCase(), items: [], from: 'PDF', hint: 'add a PDF to convert' }); return; }
  const dpi = +$('[data-dpi]', root).value;
  const q = +$('[data-q]', root).value / 100;
  const list = $('[data-list]', root);
  const btn = $('[data-all]', root);
  btn.disabled = true;
  outs = [];
  list.innerHTML = '';
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const vp = page.getViewport({ scale: 1 });
    const side = Math.round(Math.max(vp.width, vp.height) * (dpi / 72));
    const c = await drawPage(doc, n, side);
    const blob = await encode(c, MIME[fmt], fmt === 'png' ? undefined : q);
    const thumb = await drawPage(doc, n, 120);
    outs.push({ n, blob, w: c.width, h: c.height, thumb });
    list.insertAdjacentHTML('beforeend', `<li class="t3-file"><img src="${thumb.toDataURL()}" alt=""><div><b>Page ${n}</b><small>${c.width} × ${c.height} · ${bytes(blob.size)}</small></div><span class="t3-file__acts"><button type="button" class="t3-icon-btn" data-dl="${n - 1}" aria-label="Download page ${n}">↓</button></span></li>`);
    $('[data-progress]', root).textContent = `Page ${n} of ${doc.numPages}…`;
  }
  $('[data-progress]', root).textContent = `${outs.length} image${outs.length > 1 ? 's' : ''} · ${bytes(outs.reduce((s, o) => s + o.blob.size, 0))}`;
  btn.disabled = false;
  btn.textContent = outs.length > 1 ? `Download all ${outs.length} (ZIP)` : 'Download';
  if (scene) scene.set({ to: fmt === 'jpg' ? 'JPG' : fmt.toUpperCase(), items: outs.slice(0, 3).map((o) => ({ src: o.thumb, from: 'PDF', inSize: file.size / doc.numPages, outSize: o.blob.size })) });
}
const nameFor = (o) => `${file.name.replace(/\.pdf$/i, '')}-page-${o.n}.${EXT[MIME[fmt]]}`;
dropZone($('.t3-drop', root), $('[data-file]', root), async (files) => {
  const f = files.find((x) => x.type === 'application/pdf' || /\.pdf$/i.test(x.name));
  if (!f) { toast('Add a PDF file.'); return; }
  try {
    file = f;
    doc = await openPdf(new Uint8Array(await f.arrayBuffer()));
    $('[data-name]', root).textContent = `${f.name} · ${doc.numPages} pages · ${bytes(f.size)}`;
    run();
  } catch (e) { toast('This PDF could not be opened. It may be damaged or password-protected.'); }
});
$$('[data-to]', root).forEach((b) => b.addEventListener('click', () => { fmt = b.dataset.to; $$('[data-to]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); root.dataset.to = fmt; run(); }));
$$('[data-dpi], [data-q]', root).forEach((el) => el.addEventListener('change', run));
$('[data-q]', root).addEventListener('input', (e) => { $('[data-q-out]', root).textContent = `${e.target.value}%`; });
$('[data-list]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-dl]'); if (b) { const o = outs[+b.dataset.dl]; download(o.blob, nameFor(o)); } });
$('[data-all]', root).addEventListener('click', async () => { if (outs.length === 1) download(outs[0].blob, nameFor(outs[0])); else download(await zip(outs.map((o) => ({ name: nameFor(o), blob: o.blob }))), `${file.name.replace(/\.pdf$/i, '')}-images.zip`); });
root.dataset.to = fmt;
mountScene($('[data-stage]'), () => import('../scenes/portal.js'), (s) => { scene = s; s.set({ to: 'JPG', items: [], from: 'PDF', hint: 'add a PDF to convert' }); });
reveals();
