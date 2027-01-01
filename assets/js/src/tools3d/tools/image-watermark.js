// Watermark images with text or a logo: position, size, opacity, angle, or a
// tiled pattern; many images at once, downloaded as a ZIP.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, loadImage, encode, baseName, zip, MIME, EXT, samplePhoto } from '../core/files.js';

const root = $('[data-wm]');
let scene = null;
let items = [];
let logo = null;
let pos = 'br';
let active = 0;
const sample = { img: samplePhoto(1600, 1050), w: 1600, h: 1050, file: null };
const val = (k) => $(`[data-k="${k}"]`, root);

function stamp(src, w, h, k = 1) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const x = c.getContext('2d');
  x.drawImage(src, 0, 0, c.width, c.height);
  const size = (+val('size').value / 100) * c.width;
  const op = +val('op').value / 100;
  const ang = (+val('ang').value * Math.PI) / 180;
  const useLogo = $('[data-mode="logo"]', root).getAttribute('aria-pressed') === 'true' && logo;
  let mw; let mh;
  x.save();
  x.globalAlpha = op;
  if (useLogo) { mw = size; mh = (logo.h / logo.w) * size; } else {
    const fs = size / 5;
    x.font = `800 ${fs}px Inter, system-ui, sans-serif`;
    mw = x.measureText(val('text').value || ' ').width;
    mh = fs;
  }
  const paintOne = (cx, cy) => {
    x.save();
    x.translate(cx, cy);
    x.rotate(ang);
    if (useLogo) x.drawImage(logo.img, -mw / 2, -mh / 2, mw, mh);
    else {
      x.fillStyle = val('color').value;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.shadowColor = 'rgba(0,0,0,.35)';
      x.shadowBlur = mh * 0.15;
      x.fillText(val('text').value, 0, 0);
    }
    x.restore();
  };
  const m = c.width * 0.04;
  if (pos === 'tile') {
    const gx = mw * 1.6 + m;
    const gy = mh * 3 + m;
    for (let yy = -gy; yy < c.height + gy; yy += gy) for (let xx = -gx; xx < c.width + gx; xx += gx) paintOne(xx + ((yy / gy) % 2 ? gx / 2 : 0), yy);
  } else {
    const cx = pos[1] === 'l' ? m + mw / 2 : pos[1] === 'r' ? c.width - m - mw / 2 : c.width / 2;
    const cy = pos[0] === 't' ? m + mh / 2 : pos[0] === 'b' ? c.height - m - mh / 2 : c.height / 2;
    paintOne(cx, cy);
  }
  x.restore();
  return c;
}
let timer = 0;
function show() {
  $('[data-list]', root).innerHTML = items.map((i, n) => `<li class="t3-file${n === active ? ' is-active' : ''}"><img src="${i.thumb}" alt=""><button type="button" class="t3-file__main" data-pick="${n}"><b>${i.file.name.replace(/</g, '&lt;')}</b><small>${i.w} × ${i.h} · ${bytes(i.file.size)}</small></button></li>`).join('');
  $('[data-save]', root).textContent = items.length > 1 ? `Download all ${items.length} (ZIP)` : 'Download';
  $$('[data-k]', root).forEach((inp) => { const o = inp.parentElement.querySelector('output'); if (o) o.textContent = `${inp.value}${inp.dataset.k === 'ang' ? '°' : '%'}`; });
  clearTimeout(timer);
  timer = setTimeout(() => {
    const it = items[active] || sample;
    const k = Math.min(1, 900 / Math.max(it.w, it.h));
    const res = stamp(it.img, it.w, it.h, k);
    const prev = $('[data-preview]', root);
    prev.width = res.width; prev.height = res.height;
    prev.getContext('2d').drawImage(res, 0, 0);
    if (scene) scene.set({ src: it.img, ow: it.w, oh: it.h, w: it.w, h: it.h, result: res });
  }, 80);
}
$$('[data-k]', root).forEach((inp) => inp.addEventListener('input', show));
$$('[data-pos]', root).forEach((b) => b.addEventListener('click', () => { pos = b.dataset.pos; $$('[data-pos]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); show(); }));
$$('[data-mode]', root).forEach((b) => b.addEventListener('click', () => { $$('[data-mode]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); root.classList.toggle('is-logo', b.dataset.mode === 'logo'); show(); }));
$('[data-logo]', root).addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) { const r = await loadImage(f); logo = { img: r.img, w: r.w, h: r.h }; show(); } });
$('[data-list]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) { active = +b.dataset.pick; show(); } });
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
  show();
}
dropZone($('.t3-drop', root), $('[data-file]', root), add);
$('[data-save]', root).addEventListener('click', async () => {
  if (!items.length) { toast('Add images first.'); return; }
  const out = [];
  for (const it of items) {
    const type = it.file.type === 'image/png' ? MIME.png : it.file.type === 'image/webp' ? MIME.webp : MIME.jpg;
    out.push({ name: `${baseName(it.file.name)}-watermarked.${EXT[type]}`, blob: await encode(stamp(it.img, it.w, it.h), type, 0.92) });
  }
  if (out.length === 1) download(out[0].blob, out[0].name); else download(await zip(out), 'watermarked-images.zip');
});
show();
mountScene($('[data-stage]'), () => import('../scenes/frame.js'), (s) => { scene = s; show(); });
reveals();
