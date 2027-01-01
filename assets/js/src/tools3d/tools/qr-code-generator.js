// QR code generator for links, text, WhatsApp, Wi-Fi, contact cards, email,
// phone and SMS, with colours, error correction, border, PNG and SVG. The 3D
// model builds the code from blocks and rebuilds it when the content changes.
import { $, $$, reveals, mountScene, download, copyText } from '../core/ui.js';
import { qrMatrix, drawQr, qrSvg } from '../core/qr.js';

const root = $('[data-qr]');
let scene = null;
let type = 'url';
let last = null; // { data, m }
let timer = 0;
const v = (k) => ($(`[data-f="${k}"]`, root)?.value || '').trim();
const wifiEsc = (s) => s.replace(/([\\;,:"])/g, '\\$1');
const vEsc = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');

function payload() {
  switch (type) {
    case 'url': { const u = v('url'); return u ? (/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : `https://${u}`) : ''; }
    case 'text': return $('[data-f="text"]', root).value;
    case 'whatsapp': {
      let n = v('wa').replace(/[^\d]/g, '');
      if (/^01\d{9}$/.test(n)) n = `88${n}`;
      return n ? `https://wa.me/${n}${v('wamsg') ? `?text=${encodeURIComponent(v('wamsg'))}` : ''}` : '';
    }
    case 'wifi': {
      const ssid = $('[data-f="ssid"]', root).value;
      if (!ssid) return '';
      const enc = v('enc');
      return `WIFI:T:${enc};S:${wifiEsc(ssid)};${enc !== 'nopass' ? `P:${wifiEsc($('[data-f="pass"]', root).value)};` : ''}${$('[data-f="hidden"]', root).checked ? 'H:true;' : ''};`;
    }
    case 'vcard': {
      if (!v('vname') && !v('vphone')) return '';
      const [first, ...rest] = v('vname').split(' ');
      return ['BEGIN:VCARD', 'VERSION:3.0', `N:${vEsc(rest.join(' '))};${vEsc(first || '')}`, `FN:${vEsc(v('vname'))}`, v('vorg') && `ORG:${vEsc(v('vorg'))}`, v('vtitle') && `TITLE:${vEsc(v('vtitle'))}`, v('vphone') && `TEL;TYPE=CELL:${v('vphone')}`, v('vemail') && `EMAIL:${v('vemail')}`, v('vweb') && `URL:${v('vweb')}`, v('vaddr') && `ADR:;;${vEsc(v('vaddr'))};;;;`, 'END:VCARD'].filter(Boolean).join('\n');
    }
    case 'email': {
      if (!v('email')) return '';
      const q = [v('subject') && `subject=${encodeURIComponent(v('subject'))}`, v('body') && `body=${encodeURIComponent(v('body'))}`].filter(Boolean);
      return `mailto:${v('email')}${q.length ? `?${q.join('&')}` : ''}`;
    }
    case 'phone': { const p = v('phone').replace(/[^\d+]/g, ''); return p ? `tel:${p}` : ''; }
    case 'sms': { const p = v('smsto').replace(/[^\d+]/g, ''); return p ? `SMSTO:${p}:${v('smsbody')}` : ''; }
    default: return '';
  }
}
function lum(hex) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const opts = () => ({ fg: $('[data-fg]', root).value, bg: $('[data-bg]', root).value, quiet: +$('[data-margin]', root).value, level: $('[data-ecc]', root).value, dots: $('[data-dots]', root).checked });

function draw() {
  const data = payload();
  const o = opts();
  $('[data-margin-out]', root).textContent = o.quiet;
  const prev = $('[data-preview]', root);
  const warn = $('[data-warn]', root);
  const dl = $$('[data-dl]', root);
  $('[data-payload]', root).textContent = data || 'Fill in the fields to make your QR code.';
  warn.hidden = true;
  if (!data) { last = null; prev.innerHTML = '<p>Your QR code appears here.</p>'; dl.forEach((b) => { b.disabled = true; }); push(null, o, '<b>QR code</b><span>fill in the fields</span>'); return; }
  let m;
  try { m = qrMatrix(data, o.level); } catch (e) {
    last = null; prev.innerHTML = '<p>Too much for one QR code. Shorten it or use a lower error correction level.</p>'; dl.forEach((b) => { b.disabled = true; }); return;
  }
  last = { data, m };
  const c = document.createElement('canvas');
  c.width = c.height = 480;
  drawQr(c.getContext('2d'), m, 0, 0, 480, { dark: o.fg, light: o.bg, quiet: o.quiet, dots: o.dots });
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', 'QR code');
  prev.replaceChildren(c);
  dl.forEach((b) => { b.disabled = false; });
  const msgs = [];
  const lf = lum(o.fg); const lb = lum(o.bg);
  if (lf > lb) msgs.push('The code is lighter than the background. Many phone cameras cannot read inverted codes; keep it dark on light.');
  else if ((lb + 0.05) / (lf + 0.05) < 4) msgs.push('The colours are too close. Use a darker code or a lighter background.');
  if (o.quiet < 2) msgs.push('A border under 2 makes the code harder to scan. Keep 4 if you can.');
  if (m.version > 10) msgs.push(`This is a dense code (version ${m.version}). Print it at least 3 cm wide, or shorten the content.`);
  if (msgs.length) { warn.innerHTML = msgs.join('<br>'); warn.hidden = false; }
  $('[data-info]', root).textContent = `Version ${m.version} · ${m.n} × ${m.n} modules · ${new TextEncoder().encode(data).length} bytes · error correction ${o.level}`;
  clearTimeout(timer);
  timer = setTimeout(() => push(m, o, `<b>${type === 'url' ? 'Link' : $(`[data-type="${type}"]`, root).textContent}</b><span>version ${m.version} · ${m.n}×${m.n}</span>`), 250);
}
function push(m, o, text) { if (scene) scene.set(m, { fg: o.fg, bg: o.bg, quiet: o.quiet, text }); }

$$('[data-type]', root).forEach((b) => b.addEventListener('click', () => {
  type = b.dataset.type;
  $$('[data-type]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $$('[data-for]', root).forEach((g) => { g.hidden = !g.dataset.for.split(' ').includes(type); });
  draw();
}));
root.addEventListener('input', draw);
root.addEventListener('change', draw);
const base = () => `qr-${type}`;
$('[data-dl="svg"]', root).addEventListener('click', () => { if (!last) return; const o = opts(); download(new Blob([qrSvg(last.m, { dark: o.fg, light: o.bg, quiet: o.quiet })], { type: 'image/svg+xml' }), `${base()}.svg`); });
$('[data-dl="png"]', root).addEventListener('click', () => {
  if (!last) return;
  const o = opts(); const size = +$('[data-size]', root).value;
  const c = document.createElement('canvas'); c.width = c.height = size;
  drawQr(c.getContext('2d'), last.m, 0, 0, size, { dark: o.fg, light: o.bg, quiet: o.quiet, dots: o.dots });
  c.toBlob((b) => download(b, `${base()}.png`), 'image/png');
});
$('[data-dl="copy"]', root).addEventListener('click', (e) => last && copyText(last.data, e.currentTarget));
draw();
mountScene($('[data-stage]'), () => import('../scenes/qrblocks.js'), (s) => { scene = s; if (last) push(last.m, opts(), '<b>QR code</b><span>scan it with your phone</span>'); else draw(); });
reveals();
