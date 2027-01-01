// px to rem converter with a base font size, and a 3D card showing text at
// that size next to the default 16 px.
import { $, fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const base = () => Math.max(1, +$('[data-base]').value || 16);
const c = convTool({
  a: 'px', b: 'rem', key: 'px', keyB: 'rem', start: 24, dp: 4,
  toB: (x) => x / base(),
  toA: (y) => y * base(),
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, 2)}px = ${fmt(b, dp)}rem` : `${fmt(b, dp)}rem = ${fmt(a, 2)}px`) + ` (base ${base()}px)`,
  also: (a) => [[fmt(a * 0.75, 2), 'pt'], [fmt((a / base()) * 100, 1), '%'], [fmt(a / base(), 4), 'em (same base)'], [`font-size: ${+(a / base()).toFixed(4)}rem;`, '']],
  scene: () => import('../scenes/card.js'),
  push: (s, a, b, dp) => s.set({
    draw: (x, w, h) => {
      x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#9aa0b4'; x.font = '600 34px Inter, system-ui, sans-serif'; x.fillText(`16px base`, 50, 70);
      x.fillStyle = '#15171f'; x.font = `800 ${Math.max(8, Math.min(520, a * 4))}px Inter, system-ui, sans-serif`; x.textBaseline = 'middle'; x.fillText('Aa', 50, h * 0.58);
      x.fillStyle = '#4d6bff'; x.font = '800 44px Inter, system-ui, sans-serif'; x.textBaseline = 'alphabetic'; x.fillText(`${fmt(a, 1)}px = ${fmt(b, 3)}rem`, 50, h - 50);
    },
    shadow: { x: 0, y: 14, blur: 30, spread: 0, color: 'rgba(0,0,0,.4)' },
    text: `<b>${fmt(a, 2)}px</b><span>${fmt(b, dp)}rem</span>`,
  }),
});
$('[data-base]').addEventListener('input', () => c.refresh());
