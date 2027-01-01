// psi to bar, with a 3D pressure gauge
import { fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const BAR = 0.0689475729;
const GAUGE = { a: 'psi', b: 'bar', k: BAR, title: 'PRESSURE', accent: '#ffb01f', ranges: [15, 50, 100, 200, 500, 1000, 5000, 15000] };

convTool({
  a: 'psi', b: 'bar', key: 'psi', keyB: 'bar', start: 32, dp: 2,
  toB: (x) => x * BAR,
  toA: (y) => y / BAR,
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, dp)} psi = ${fmt(b, dp)} bar` : `${fmt(b, dp)} bar = ${fmt(a, dp)} psi`),
  also: (a, b) => [[fmt(b * 100, 1), 'kPa'], [fmt(b / 1.01325, 3), 'atm'], [fmt(b * 1.01972, 3), 'kg/cm²'], [fmt(b * 750.062, 0), 'mmHg']],
  scene: () => import('../scenes/gauge.js'),
  push: (s, a, b, dp, first) => s.set(a, `<b>${fmt(a, dp)} psi</b><span>${fmt(b, dp)} bar</span>`, first ? GAUGE : undefined),
});
