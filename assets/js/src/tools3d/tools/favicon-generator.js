// Favicon generator from an image or from letters/emoji: PNG sizes, a
// multi-size favicon.ico, apple-touch-icon, a web manifest and the HTML tags,
// all in one ZIP. The 3D card shows the icon in a browser tab and on a phone.
import { $, $$, reveals, mountScene, download, copyText, toast } from '../core/ui.js';
import { dropZone, loadImage, zip } from '../core/files.js';

const root = $('[data-fav]');
let scene = null;
let src = null;
let mode = 'text';
let files = [];
let timer = 0;
const SIZES = [['favicon-16x16.png', 16], ['favicon-32x32.png', 32], ['favicon-48x48.png', 48], ['apple-touch-icon.png', 180, true], ['android-chrome-192x192.png', 192], ['android-chrome-512x512.png', 512]];
const val = (k) => $(`[data-k="${k}"]`, root);

function drawIcon(size, solid) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const radius = +val('round').value / 100;
  const bg = val('bg').value;
  const bgOn = mode === 'text' || val('bgon').checked || solid;
  g.save();
  if (radius > 0 && !solid) { g.beginPath(); g.roundRect(0, 0, size, size, (size * radius) / 2); g.clip(); }
  if (bgOn) { g.fillStyle = bg; g.fillRect(0, 0, size, size); }
  const pad = size * (+val('pad').value / 100);
  if (mode === 'text') {
    const t = val('text').value.trim().slice(0, 3) || 'A';
    g.fillStyle = val('fg').value;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    let fs = size - pad * 2;
    g.font = `${val('weight').value} ${fs}px Inter, "Noto Sans Bengali", "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif`;
    const w = g.measureText(t).width;
    if (w > size - pad * 2) { fs *= (size - pad * 2) / w; g.font = `${val('weight').value} ${fs}px Inter, "Noto Sans Bengali", "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif`; }
    g.fillText(t, size / 2, size / 2 + fs * 0.06);
  } else if (src) {
    const box = size - pad * 2;
    const k = Math.min(box / src.width, box / src.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, (size - src.width * k) / 2, (size - src.height * k) / 2, src.width * k, src.height * k);
  }
  g.restore();
  return c;
}
// PNG through toDataURL: synchronous, so overlapping redraws never wait on each other
function toBlob(c) {
  const bin = atob(c.toDataURL('image/png').split(',')[1]);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return Promise.resolve(new Blob([u], { type: 'image/png' }));
}
// ICO file holding PNG images (read by every current browser and Windows)
async function ico(pngs) {
  const bufs = await Promise.all(pngs.map((p) => p.blob.arrayBuffer()));
  const head = new DataView(new ArrayBuffer(6 + 16 * pngs.length));
  head.setUint16(2, 1, true); head.setUint16(4, pngs.length, true);
  let off = 6 + 16 * pngs.length;
  pngs.forEach((p, i) => {
    const o = 6 + i * 16;
    head.setUint8(o, p.s >= 256 ? 0 : p.s); head.setUint8(o + 1, p.s >= 256 ? 0 : p.s);
    head.setUint16(o + 4, 1, true); head.setUint16(o + 6, 32, true);
    head.setUint32(o + 8, bufs[i].byteLength, true); head.setUint32(o + 12, off, true);
    off += bufs[i].byteLength;
  });
  return new Blob([head.buffer, ...bufs], { type: 'image/x-icon' });
}
let renderId = 0;
async function render() {
  const my = ++renderId;
  $$('[data-k-out]', root).forEach((o) => { o.textContent = `${val(o.dataset.kOut).value}%`; });
  if (mode === 'image' && !src) { $('[data-zip]', root).disabled = true; return; }
  files = [];
  const prev = [];
  const canv = {};
  for (const [name, s, solid] of SIZES) {
    const c = drawIcon(s, solid);
    canv[s] = c;
    files.push({ name, blob: await toBlob(c), s });
    if (s !== 192) prev.push(`<figure><img src="${c.toDataURL('image/png')}" width="${Math.min(s, 64)}" height="${Math.min(s, 64)}" alt=""><figcaption>${s}</figcaption></figure>`);
  }
  files.unshift({ name: 'favicon.ico', blob: await ico(files.filter((f) => f.s <= 48)) });
  if (my !== renderId) return;
  const appName = val('name').value.trim() || 'My site';
  const theme = val('bg').value;
  files.push({ name: 'site.webmanifest', blob: new Blob([JSON.stringify({ name: appName, short_name: appName.slice(0, 12), icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }, { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }], theme_color: theme, background_color: theme, display: 'standalone' }, null, 2)], { type: 'application/manifest+json' }) });
  $('[data-preview]', root).innerHTML = prev.join('');
  const code = ['<link rel="icon" href="/favicon.ico" sizes="48x48">', '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">', '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">', '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">', '<link rel="manifest" href="/site.webmanifest">', `<meta name="theme-color" content="${theme}">`].join('\n');
  val('code').value = code;
  $('[data-zip]', root).disabled = false;
  if (scene) {
    scene.set({
      draw: (x, w, h) => {
        x.fillStyle = '#e8eaef'; x.fillRect(0, 0, w, h);
        // Browser window with two tabs
        x.fillStyle = '#d5d8e0'; x.fillRect(0, 0, w, 96);
        x.fillStyle = '#ffffff'; x.beginPath(); x.roundRect(40, 26, 380, 70, [18, 18, 0, 0]); x.fill();
        x.drawImage(canv[32], 64, 43, 36, 36);
        x.fillStyle = '#1a1c24'; x.font = '600 28px Inter, system-ui, sans-serif'; x.fillText(appName.slice(0, 18), 116, 72);
        x.fillStyle = '#c4c8d2'; x.beginPath(); x.roundRect(430, 34, 250, 62, [16, 16, 0, 0]); x.fill();
        x.fillStyle = '#ffffff'; x.fillRect(0, 96, w, 60);
        x.fillStyle = '#eef0f4'; x.beginPath(); x.roundRect(40, 106, w - 80, 40, 20); x.fill();
        x.drawImage(canv[16], 60, 116, 20, 20);
        x.fillStyle = '#5a5f6e'; x.font = '500 22px Inter, system-ui, sans-serif'; x.fillText('https://yoursite.com', 92, 133);
        // Phone home screen with the app icon
        const g = x.createLinearGradient(0, 190, 0, h);
        g.addColorStop(0, '#5b6cff'); g.addColorStop(1, '#a35bff');
        x.fillStyle = g; x.beginPath(); x.roundRect(w - 360, 190, 300, h - 220, 36); x.fill();
        [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1]].forEach(([cx, cy]) => { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.roundRect(w - 330 + cx * 92, 230 + cy * 122, 66, 66, 16); x.fill(); });
        x.drawImage(canv[180], w - 330 + 92, 230 + 122, 66, 66);
        x.fillStyle = '#fff'; x.font = '600 18px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(appName.slice(0, 10), w - 330 + 92 + 33, 230 + 122 + 88); x.textAlign = 'left';
        // Big icon
        x.drawImage(canv[512], 60, 200, 380, 380);
      },
      shadow: { x: 0, y: 24, blur: 50, spread: -10, color: 'rgba(0,0,0,.45)' },
      text: `<b>${files.length} files</b><span>favicon.ico, PNGs, manifest</span>`,
    });
  }
}
function schedule() { clearTimeout(timer); timer = setTimeout(() => render().catch((e) => { console.error(e); toast('Could not make the icons.'); }), 120); }
dropZone($('.t3-drop', root), $('[data-file]', root), async (list) => {
  const f = list[0]; if (!f) return;
  try { src = (await loadImage(f)).img; $('[data-name-file]', root).textContent = f.name; setMode('image'); } catch (e) { toast('That file could not be opened. Use PNG, JPG, WebP or SVG.'); }
});
function setMode(m) {
  mode = m;
  root.dataset.mode = m;
  $$('[data-mode]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
  schedule();
}
$$('[data-mode]', root).forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
$$('[data-k]', root).forEach((el) => el.addEventListener('input', schedule));
$$('[data-emoji]', root).forEach((b) => b.addEventListener('click', () => { val('text').value = b.dataset.emoji; setMode('text'); }));
$('[data-zip]', root).addEventListener('click', async () => download(await zip(files.map((f) => ({ name: f.name, blob: f.blob }))), 'favicons.zip'));
$('[data-copy]', root).addEventListener('click', (e) => copyText(val('code').value, e.currentTarget));
setMode('text');
mountScene($('[data-stage]'), () => import('../scenes/card.js'), (s) => { scene = s; render(); });
reveals();
