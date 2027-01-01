// Cups to grams for baking: the weight of a US cup depends on what is in it.
// The 3D measuring jug fills to the same volume.
import { $, fmt } from '../core/ui.js';
import { convTool } from '../core/convtool.js';

const ML = 236.5882365; // one US cup
const sel = $('[data-ing]');
const per = () => +sel.value || 120;
const name = () => sel.options[sel.selectedIndex].text.toLowerCase();

const c = convTool({
  a: 'cups', b: 'g', key: 'cups', keyB: 'g', start: 2, dp: 0,
  toB: (x) => x * per(),
  toA: (y) => y / per(),
  answer: (a, b, dir, dp) => (dir === 'ab' ? `${fmt(a, 2)} cups of ${name()} = ${fmt(b, dp)} g` : `${fmt(b, dp)} g of ${name()} = ${fmt(a, 2)} cups`),
  also: (a, b) => [[fmt(a * 16, 1), 'tbsp'], [fmt(a * 48, 0), 'tsp'], [fmt(a * ML, 0), 'ml'], [fmt(b / 28.349523125, 2), 'oz']],
  scene: () => import('../scenes/jug.js'),
  push: (s, a, b, dp) => s.set(a * ML, `<b>${fmt(a, 2)} cups</b><span>${fmt(b, dp)} g of ${name()}</span>`, 'us'),
});

// The ingredient can come from the link, e.g. ?ing=198
const want = new URLSearchParams(location.search).get('ing');
if (want && [...sel.options].some((o) => o.value === want)) sel.value = want;
sel.addEventListener('change', () => {
  const u = new URL(location.href);
  u.searchParams.set('ing', sel.value);
  history.replaceState(null, '', u);
  c.refresh();
});
c.refresh();
