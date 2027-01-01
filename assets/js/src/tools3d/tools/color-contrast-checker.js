// WCAG colour contrast checker: ratio, AA and AAA results for text, large text
// and UI parts, a suggested fix that passes, and colour-blind previews.
// In 3D a card is printed in your two colours so you can judge it yourself.
import { $, $$, reveals, mountScene, copyText, link } from '../core/ui.js';

const root = $('[data-cc]');
let scene = null;

function parse(hex) {
  let h = String(hex).trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const toHex = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')}`;
function lum(rgb) {
  const c = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const la = lum(a); const lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
function toHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b);
  let h = 0; let s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
  }
  return [h, s, l];
}
function toRgb([h, s, l]) {
  if (!s) return [l * 255, l * 255, l * 255];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s; const p = 2 * l - q;
  const f = (t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}
// Move the lightness of one colour, keeping its hue, until the pair passes
function suggest(fg, bg, need) {
  const [h, s, l] = toHsl(fg);
  const darker = lum(bg) > 0.18;
  for (let i = 1; i <= 100; i++) {
    const nl = darker ? l - i / 100 : l + i / 100;
    if (nl < 0 || nl > 1) break;
    const c = toRgb([h, s, nl]).map(Math.round);
    if (ratio(c, bg) >= need) return toHex(c);
  }
  return darker ? '#000000' : '#ffffff';
}
// Colour-blind simulation (Machado et al. 2009, full severity), in linear light
const SIM = {
  protan: [[0.152, 1.053, -0.205], [0.115, 0.786, 0.099], [-0.004, -0.048, 1.052]],
  deutan: [[0.367, 0.861, -0.228], [0.280, 0.673, 0.047], [-0.012, 0.043, 0.969]],
  tritan: [[1.256, -0.077, -0.179], [-0.078, 0.931, 0.148], [0.005, 0.691, 0.304]],
};
function simulate(rgb, m) {
  const lin = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return m.map((row) => row.reduce((a, k, i) => a + k * lin[i], 0)).map((v) => { v = Math.max(0, Math.min(1, v)); return (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255; });
}

const get = (k) => parse($(`[data-hex="${k}"]`, root).value);
function setColor(k, hex) { $(`[data-hex="${k}"]`, root).value = hex; $(`[data-col="${k}"]`, root).value = hex; }

function run() {
  const fg = get('fg');
  const bg = get('bg');
  if (!fg || !bg) return;
  const r = ratio(fg, bg);
  const F = toHex(fg); const B = toHex(bg);
  $('[data-ratio]', root).textContent = `${r.toFixed(2)}:1`;
  const grade = r >= 7 ? ['AAA', '#3ddc97'] : r >= 4.5 ? ['AA', '#3ddc97'] : r >= 3 ? ['Large text only', '#ffb01f'] : ['Fails', '#ff4f7b'];
  $('[data-grade]', root).textContent = grade[0];
  $('[data-grade]', root).style.background = grade[1];
  const pv = $('[data-preview]', root);
  pv.style.color = F; pv.style.background = B;
  const rows = [['Normal text', 'AA', 4.5], ['Normal text', 'AAA', 7], ['Large text (24 px, or 19 px bold)', 'AA', 3], ['Large text', 'AAA', 4.5], ['Icons, borders, buttons', 'AA', 3]];
  $('[data-results]', root).innerHTML = rows.map(([what, lvl, need]) => `<li class="${r >= need ? 'is-pass' : 'is-fail'}"><b>${r >= need ? 'Pass' : 'Fail'}</b><span>${what}</span><small>${lvl} · ${need}:1</small></li>`).join('');
  const fix = $('[data-fix]', root);
  if (r >= 4.5) fix.innerHTML = 'Good for body text.';
  else {
    const s1 = suggest(fg, bg, 4.5);
    const s2 = suggest(bg, fg, 4.5);
    fix.innerHTML = `To pass AA, use text <button type="button" class="t3-fixchip" data-use="fg" data-v="${s1}"><i style="background:${s1}"></i>${s1}</button> or background <button type="button" class="t3-fixchip" data-use="bg" data-v="${s2}"><i style="background:${s2}"></i>${s2}</button>`;
  }
  $('[data-sim]', root).innerHTML = Object.entries({ protan: 'Protanopia', deutan: 'Deuteranopia', tritan: 'Tritanopia' }).map(([k, n]) => {
    const f2 = simulate(fg, SIM[k]); const b2 = simulate(bg, SIM[k]);
    return `<li style="color:${toHex(f2)};background:${toHex(b2)}"><b>Aa</b><span>${n}</span><small>${ratio(f2, b2).toFixed(1)}:1</small></li>`;
  }).join('');
  $('[data-css]', root).value = `color: ${F};\nbackground-color: ${B};\n/* contrast ${r.toFixed(2)}:1 (${grade[0]}) */`;
  if (scene) {
    scene.set({
      draw: (x, w, h) => {
        x.fillStyle = B; x.fillRect(0, 0, w, h);
        x.fillStyle = F;
        x.font = '800 150px Inter, system-ui, sans-serif'; x.fillText('Aa', 64, 200);
        x.font = '700 44px Inter, system-ui, sans-serif'; x.fillText('Shop the new', 64, 300); x.fillText('linen collection', 64, 356);
        x.font = '500 30px Inter, system-ui, sans-serif'; ['Free delivery in Dhaka over', '৳3,000. Easy returns.'].forEach((l, i) => x.fillText(l, 64, 430 + i * 42));
        x.strokeStyle = F; x.lineWidth = 5; x.beginPath(); x.roundRect(64, h - 170, 300, 90, 45); x.stroke();
        x.font = '800 34px Inter, system-ui, sans-serif'; x.fillText('Shop now', 132, h - 113);
        x.font = '800 40px Inter, system-ui, sans-serif'; x.textAlign = 'right'; x.fillText(`${r.toFixed(2)}:1`, w - 56, 86); x.textAlign = 'left';
      },
      shadow: { x: 0, y: 24, blur: 50, spread: -10, color: 'rgba(0,0,0,.45)' },
      text: `<b>${r.toFixed(2)}:1</b><span>${grade[0]}</span>`,
    });
  }
  link.set({ fg: F.slice(1), bg: B.slice(1) });
}
['fg', 'bg'].forEach((k) => {
  $(`[data-col="${k}"]`, root).addEventListener('input', (e) => { $(`[data-hex="${k}"]`, root).value = e.target.value; run(); });
  $(`[data-hex="${k}"]`, root).addEventListener('input', (e) => { const c = parse(e.target.value); if (c) { $(`[data-col="${k}"]`, root).value = toHex(c); run(); } });
});
$('[data-swap]', root).addEventListener('click', () => { const a = $('[data-hex="fg"]', root).value; setColor('fg', toHex(get('bg'))); setColor('bg', toHex(parse(a))); run(); });
$('[data-fix]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-use]'); if (b) { setColor(b.dataset.use, b.dataset.v); run(); } });
$$('[data-pair]', root).forEach((b) => b.addEventListener('click', () => { const [f, g] = b.dataset.pair.split(','); setColor('fg', f); setColor('bg', g); run(); }));
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-css]', root).value, e.currentTarget));
const lf = parse(link.get('fg') || ''); const lb = parse(link.get('bg') || '');
if (lf && lb) { setColor('fg', toHex(lf)); setColor('bg', toHex(lb)); }
run();
mountScene($('[data-stage]'), () => import('../scenes/card.js'), (s) => { scene = s; run(); });
reveals();
