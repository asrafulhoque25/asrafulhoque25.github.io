// Meta tag and Google preview: title width in pixels, description length, a
// desktop and phone Google result, a social share card, checks and ready tags.
// The 3D card shows your result as it would sit in Google on a phone.
import { $, $$, reveals, mountScene, copyText } from '../core/ui.js';

const root = $('[data-meta]');
let scene = null;
const TITLE_PX = 600; // Google shows about 600 px of a desktop title (20 px Arial)
const DESC_CHARS = 158;
const ctx = document.createElement('canvas').getContext('2d');
const px = (t, font) => { ctx.font = font; return ctx.measureText(t).width; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f = (k) => $(`[data-f="${k}"]`, root);
function cutPx(t, max, font) {
  if (px(t, font) <= max) return t;
  let lo = 0; let hi = t.length;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (px(`${t.slice(0, mid)} ...`, font) <= max) lo = mid; else hi = mid - 1; }
  return `${t.slice(0, lo).replace(/\s+\S*$/, '')} ...`;
}
const cutChars = (t, max) => (t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, '')} ...`);
let img = { src: '', ok: false, w: 0, h: 0, loading: false, el: null };
function loadImg(src) {
  if (src === img.src) return;
  img = { src, ok: false, w: 0, h: 0, loading: !!src, el: null };
  if (!src) return;
  const im = new Image();
  im.crossOrigin = 'anonymous';
  im.onload = () => { if (img.src === src) { img = { src, ok: true, w: im.naturalWidth, h: im.naturalHeight, loading: false, el: im }; update(); } };
  im.onerror = () => { if (img.src === src) { img = { ...img, loading: false }; update(); } };
  im.src = src;
}
function wrap(x, text, max, lines) {
  const out = []; let line = '';
  text.split(' ').forEach((w) => { const t = line ? `${line} ${w}` : w; if (x.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; });
  out.push(line);
  if (out.length > lines) { out.length = lines; out[lines - 1] = `${out[lines - 1].replace(/\s+\S*$/, '')} ...`; }
  return out;
}

function update() {
  const title = f('title').value.trim();
  const desc = f('desc').value.trim().replace(/\s+/g, ' ');
  const urlRaw = f('url').value.trim();
  const site = f('site').value.trim();
  loadImg(f('img').value.trim());
  let u = null;
  try { u = new URL(urlRaw); if (!/^https?:$/.test(u.protocol)) u = null; } catch (e) { u = null; }
  const host = u ? u.hostname.replace(/^www\./, '') : 'example.com';
  const crumbs = u ? [u.origin, ...u.pathname.split('/').filter(Boolean)].join(' › ') : 'https://example.com';
  const tpx = Math.round(px(title, '20px Arial'));
  const meter = (k, n, lim, lo) => { const el = $(`[data-c="${k}"]`, root); el.style.setProperty('--w', `${Math.min(100, (n / lim) * 100)}%`); el.dataset.tone = !n ? 'bad' : n > lim || n < lo ? 'warn' : 'ok'; el.querySelector('span').textContent = k === 'title' ? `${title.length} characters · ${tpx} / ${TITLE_PX} px` : `${n} / 160 characters`; };
  meter('title', tpx, TITLE_PX, 200);
  meter('desc', desc.length, 160, 70);
  const shownT = title ? cutPx(title, TITLE_PX, '20px Arial') : 'Your page title appears here';
  const shownD = desc ? cutChars(desc, DESC_CHARS) : 'Add a meta description. Without one, Google picks a snippet from the page.';
  const name = site || host.split('.')[0].replace(/^./, (c) => c.toUpperCase());
  const serp = (cls) => `<div class="t3-serp ${cls}"><div class="t3-serp__site"><span class="t3-serp__fav">${esc((name[0] || 'S').toUpperCase())}</span><span><b>${esc(name)}</b><small>${esc(crumbs)}</small></span></div><div class="t3-serp__title">${esc(shownT)}</div><div class="t3-serp__desc">${esc(shownD)}</div></div>`;
  $('[data-pv="desktop"]', root).innerHTML = serp('is-desktop');
  $('[data-pv="mobile"]', root).innerHTML = serp('is-mobile');
  $('[data-pv="social"]', root).innerHTML = `<div class="t3-social">${img.ok ? `<div class="t3-social__img" style="background-image:url('${esc(img.src).replace(/'/g, '%27')}')"></div>` : `<div class="t3-social__img is-empty">${img.src ? (img.loading ? 'Loading image…' : 'Image could not be loaded') : 'No share image (og:image)'}</div>`}<div class="t3-social__body"><small>${esc(host.toUpperCase())}</small><b>${esc(title || 'Your page title')}</b><span>${esc(desc || 'Your description')}</span></div></div>`;

  const checks = [];
  let score = 0;
  const add = (s, t, pts = 0) => { checks.push([s, t]); score += pts; };
  if (!title) add('bad', 'Add a title. It is the blue headline in Google and the line that wins the click.');
  else if (tpx > TITLE_PX) add('check', `The title is about ${tpx} px wide; Google cuts it near ${TITLE_PX} px. Put the key words first.`, 15);
  else if (title.length < 30) add('check', 'The title is short. There is room for the main keyword or your brand.', 15);
  else add('good', 'Title length is good for Google.', 30);
  if (!desc) add('check', 'No description. Google will pick text from the page instead.');
  else if (desc.length > 160) add('check', `The description is ${desc.length} characters; Google usually shows about 155–160.`, 15);
  else if (desc.length < 70) add('check', 'The description is short. Say what the page offers and why to click.', 15);
  else add('good', 'Description length is good.', 30);
  if (!urlRaw) add('check', 'Add the page address so the canonical and share tags point to the right page.');
  else if (!u) add('bad', 'The address should start with https://');
  else add('good', 'Address looks right.', 15);
  if (!img.src) add('check', 'No share image: links on Facebook, LinkedIn, WhatsApp and X will show without a picture.');
  else if (img.loading) add('note', 'Checking the image…');
  else if (!img.ok) add('bad', 'The share image could not be loaded. Check that the link is public and points to the image file.');
  else if (img.w < 1200 || img.h < 600) add('check', `The image is ${img.w}×${img.h} px. Use at least 1200×630 px.`, 12);
  else add('good', `Share image is ${img.w}×${img.h} px.`, 25);
  $('[data-checks]', root).innerHTML = checks.map(([s, t]) => `<li class="is-${s}"><b>${{ good: 'Good', check: 'Check', bad: 'Fix', note: 'Note' }[s]}</b><span>${t}</span></li>`).join('');
  $('[data-score]', root).textContent = `${score}/100`;

  const tags = [
    `<title>${esc(title)}</title>`, `<meta name="description" content="${esc(desc)}">`, u && `<link rel="canonical" href="${esc(u.href)}">`, '',
    '<!-- Facebook, LinkedIn, WhatsApp -->', '<meta property="og:type" content="website">', `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(desc)}">`,
    u && `<meta property="og:url" content="${esc(u.href)}">`, site && `<meta property="og:site_name" content="${esc(site)}">`, img.src && `<meta property="og:image" content="${esc(img.src)}">`, img.ok && `<meta property="og:image:width" content="${img.w}">`, img.ok && `<meta property="og:image:height" content="${img.h}">`, '',
    '<!-- X (Twitter) -->', `<meta name="twitter:card" content="${img.src ? 'summary_large_image' : 'summary'}">`, `<meta name="twitter:title" content="${esc(title)}">`, `<meta name="twitter:description" content="${esc(desc)}">`, img.src && `<meta name="twitter:image" content="${esc(img.src)}">`,
  ].filter((l) => l !== null && l !== false && l !== undefined).join('\n');
  $('[data-code]', root).value = tags;

  if (scene) {
    scene.set({
      draw: (x, w, h) => {
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
        x.fillStyle = '#f1f3f4'; x.beginPath(); x.roundRect(40, 30, w - 80, 70, 35); x.fill();
        x.fillStyle = '#4285f4'; x.font = '700 30px Arial'; x.fillText('G', 70, 76);
        x.fillStyle = '#5f6368'; x.font = '24px Arial'; x.fillText((title.split(' ').slice(0, 4).join(' ') || 'search').toLowerCase().slice(0, 40), 112, 74);
        x.fillStyle = '#f1f3f4'; x.beginPath(); x.arc(76, 160, 24, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#5f6368'; x.font = '700 22px Arial'; x.textAlign = 'center'; x.fillText((name[0] || 'S').toUpperCase(), 76, 168); x.textAlign = 'left';
        x.fillStyle = '#202124'; x.font = '26px Arial'; x.fillText(name.slice(0, 30), 116, 154);
        x.fillStyle = '#4d5156'; x.font = '21px Arial'; x.fillText(crumbs.slice(0, 52), 116, 182);
        x.fillStyle = '#1a0dab'; x.font = '36px Arial';
        wrap(x, shownT, w - 100, 2).forEach((l, i) => x.fillText(l, 50, 250 + i * 46));
        x.fillStyle = '#4d5156'; x.font = '26px Arial';
        wrap(x, shownD, w - 100, 4).forEach((l, i) => x.fillText(l, 50, 360 + i * 38));
        x.fillStyle = '#e8eaed'; [0, 1, 2].forEach((i) => x.fillRect(50, 540 + i * 30, w - 100 - i * 180, 14));
        x.fillStyle = score >= 80 ? '#188038' : score >= 50 ? '#e37400' : '#d93025';
        x.font = '700 26px Arial'; x.textAlign = 'right'; x.fillText(`${score}/100`, w - 50, 160); x.textAlign = 'left';
      },
      shadow: { x: 0, y: 24, blur: 50, spread: -10, color: 'rgba(0,0,0,.45)' },
      text: `<b>${score}/100</b><span>${tpx} px title · ${desc.length} character description</span>`,
    });
  }
}
$$('[data-f]', root).forEach((el) => el.addEventListener('input', update));
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-code]', root).value, e.currentTarget));
update();
mountScene($('[data-stage]'), () => import('../scenes/card.js'), (s) => { scene = s; update(); });
reveals();
