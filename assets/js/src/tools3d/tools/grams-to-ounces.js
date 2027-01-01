// Grams to ounces, with a 3D scale in kitchen mode (grams and ounces)
import { fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const OZ = 28.349523125;
const lbOz = (oz) => `${Math.floor(oz / 16)} lb ${fmt(oz % 16, 1)} oz`;

convTool({
  a: 'g', b: 'oz', key: 'g', keyB: 'oz', start: 250, dp: 2,
  toB: (x) => x / OZ,
  toA: (y) => y * OZ,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} g = ${fmt(b, dp)} oz` : `${fmt(b, dp)} oz = ${fmt(a, dp)} g`),
  also: (a, b) => [[fmt(a / 1000, 3), 'kg'], [lbOz(b), ''], [fmt(a / 31.1034768, 3), 'troy oz'], [fmt(a / 11.6638, 3), 'vori (tola)']],
  scene: () => import('../scenes/scale.js'),
  push: (s, a, b, dp, first) => s.set(a / 1000, `<b>${fmt(a, dp)} g</b><span>${fmt(b, dp)} oz</span>`, 'g'),
});
