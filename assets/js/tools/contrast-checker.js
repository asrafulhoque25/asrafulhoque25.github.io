/* Colour contrast checker (WCAG 2.x). Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('cc-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);

  function parse(hex) {
    let h = String(hex).trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map((c) => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  function lum(rgb) {
    const c = rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  const ratio = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };

  // HSL helpers to nudge the text colour lighter or darker until it passes
  function toHsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function toRgb([h, s, l]) {
    if (!s) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  }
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

  function sync(from, to) { $(to).value = $(from).value; }
  ['fg', 'bg'].forEach((k) => {
    $('cc-' + k).addEventListener('input', () => { sync('cc-' + k, 'cc-' + k + '-hex'); run(); });
    $('cc-' + k + '-hex').addEventListener('input', () => { const c = parse($('cc-' + k + '-hex').value); if (c) { $('cc-' + k).value = toHex(c); run(); } });
  });
  $('cc-swap').addEventListener('click', () => {
    const a = $('cc-fg').value; $('cc-fg').value = $('cc-bg').value; $('cc-bg').value = a;
    sync('cc-fg', 'cc-fg-hex'); sync('cc-bg', 'cc-bg-hex'); run();
  });

  function run() {
    const fg = parse($('cc-fg').value), bg = parse($('cc-bg').value);
    if (!fg || !bg) return;
    const r = ratio(fg, bg);
    $('cc-ratio').textContent = r.toFixed(2) + ':1';
    const pv = $('cc-preview');
    pv.style.color = toHex(fg); pv.style.background = toHex(bg);
    const rows = [
      ['Normal text', 'AA', 4.5], ['Normal text', 'AAA', 7], ['Large text (24px, or 19px bold)', 'AA', 3], ['Large text', 'AAA', 4.5], ['Icons, borders and buttons', 'AA', 3],
    ];
    $('cc-results').innerHTML = rows.map(([what, lvl, need]) => {
      const ok = r >= need;
      return `<li><span class="badge badge--${ok ? 'ok' : 'error'}">${ok ? 'Pass' : 'Fail'}</span><span>${what} · WCAG ${lvl} needs ${need}:1</span></li>`;
    }).join('');
    const hint = $('cc-hint');
    if (r >= 4.5) { hint.innerHTML = 'Good to go for body text.'; }
    else {
      const s = suggest(fg, bg, 4.5);
      hint.innerHTML = `For normal text, try <button type="button" class="tbtn" data-use="${s}" style="height:32px;padding:0 12px"><span style="display:inline-block;width:14px;height:14px;border-radius:4px;background:${s};border:1px solid rgba(255,255,255,.3)"></span>${s}</button> as the text colour.`;
    }
  }
  $('cc-hint').addEventListener('click', (e) => {
    const b = e.target.closest('[data-use]'); if (!b) return;
    $('cc-fg').value = b.dataset.use; sync('cc-fg', 'cc-fg-hex'); run();
  });
  run();
})();
