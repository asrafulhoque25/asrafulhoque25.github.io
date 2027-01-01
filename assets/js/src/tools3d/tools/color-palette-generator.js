// Colour palette generator: from one base colour, make complementary,
// analogous, triadic, split, tetradic, shades or tints, and export them as
// CSS variables, Tailwind colours or JSON. The 3D fan deck shows the chips.
import { $, $$, copyText, reveals, mountScene, link } from '../core/ui.js';

const root = $('[data-pal]');
const picker = $('[data-base]', root);
let scene = null;
let scheme = link.get('s') || 'analogous';
let colors = [];

const hexToHsl = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255; const g = ((n >> 8) & 255) / 255; const b = (n & 255) / 255;
  const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const l = (mx + mn) / 2;
  let h = 0; let s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
};
const hslToHex = (h, s, l) => {
  const S = s / 100; const L = l / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = S * Math.min(L, 1 - L);
  const f = (n) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `#${[f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;
};
const NAMES = { complementary: 'Complementary', analogous: 'Analogous', triadic: 'Triadic', split: 'Split complementary', tetradic: 'Tetradic', shades: 'Shades', tints: 'Tints' };
function build() {
  const [h, s, l] = hexToHsl(picker.value);
  const rot = (d, ll = l, ss = s) => hslToHex((h + d + 360) % 360, Math.max(0, Math.min(100, ss)), Math.max(0, Math.min(100, ll)));
  const sets = {
    complementary: [rot(0, l + 20), rot(0), rot(0, l - 18), rot(180, l + 12), rot(180)],
    analogous: [rot(-40), rot(-20), rot(0), rot(20), rot(40)],
    triadic: [rot(0), rot(0, l + 22), rot(120), rot(240), rot(240, l + 22)],
    split: [rot(0), rot(150), rot(210), rot(150, l + 20), rot(210, l + 20)],
    tetradic: [rot(0), rot(90), rot(180), rot(270), rot(0, l + 25)],
    shades: [90, 75, 60, 45, 30, 18, 8].map((x) => rot(0, l * x / 60)),
    tints: [0, 1, 2, 3, 4, 5, 6].map((i) => rot(0, l + (96 - l) * (i / 6))),
  };
  colors = sets[scheme];
  root.style.setProperty('--pick', picker.value);
  $('[data-chips]', root).innerHTML = colors.map((c) => `<button type="button" style="background:${c}" data-hex="${c}" title="Copy ${c}"><span>${c.toUpperCase()}</span></button>`).join('');
  const name = $('[data-name]', root).value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'brand';
  const fmtSel = $('[data-fmt]', root).value;
  $('[data-code]', root).value = fmtSel === 'css' ? `:root {\n${colors.map((c, i) => `  --${name}-${(i + 1) * 100}: ${c};`).join('\n')}\n}`
    : fmtSel === 'tw' ? `colors: {\n  ${name}: {\n${colors.map((c, i) => `    ${(i + 1) * 100}: '${c}',`).join('\n')}\n  },\n},` : JSON.stringify(colors);
  link.set({ c: picker.value.slice(1), s: scheme });
  if (scene) scene.set(colors.map((c, i) => ({ hex: c, label: `${name} ${(i + 1) * 100}` })), `<b>${NAMES[scheme]}</b><span>${colors.length} colours from ${picker.value.toUpperCase()}</span>`);
}
$$('[data-scheme]', root).forEach((b) => {
  b.setAttribute('aria-pressed', String(b.dataset.scheme === scheme));
  b.addEventListener('click', () => { scheme = b.dataset.scheme; $$('[data-scheme]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); build(); });
});
[picker, $('[data-name]', root), $('[data-fmt]', root)].forEach((el) => el.addEventListener('input', build));
$('[data-chips]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-hex]'); if (b) copyText(b.dataset.hex, b); });
$('[data-random]', root).addEventListener('click', () => { picker.value = hslToHex(Math.random() * 360, 55 + Math.random() * 35, 45 + Math.random() * 15); build(); });
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-code]', root).value, e.currentTarget));
if (/^[0-9a-f]{6}$/i.test(link.get('c') || '')) picker.value = `#${link.get('c')}`;
build();
mountScene($('[data-stage]'), () => import('../scenes/swatches.js'), (s) => { scene = s; build(); });
reveals();
