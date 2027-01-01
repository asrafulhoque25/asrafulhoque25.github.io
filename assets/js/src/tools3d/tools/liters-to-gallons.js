// Litres to gallons, with a 3D water tank
import { fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const GAL = 3.785411784; // litres in a US gallon
const UKGAL = 4.54609;
const TANK = { a: 'L', b: 'US gal', k: 1 / GAL, ranges: [2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 20000, 100000] };

convTool({
  a: 'L', b: 'gal', key: 'l', keyB: 'gal', start: 20, dp: 2,
  toB: (x) => x / GAL,
  toA: (y) => y * GAL,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} L = ${fmt(b, dp)} US gal` : `${fmt(b, dp)} US gal = ${fmt(a, dp)} L`),
  also: (a) => [[fmt(a / UKGAL, 2), 'UK gal'], [fmt(a * 1000, 0), 'ml'], [fmt(a * 4.22675, 1), 'US cups'], [fmt(a * 33.814, 1), 'US fl oz'], [fmt(a / 1000, 4), 'm³']],
  scene: () => import('../scenes/tank.js'),
  push: (s, a, b, dp, first) => s.set(a, `<b>${fmt(a, dp)} L</b><span>${fmt(b, dp)} US gal</span>`, first ? TANK : undefined),
});
