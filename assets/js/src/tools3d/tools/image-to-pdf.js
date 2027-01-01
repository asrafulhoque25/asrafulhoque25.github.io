// Images to PDF: one image per page on A4, Letter or the image's own size,
// with margins and orientation, in the order you set. Built with pdf-lib.
import { $, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, loadImage, encode } from '../core/files.js';

const root = $('[data-i2p]');
const list = $('[data-list]', root);
let scene = null;
let items = [];
let lib = null;
const SIZES = { a4: [595.28, 841.89], letter: [612, 792], legal: [612, 1008] };

function render() {
  list.innerHTML = items.map((it, i) => `<li class="t3-file"><img src="${it.thumb}" alt=""><div><b>${i + 1}. ${it.file.name.replace(/</g, '&lt;')}</b><small>${it.w} × ${it.h} · ${bytes(it.file.size)}</small></div><span class="t3-file__acts"><button type="button" class="t3-icon-btn" data-mv="${i}" data-d="-1" aria-label="Move up"${i ? '' : ' disabled'}>↑</button><button type="button" class="t3-icon-btn" data-mv="${i}" data-d="1" aria-label="Move down"${i < items.length - 1 ? '' : ' disabled'}>↓</button><button type="button" class="t3-icon-btn" data-rm="${i}" aria-label="Remove">×</button></span></li>`).join('');
  $('[data-go]', root).disabled = !items.length;
  $('[data-go]', root).textContent = items.length ? `Make a PDF of ${items.length} page${items.length > 1 ? 's' : ''}` : 'Make PDF';
  if (scene) scene.set(items.map((it) => ({ name: it.file.name, pages: 1, image: true })));
}
dropZone($('.t3-drop', root), $('[data-file]', root), async (files) => {
  for (const f of files.filter((x) => /^image\/(jpeg|png|webp|gif|bmp)$/.test(x.type))) {
    try {
      const r = await loadImage(f);
      const t = document.createElement('canvas');
      const k = 88 / Math.max(r.w, r.h);
      t.width = Math.round(r.w * k); t.height = Math.round(r.h * k);
      t.getContext('2d').drawImage(r.img, 0, 0, t.width, t.height);
      items.push({ file: f, img: r.img, w: r.w, h: r.h, thumb: t.toDataURL() });
    } catch (e) { toast(`${f.name} could not be opened.`); }
  }
  render();
});
list.addEventListener('click', (e) => {
  const mv = e.target.closest('[data-mv]');
  const rm = e.target.closest('[data-rm]');
  if (mv) { const i = +mv.dataset.mv; const j = i + +mv.dataset.d; [items[i], items[j]] = [items[j], items[i]]; render(); }
  if (rm) { items.splice(+rm.dataset.rm, 1); render(); }
});
$('[data-go]', root).addEventListener('click', async () => {
  const btn = $('[data-go]', root);
  btn.disabled = true;
  try {
    lib = lib || await import('pdf-lib');
    const pdf = await lib.PDFDocument.create();
    const page = $('[data-page]', root).value;
    const orient = $('[data-orient]', root).value;
    const m = +$('[data-margin]', root).value;
    for (const it of items) {
      // JPG goes in as it is; other formats are turned into PNG first
      const bytesIn = it.file.type === 'image/jpeg' ? await it.file.arrayBuffer() : await (await encode((() => { const c = document.createElement('canvas'); c.width = it.w; c.height = it.h; c.getContext('2d').drawImage(it.img, 0, 0); return c; })(), 'image/png')).arrayBuffer();
      const pic = it.file.type === 'image/jpeg' ? await pdf.embedJpg(bytesIn) : await pdf.embedPng(bytesIn);
      let [pw, ph] = page === 'fit' ? [it.w * 0.75 + m * 2, it.h * 0.75 + m * 2] : SIZES[page];
      const land = orient === 'land' || (orient === 'auto' && it.w > it.h);
      if (page !== 'fit' && land) [pw, ph] = [Math.max(pw, ph), Math.min(pw, ph)];
      const s = Math.min((pw - m * 2) / pic.width, (ph - m * 2) / pic.height);
      const w = pic.width * s;
      const h = pic.height * s;
      pdf.addPage([pw, ph]).drawImage(pic, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
    }
    const name = ($('[data-name]', root).value.trim() || 'images').replace(/\.pdf$/i, '');
    pdf.setTitle(name);
    const blob = new Blob([await pdf.save()], { type: 'application/pdf' });
    download(blob, `${name}.pdf`);
    $('[data-result]', root).textContent = `${name}.pdf · ${items.length} pages · ${bytes(blob.size)}`;
    if (scene) scene.done(items.length);
  } catch (e) { toast('The PDF could not be made. One image may be damaged.'); }
  btn.disabled = false;
});
render();
mountScene($('[data-stage]'), () => import('../scenes/stack.js'), (s) => { scene = s; render(); });
reveals();
