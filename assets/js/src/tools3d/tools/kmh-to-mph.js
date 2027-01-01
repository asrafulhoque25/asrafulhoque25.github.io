// km/h to mph, with a 3D speedometer
import { fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const K = 0.621371192;
const GAUGE = { a: 'km/h', b: 'mph', k: K, title: 'SPEED', accent: '#ff4f7b', ranges: [40, 80, 160, 260, 400, 1200, 3000] };

convTool({
  a: 'km/h', b: 'mph', key: 'kmh', keyB: 'mph', start: 100, dp: 1,
  toB: (x) => x * K,
  toA: (y) => y / K,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} km/h = ${fmt(b, dp)} mph` : `${fmt(b, dp)} mph = ${fmt(a, dp)} km/h`),
  also: (a) => [[fmt(a / 3.6, 2), 'm/s'], [fmt(a / 1.852, 1), 'knots'], [fmt(a / 1.09728, 1), 'ft/s'],
    [a > 0 ? `${fmt(60 / a * 100, 0)} min` : '—', 'for 100 km']],
  scene: () => import('../scenes/gauge.js'),
  push: (s, a, b, dp, first) => s.set(a, `<b>${fmt(a, dp)} km/h</b><span>${fmt(b, dp)} mph</span>`, first ? GAUGE : undefined),
});
