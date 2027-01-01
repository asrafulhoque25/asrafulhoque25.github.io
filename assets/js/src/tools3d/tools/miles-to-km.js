// Miles to kilometres, with a car driving down a road of km and mile posts
import { fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const KM = 1.609344;
// How long the distance takes at a walking, cycling and driving pace
const hm = (h) => { const m = Math.round(h * 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim(); };

convTool({
  a: 'mi', b: 'km', key: 'mi', keyB: 'km', start: 10, dp: 2,
  toB: (x) => x * KM,
  toA: (y) => y / KM,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} mi = ${fmt(b, dp)} km` : `${fmt(b, dp)} km = ${fmt(a, dp)} mi`),
  also: (a, b) => [[fmt(b * 1000, 0), 'm'], [fmt(a * 1760, 0), 'yd'], [fmt(a * 5280, 0), 'ft'], [fmt(b / 1.852, 2), 'nautical mi'],
    [hm(b / 5), 'walking'], [hm(b / 15), 'by bike'], [hm(b / 60), 'at 60 km/h']],
  scene: () => import('../scenes/road.js'),
  push: (s, a, b, dp) => s.set(b, `<b>${fmt(a, dp)} mi</b><span>${fmt(b, dp)} km</span>`),
});
