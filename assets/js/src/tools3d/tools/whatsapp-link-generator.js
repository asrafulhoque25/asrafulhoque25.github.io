// WhatsApp click-to-chat link, button code and QR code. The 3D card shows the
// chat the customer will see, with your message ready to send and the QR code.
import { $, $$, reveals, mountScene, copyText, download } from '../core/ui.js';
import { qrMatrix, drawQr, qrSvg } from '../core/qr.js';

const root = $('[data-wa]');
let scene = null;
let last = '';
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function wrap(x, text, max) {
  const out = [];
  text.split('\n').forEach((para) => {
    let line = '';
    para.split(' ').forEach((w) => { const t = line ? `${line} ${w}` : w; if (x.measureText(t).width > max && line) { out.push(line); line = w; } else line = t; });
    out.push(line);
  });
  return out;
}

function run() {
  let num = $('[data-num]', root).value.replace(/[^\d]/g, '');
  const notes = [];
  // A common slip: the local 0 kept after the country code (88 017… → 880 17…)
  if (/^8800/.test(num)) { num = `880${num.slice(4)}`; notes.push(['note', 'Removed the extra 0 after the country code 880.']); }
  if (/^01\d{9}$/.test(num)) { num = `88${num}`; notes.push(['note', 'Added Bangladesh’s country code 88 in front of your 01… number.']); }
  else if (/^0/.test(num)) notes.push(['check', 'Start with the country code, not 0.']);
  const msg = $('[data-msg]', root).value;
  const label = $('[data-label]', root).value.trim() || 'Chat on WhatsApp';
  const name = $('[data-name]', root).value.trim() || 'Your shop';
  const out = $('[data-link]', root);
  if (!num) {
    out.textContent = 'Type your WhatsApp number to make the link.';
    $('[data-code]', root).value = '';
    $('[data-test]', root).removeAttribute('href');
    $('[data-notes]', root).innerHTML = '';
    last = '';
    paint('', msg, name);
    return;
  }
  if (num.length < 8 || num.length > 15) notes.push(['check', 'That number looks too short or too long. Use the full international number, digits only.']);
  const link = `https://wa.me/${num}${msg.trim() ? `?text=${encodeURIComponent(msg)}` : ''}`;
  last = link;
  out.textContent = link;
  $('[data-test]', root).href = link;
  const style = 'display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;background:#25D366;color:#fff;font:600 16px/1 system-ui,sans-serif;text-decoration:none';
  $('[data-code]', root).value = `<a href="${esc(link)}" target="_blank" rel="noopener"\n   style="${style}">\n  ${esc(label)}\n</a>`;
  $('[data-btn]', root).innerHTML = `<a href="${esc(link)}" target="_blank" rel="noopener" style="${style}">${esc(label)}</a>`;
  $('[data-notes]', root).innerHTML = (notes.length ? notes : [['good', 'Test the link on your phone before you share it.']]).map(([s, t]) => `<li class="is-${s}"><b>${s === 'good' ? 'Good' : s === 'note' ? 'Note' : 'Check'}</b><span>${t}</span></li>`).join('');
  $('[data-len]', root).textContent = `${link.length} characters`;
  paint(num, msg, name);
}
function paint(num, msg, name) {
  if (!scene) return;
  const m = last ? qrMatrix(last, 'M') : null;
  scene.set({
    draw: (x, w, h) => {
      // WhatsApp-style chat screen
      x.fillStyle = '#0b141a'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#1f2c34'; x.fillRect(0, 0, w, 120);
      x.fillStyle = '#25d366'; x.beginPath(); x.arc(70, 60, 34, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#0b141a'; x.font = '800 34px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(name.charAt(0).toUpperCase(), 70, 72); x.textAlign = 'left';
      x.fillStyle = '#e9edef'; x.font = '700 32px Inter, "Noto Sans Bengali", system-ui, sans-serif'; x.fillText(name.slice(0, 22), 124, 56);
      x.fillStyle = '#8696a0'; x.font = '500 24px Inter, system-ui, sans-serif'; x.fillText(num ? `+${num}` : 'your number', 124, 90);
      // Message waiting in the box
      x.font = '500 28px Inter, "Noto Sans Bengali", system-ui, sans-serif';
      const lines = wrap(x, msg.trim() || 'Hi! (no message set)', w - 200).slice(0, 7);
      const bh = lines.length * 38 + 44;
      const by = h - 130 - bh;
      x.fillStyle = '#005c4b'; x.beginPath(); x.roundRect(w - 80 - (w - 170), by, w - 170, bh, 22); x.fill();
      x.fillStyle = '#e9edef'; lines.forEach((l, i) => x.fillText(l, 110, by + 50 + i * 38));
      x.fillStyle = '#1f2c34'; x.beginPath(); x.roundRect(30, h - 100, w - 150, 70, 35); x.fill();
      x.fillStyle = '#8696a0'; x.font = '500 26px Inter, system-ui, sans-serif'; x.fillText('Message', 70, h - 56);
      x.fillStyle = '#25d366'; x.beginPath(); x.arc(w - 70, h - 65, 36, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#0b141a'; x.beginPath(); x.moveTo(w - 84, h - 82); x.lineTo(w - 50, h - 65); x.lineTo(w - 84, h - 48); x.closePath(); x.fill();
      if (m) drawQr(x, m, w - 230, 150, 190, { quiet: 2 });
    },
    shadow: { x: 0, y: 24, blur: 50, spread: -10, color: 'rgba(0,0,0,.5)' },
    text: num ? `<b>wa.me/${num}</b><span>${msg.trim() ? 'with your message ready' : 'no message set'}</span>` : '<b>wa.me/…</b><span>type your number</span>',
  });
}
$$('[data-num], [data-msg], [data-label], [data-name]', root).forEach((el) => el.addEventListener('input', run));
$$('[data-m]', root).forEach((b) => b.addEventListener('click', () => { $('[data-msg]', root).value = b.dataset.m; run(); }));
$('[data-copy]', root).addEventListener('click', (e) => last && copyText(last, e.currentTarget));
$('[data-copy-code]', root).addEventListener('click', (e) => copyText($('[data-code]', root).value, e.currentTarget));
$('[data-qr-png]', root).addEventListener('click', () => {
  if (!last) return;
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  drawQr(c.getContext('2d'), qrMatrix(last, 'M'), 0, 0, 1024);
  c.toBlob((b) => download(b, 'whatsapp-qr.png'), 'image/png');
});
$('[data-qr-svg]', root).addEventListener('click', () => last && download(new Blob([qrSvg(qrMatrix(last, 'M'))], { type: 'image/svg+xml' }), 'whatsapp-qr.svg'));
run();
mountScene($('[data-stage]'), () => import('../scenes/card.js'), (s) => { scene = s; run(); });
reveals();
