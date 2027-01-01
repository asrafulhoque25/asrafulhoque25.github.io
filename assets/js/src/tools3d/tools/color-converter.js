// Colour converter: HEX, RGB, HSL, HSV and CMYK, all kept in step, with shades,
// contrast checks, the closest CSS colour name and a 3D colour space
import { $, $$, copyText, reveals, mountScene, link, toast } from '../core/ui.js';

// The 148 CSS colour names
const NAMES = 'aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c cyan 00ffff darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkkhaki bdb76b darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0 forestgreen 228b22 fuchsia ff00ff gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000 greenyellow adff2f honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00 lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90 lightpink ffb6c1 lightsalmon ffa07a lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightsteelblue b0c4de lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6 palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080 rebeccapurple 663399 red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow ffff00 yellowgreen 9acd32'.split(' ');
const NAMED = [];
for (let i = 0; i < NAMES.length; i += 2) NAMED.push([NAMES[i], NAMES[i + 1]]);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const hex2 = (n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0');
const toHex = ({ r, g, b }) => `#${hex2(r)}${hex2(g)}${hex2(b)}`.toUpperCase();

function rgbToHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b);
  let h = 0; let s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s: s * 100, l: l * 100 };
}
function hslToRgb({ h, s, l }) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
}
function rgbToHsv({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn;
  let h = 0;
  if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return { h, s: mx ? (d / mx) * 100 : 0, v: mx * 100 };
}
function hsvToRgb({ h, s, v }) {
  s /= 100; v /= 100;
  const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255 };
}
function rgbToCmyk({ r, g, b }) {
  const rr = r / 255; const gg = g / 255; const bb = b / 255;
  const k = 1 - Math.max(rr, gg, bb);
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 };
  return { c: ((1 - rr - k) / (1 - k)) * 100, m: ((1 - gg - k) / (1 - k)) * 100, y: ((1 - bb - k) / (1 - k)) * 100, k: k * 100 };
}
function cmykToRgb({ c, m, y, k }) {
  return { r: 255 * (1 - c / 100) * (1 - k / 100), g: 255 * (1 - m / 100) * (1 - k / 100), b: 255 * (1 - y / 100) * (1 - k / 100) };
}
const lum = ({ r, g, b }) => {
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

// Reads anything people paste: #abc, #aabbcc, rgb(…), hsl(…), a CSS name, or three numbers
function parse(str) {
  const s = str.trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/) || s.match(/^([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)$/);
  if (m) return { r: clamp(+m[1], 0, 255), g: clamp(+m[2], 0, 255), b: clamp(+m[3], 0, 255) };
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/);
  if (m) return hslToRgb({ h: +m[1] % 360, s: clamp(+m[2], 0, 100), l: clamp(+m[3], 0, 100) });
  m = s.match(/^hsv\(\s*([\d.]+)[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/);
  if (m) return hsvToRgb({ h: +m[1] % 360, s: clamp(+m[2], 0, 100), v: clamp(+m[3], 0, 100) });
  m = s.match(/^cmyk\(\s*([\d.]+)%?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?[\s,]+([\d.]+)%?/);
  if (m) return cmykToRgb({ c: +m[1], m: +m[2], y: +m[3], k: +m[4] });
  const named = NAMED.find(([n]) => n === s.replace(/\s+/g, ''));
  if (named) return parse(named[1]);
  return null;
}

const r0 = (n) => Math.round(n);
const FORMATS = {
  hex: (c) => toHex(c),
  rgb: (c) => `rgb(${r0(c.r)}, ${r0(c.g)}, ${r0(c.b)})`,
  hsl: (c) => { const h = rgbToHsl(c); return `hsl(${r0(h.h)}, ${r0(h.s)}%, ${r0(h.l)}%)`; },
  hsv: (c) => { const h = rgbToHsv(c); return `hsv(${r0(h.h)}, ${r0(h.s)}%, ${r0(h.v)}%)`; },
  cmyk: (c) => { const k = rgbToCmyk(c); return `cmyk(${r0(k.c)}%, ${r0(k.m)}%, ${r0(k.y)}%, ${r0(k.k)}%)`; },
};

const root = $('[data-color]');
const picker = $('[data-picker]', root);
const swatch = $('[data-swatch]', root);
const bigHex = $('[data-hexbig]', root);
const nameEl = $('[data-name]', root);
const shades = $('[data-shades]', root);
let color = parse(link.get('c') || '') || { r: 77, g: 107, b: 255 };
let scene = null;
let editing = null;

function closestName(c) {
  let best = null;
  let bd = Infinity;
  NAMED.forEach(([n, h]) => {
    const p = parse(h);
    const d = (p.r - c.r) ** 2 * 0.3 + (p.g - c.g) ** 2 * 0.59 + (p.b - c.b) ** 2 * 0.11;
    if (d < bd) { bd = d; best = n; }
  });
  return { name: best, exact: bd < 1 };
}

function paint() {
  const hex = toHex(color);
  swatch.style.background = hex;
  root.style.setProperty('--pick', hex);
  picker.value = hex.toLowerCase();
  bigHex.textContent = hex;
  const nm = closestName(color);
  nameEl.textContent = nm.exact ? nm.name : `Close to ${nm.name}`;
  $$('[data-f]', root).forEach((inp) => { if (inp !== editing) inp.value = FORMATS[inp.dataset.f](color); });
  // Tints (towards white) and shades (towards black), keeping the hue
  const hsl = rgbToHsl(color);
  const steps = [95, 85, 72, 60, 50, 40, 30, 20, 10];
  shades.innerHTML = steps.map((l) => {
    const c = hslToRgb({ h: hsl.h, s: hsl.s, l });
    const hx = toHex(c);
    const on = Math.abs(l - hsl.l) < 5;
    return `<button type="button" style="background:${hx}" data-hex="${hx}" class="${on ? 'is-on' : ''}" title="${hx}" aria-label="Use ${hx}"><span style="color:${lum(c) > 0.35 ? '#111' : '#fff'}">${l}</span></button>`;
  }).join('');
  const w = ratio(color, { r: 255, g: 255, b: 255 });
  const k = ratio(color, { r: 0, g: 0, b: 0 });
  const grade = (x) => (x >= 7 ? 'AAA' : x >= 4.5 ? 'AA' : x >= 3 ? 'AA large text' : 'Too low');
  $('[data-on-white]', root).innerHTML = `<i style="background:#fff;color:${hex}">Aa</i><b>${w.toFixed(2)}:1</b><span>${grade(w)}</span>`;
  $('[data-on-black]', root).innerHTML = `<i style="background:#000;color:${hex}">Aa</i><b>${k.toFixed(2)}:1</b><span>${grade(k)}</span>`;
  $('[data-best-text]', root).textContent = w >= k ? 'White text reads better on this colour.' : 'Black text reads better on this colour.';
  $('[data-css]', root).value = `--brand: ${hex};\n--brand-rgb: ${r0(color.r)} ${r0(color.g)} ${r0(color.b)};\ncolor: ${FORMATS.hsl(color)};`;
  link.set({ c: hex.slice(1).toLowerCase() });
  if (scene) scene.set(color.r / 255, color.g / 255, color.b / 255, `<b>${hex}</b><span>${FORMATS.rgb(color)}</span>`);
}

picker.addEventListener('input', () => { color = parse(picker.value); paint(); });
$$('[data-f]', root).forEach((inp) => {
  inp.addEventListener('focus', () => { editing = inp; });
  inp.addEventListener('blur', () => { editing = null; inp.value = FORMATS[inp.dataset.f](color); inp.classList.remove('is-bad'); });
  inp.addEventListener('input', () => {
    let v = inp.value;
    // A bare "12 50 40" in the HSL box means hsl(12, 50%, 40%), and so on
    if (inp.dataset.f !== 'hex' && /^[\d.\s,%]+$/.test(v.trim())) v = `${inp.dataset.f}(${v})`;
    const c = parse(v);
    inp.classList.toggle('is-bad', !c);
    if (c) { color = c; paint(); }
  });
});
$$('[data-copy-f]', root).forEach((btn) => btn.addEventListener('click', () => copyText(FORMATS[btn.dataset.copyF](color), btn)));
shades.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { color = parse(b.dataset.hex); paint(); } });
$('[data-random]', root).addEventListener('click', () => { color = hslToRgb({ h: Math.random() * 360, s: 55 + Math.random() * 40, l: 40 + Math.random() * 25 }); paint(); });
const drop = $('[data-eyedrop]', root);
if ('EyeDropper' in window) {
  drop.addEventListener('click', async () => {
    try { const r = await new window.EyeDropper().open(); color = parse(r.sRGBHex); paint(); } catch (e) { /* closed without picking */ }
  });
} else {
  drop.hidden = true;
}
$('[data-copy-css]', root).addEventListener('click', (e) => copyText($('[data-css]', root).value, e.currentTarget));
$$('[data-space]', root).forEach((b) => b.addEventListener('click', () => {
  $$('[data-space]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  if (scene) scene.space(b.dataset.space);
}));
// Paste a colour anywhere on the page (outside a text box) to load it
document.addEventListener('paste', (e) => {
  if (e.target.closest('input, textarea')) return;
  const c = parse((e.clipboardData || window.clipboardData).getData('text'));
  if (c) { color = c; paint(); toast('Colour pasted'); }
});

paint();
mountScene($('[data-stage]'), () => import('../scenes/colorspace.js'), (s) => { scene = s; paint(); });
reveals();
