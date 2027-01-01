// Square feet to square metres, with a 3D plot of land drawn to scale
import { fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const SQM = 0.09290304;

convTool({
  a: 'sq ft', b: 'm²', key: 'sqft', keyB: 'sqm', start: 1200, dp: 2,
  toB: (x) => x * SQM,
  toA: (y) => y / SQM,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} sq ft = ${fmt(b, dp)} m²` : `${fmt(b, dp)} m² = ${fmt(a, dp)} sq ft`),
  also: (a) => [[fmt(a / 9, 2), 'sq yd'], [fmt(a / 435.6, 3), 'decimal'], [fmt(a / 720, 3), 'katha'], [fmt(a / 43560, 4), 'acre'], [fmt(a * SQM / 10000, 5), 'hectare']],
  scene: () => import('../scenes/plot.js'),
  push: (s, a, b, dp) => s.set(a, `<b>${fmt(a, dp)} sq ft</b><span>${fmt(b, dp)} m²</span>`),
});
