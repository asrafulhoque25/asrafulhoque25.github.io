// km/L to mpg, with a 3D fuel economy gauge
import { fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const MPG = 2.35214583; // 1 km/L in US miles per gallon
const GAUGE = { a: 'km/L', b: 'mpg', k: MPG, title: 'FUEL ECONOMY', accent: '#17c3a2', ranges: [10, 25, 50, 100, 250] };

convTool({
  a: 'km/L', b: 'mpg', key: 'kml', keyB: 'mpg', start: 15, dp: 1,
  toB: (x) => x * MPG,
  toA: (y) => y / MPG,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} km/L = ${fmt(b, dp)} mpg (US)` : `${fmt(b, dp)} mpg (US) = ${fmt(a, dp)} km/L`),
  also: (a) => [[a > 0 ? fmt(100 / a, 2) : '—', 'L/100 km'], [fmt(a * 2.82481053, 1), 'mpg (UK)'], [a > 0 ? fmt(1000 / a, 1) : '—', 'L per 1,000 km']],
  scene: () => import('../scenes/gauge.js'),
  push: (s, a, b, dp, first) => s.set(a, `<b>${fmt(a, dp)} km/L</b><span>${fmt(b, dp)} mpg (US)</span>`, first ? GAUGE : undefined),
});
