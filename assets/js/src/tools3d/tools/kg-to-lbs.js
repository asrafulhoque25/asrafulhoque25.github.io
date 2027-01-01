// Kilograms to pounds, with a 3D bathroom scale
import { $, converter, fmt, reveals, mountScene } from '../core/ui.js';

const LB = 2.20462262185;
let scene = null;
let last = { a: 70, b: 70 * LB };
let c = null;

// 154.32 lb also reads as 154 lb 5.1 oz, and as stones for UK readers
function lbOz(lb) {
  const whole = Math.floor(lb);
  const oz = (lb - whole) * 16;
  return `${whole} lb ${fmt(oz, 1)} oz`;
}
function stones(lb) {
  const st = Math.floor(lb / 14);
  return `${st} st ${fmt(lb - st * 14, 1)} lb`;
}
const tagText = (a, b, dp) => `<b>${fmt(a, dp)} kg</b><span>${fmt(b, dp)} lb</span>`;

c = converter({
  a: 'kg', b: 'lb', key: 'kg', keyB: 'lb', start: 70, dp: 2,
  toB: (x) => x * LB,
  toA: (y) => y / LB,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} kg = ${fmt(b, dp)} lb` : `${fmt(b, dp)} lb = ${fmt(a, dp)} kg`),
  also: (a, b) => [[lbOz(b), ''], [stones(b), ''], [fmt(a * 1000, 0), 'g'], [fmt(b * 16, 1), 'oz']],
  onChange: (a, b) => {
    last = { a, b };
    if (scene) scene.set(a, tagText(a, b, c ? c.dp : 2));
  },
});

mountScene($('[data-stage]'), () => import('../scenes/scale.js'), (s) => {
  scene = s;
  scene.set(last.a, tagText(last.a, last.b, c.dp));
});
reveals();
