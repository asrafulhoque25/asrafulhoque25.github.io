// Centimetres to inches, with a 3D tape measure
import { $, converter, fmt, reveals, mountScene } from '../core/ui.js';

const IN = 2.54;
let scene = null;
let last = { a: 30, b: 30 / IN };
let c = null;

// Inches as feet and inches, and to the nearest 1/16 inch like a tape measure
function feetInches(inches) {
  const ft = Math.floor(inches / 12);
  const rest = inches - ft * 12;
  return `${ft} ft ${fmt(rest, 2)} in`;
}
function sixteenths(inches) {
  const total = Math.round(inches * 16);
  const whole = Math.floor(total / 16);
  let n = total % 16;
  let d = 16;
  while (n && n % 2 === 0) { n /= 2; d /= 2; }
  return n ? `${whole} ${n}/${d} in` : `${whole} in`;
}
const tagText = (a, b, dp) => `<b>${fmt(a, dp)} cm</b><span>${fmt(b, dp)} in</span>`;

c = converter({
  a: 'cm', b: 'in', key: 'cm', keyB: 'in', start: 30, dp: 2,
  toB: (x) => x / IN,
  toA: (y) => y * IN,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} cm = ${fmt(b, dp)} in` : `${fmt(b, dp)} in = ${fmt(a, dp)} cm`),
  also: (a, b) => [[feetInches(b), ''], [sixteenths(b), '(tape)'], [fmt(a * 10, 1), 'mm'], [fmt(a / 100, 4), 'm'], [fmt(b / 36, 4), 'yd']],
  onChange: (a, b) => {
    last = { a, b };
    if (scene) scene.set(a, tagText(a, b, c ? c.dp : 2));
  },
});

// Feet and inches boxes: type 5 ft 9 in and get cm
const ft = $('[data-ft]');
const inch = $('[data-in]');
if (ft && inch) {
  const fromFtIn = () => {
    const v = (parseFloat(ft.value) || 0) * 12 + (parseFloat(inch.value) || 0);
    c.set(v, 'b');
  };
  ft.addEventListener('input', fromFtIn);
  inch.addEventListener('input', fromFtIn);
}

mountScene($('[data-stage]'), () => import('../scenes/tape.js'), (s) => {
  scene = s;
  scene.set(last.a, tagText(last.a, last.b, c.dp));
});
reveals();
