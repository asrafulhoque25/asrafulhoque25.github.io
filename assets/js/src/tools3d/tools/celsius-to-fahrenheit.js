// Celsius to Fahrenheit, with a 3D thermometer
import { $, converter, fmt, reveals, mountScene } from '../core/ui.js';

let scene = null;
let last = { a: 20, b: 68 };
let c = null;

// A plain-words feel for the temperature
function feel(cel) {
  if (cel <= -30) return 'Dangerously cold';
  if (cel < 0) return 'Below freezing';
  if (cel < 10) return 'Cold';
  if (cel < 18) return 'Cool';
  if (cel < 25) return 'Comfortable room temperature';
  if (cel < 30) return 'Warm';
  if (cel < 36) return 'Hot';
  if (cel < 38) return 'Normal body temperature';
  if (cel < 45) return 'Very hot, or a fever';
  if (cel < 100) return 'Too hot to touch';
  return 'Water boils (at sea level)';
}
const tagText = (a, b, dp) => `<b>${fmt(a, dp)} °C</b><span>${fmt(b, dp)} °F</span>`;

c = converter({
  a: '°C', b: '°F', key: 'c', keyB: 'f', start: 20, dp: 1,
  toB: (x) => (x * 9) / 5 + 32,
  toA: (y) => ((y - 32) * 5) / 9,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} °C = ${fmt(b, dp)} °F` : `${fmt(b, dp)} °F = ${fmt(a, dp)} °C`),
  also: (a) => [[fmt(a + 273.15, 2), 'K'], [feel(a), '']],
  onChange: (a, b) => {
    last = { a, b };
    if (scene) scene.set(a, tagText(a, b, c ? c.dp : 1));
  },
});

mountScene($('[data-stage]'), () => import('../scenes/thermo.js'), (s) => {
  scene = s;
  scene.set(last.a, tagText(last.a, last.b, c.dp));
});
reveals();
