// Rotate and flip images: turn 90° left or right, 180°, or mirror, one image or
// many, then download. The 3D print turns and flips with each click.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, loadImage, encode, baseName, zip, MIME, EXT, samplePhoto } from '../core/files.js';

const root = $('[data-rot]');
let scene = null;
let items = [];
let rot = 0; // 0, 90, 180, 270 clockwise
let fh = false;
let fv = false;
const sample = { img: samplePhoto(1600, 1050), w: 1600, h: 1050, file: null };

function apply(src, w, h, k = 1) {
  const sw = rot % 180 ? h : w;
  const sh = rot % 180 ? w : h;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(sw * k));
  c.height = Math.max(1, Math.round(sh * k));
  const x = c.getContext('2d');
  x.translate(c.width / 2, c.height / 2);
  x.rotate((rot * Math.PI) / 180);
  x.scale(fh ? -1 : 1, fv ? -1 : 1);
  x.drawImage(src, (-w * k) / 2, (-h * k) / 2, w * k, h * k);
  return c;
}
function show(turn, flip) {
  const it = items[0] || sample;
  $('[data-state]', root).textContent = `${rot}° clockwise${fh ? ' · mirrored' : ''}${fv ? ' · flipped upside down' : ''}`;
  $('[data-list]', root).innerHTML = items.map((i) => `<li class="t3-file"><img src="${i.thumb}" alt=""><div><b>${i.file.name.replace(/</g, '&lt;')}</b><small>${i.w} × ${i.h} · ${bytes(i.file.size)}</small></div></li>`).join('');
  $('[data-save]', root).textContent = items.length > 1 ? `Download all ${items.length} (ZIP)` : 'Download';
  if (scene) {
    const k = Math.min(1, 900 / Math.max(it.w, it.h));
    const res = apply(it.img, it.w, it.h, k);
    scene.set({ src: it.img, ow: it.w, oh: it.h, w: rot % 180 ? it.h : it.w, h: rot % 180 ? it.w : it.h, result: res, turn, flip });
  }
}
const turnBy = (d) => { rot = (rot + d + 360) % 360; show(d, null); };
$('[data-left]', root).addEventListener('click', () => turnBy(-90));
$('[data-right]', root).addEventListener('click', () => turnBy(90));
$('[data-180]', root).addEventListener('click', () => turnBy(180));
$('[data-fh]', root).addEventListener('click', () => { fh = !fh; if (rot % 180) { fh = !fh; fv = !fv; } show(0, 'h'); });
$('[data-fv]', root).addEventListener('click', () => { fv = !fv; if (rot % 180) { fv = !fv; fh = !fh; } show(0, 'v'); });
$('[data-reset]', root).addEventListener('click', () => { rot = 0; fh = false; fv = false; show(0, null); });
async function add(files) {
  for (const f of files.filter((x) => /^image\//.test(x.type) && !/svg/.test(x.type))) {
    try {
      const r = await loadImage(f);
      const t = document.createElement('canvas');
      const k = 88 / Math.max(r.w, r.h);
      t.width = Math.round(r.w * k); t.height = Math.round(r.h * k);
      t.getContext('2d').drawImage(r.img, 0, 0, t.width, t.height);
      items.push({ file: f, img: r.img, w: r.w, h: r.h, thumb: t.toDataURL() });
    } catch (e) { toast(`${f.name} could not be opened.`); }
  }
  show(0, null);
}
dropZone($('.t3-drop', root), $('[data-file]', root), add);
$('[data-save]', root).addEventListener('click', async () => {
  if (!items.length) { toast('Add an image first.'); return; }
  const out = [];
  for (const it of items) {
    const type = EXT[it.file.type] && it.file.type !== 'image/gif' ? it.file.type : MIME.png;
    out.push({ name: `${baseName(it.file.name)}-rotated.${EXT[type]}`, blob: await encode(apply(it.img, it.w, it.h), type, 0.92) });
  }
  if (out.length === 1) download(out[0].blob, out[0].name); else download(await zip(out), 'rotated-images.zip');
});
$('[data-clear]', root).addEventListener('click', () => { items = []; show(0, null); });
show(0, null);
mountScene($('[data-stage]'), () => import('../scenes/frame.js'), (s) => { scene = s; show(0, null); });
reveals();
void $$;
