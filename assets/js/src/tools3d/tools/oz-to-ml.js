// Ounces to ml: US or UK fluid ounces, with a 3D measuring jug
import { $, $$, converter, fmt, reveals, mountScene, link } from '../core/ui.js';

const PER = { us: 29.5735295625, uk: 28.4130625 };
let sys = link.get('sys') === 'uk' ? 'uk' : 'us';
let scene = null;
let last = { a: 8, b: 8 * PER.us };

const aLabel = $('[data-a-label]');
const formula = $('[data-formula]');

function tagText(a, b, dp) {
  return `<b>${fmt(a, dp)} ${sys === 'uk' ? 'UK ' : ''}fl oz</b><span>${fmt(b, dp)} ml</span>`;
}

let c = null;
c = converter({
  a: 'fl oz', b: 'ml', key: 'oz', keyB: 'ml', start: 8, dp: 2,
  toB: (x) => x * PER[sys],
  toA: (y) => y / PER[sys],
  answer: (a, b, dir, dp) => (dir === 'ab'
    ? `${fmt(a, dp)} ${sys === 'uk' ? 'UK ' : ''}fl oz = ${fmt(b, dp)} ml`
    : `${fmt(b, dp)} ml = ${fmt(a, dp)} ${sys === 'uk' ? 'UK ' : ''}fl oz`),
  also: (a, b) => (sys === 'us'
    ? [[fmt(b / 1000, 4), 'L'], [fmt(a / 8, 3), 'US cups'], [fmt(a * 2, 2), 'tbsp'], [fmt(a * 6, 2), 'tsp'], [fmt(a / 128, 4), 'US gal']]
    : [[fmt(b / 1000, 4), 'L'], [fmt(a / 20, 3), 'UK pints'], [fmt(a / 160, 4), 'UK gal'], [fmt(b / PER.us, 2), 'US fl oz']]),
  onChange: (a, b) => {
    last = { a, b };
    if (scene) scene.set(b, tagText(a, b, c ? c.dp : 2), sys);
  },
});

function setSystem(next) {
  sys = next;
  $$('[data-sys]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sys === sys)));
  aLabel.textContent = sys === 'uk' ? 'UK fluid ounces' : 'US fluid ounces';
  formula.textContent = sys === 'uk'
    ? 'One UK fluid ounce is 28.4131 ml, so multiply by 28.4131.'
    : 'One US fluid ounce is 29.5735 ml, so multiply by 29.5735.';
  link.set({ sys: sys === 'uk' ? 'uk' : null });
  c.refresh();
}
$$('[data-sys]').forEach((b) => b.addEventListener('click', () => setSystem(b.dataset.sys)));
if (sys === 'uk') setSystem('uk');

mountScene($('[data-stage]'), () => import('../scenes/jug.js'), (s) => {
  scene = s;
  scene.set(last.b, tagText(last.a, last.b, c.dp), sys);
});
reveals();
