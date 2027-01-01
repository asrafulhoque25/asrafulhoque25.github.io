// Land area converter with Bangladeshi units (decimal, katha, bigha) and
// international ones. A 3D plot of land, drawn to scale, grows as you type.
import { $, $$, fmt, parseNum, copyText, reveals, mountScene, link } from '../core/ui.js';

// Square feet in one of each unit
const UNITS = [
  ['katha', 'Katha (কাঠা)', 720], ['decimal', 'Decimal (শতাংশ)', 435.6], ['bigha', 'Bigha (বিঘা)', 14400],
  ['ojutangsho', 'Ojutangsho (অযুতাংশ)', 4.356], ['sqft', 'Square feet', 1], ['sqm', 'Square metres', 10.76391041671],
  ['sqyd', 'Square yards', 9], ['acre', 'Acre', 43560], ['hectare', 'Hectare', 107639.1041671],
];
const root = $('[data-land]');
const inp = $('#la-v', root);
const from = $('[data-from]', root);
const list = $('[data-units]', root);
let scene = null;
let sqft = 0;

from.innerHTML = UNITS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
const unit = (k) => UNITS.find((u) => u[0] === k);
const short = (n) => n.replace(/ \(.*\)/, '').toLowerCase();

function paint() {
  const v = parseNum(inp.value);
  const u = unit(from.value);
  sqft = Number.isFinite(v) && v >= 0 ? v * u[2] : 0;
  root.classList.toggle('is-empty', !Number.isFinite(v));
  list.innerHTML = UNITS.map(([k, n, f]) => {
    const val = sqft / f;
    const dp = val >= 1000 ? 0 : val >= 10 ? 2 : 4;
    return `<li class="${k === from.value ? 'is-from' : ''}"><button type="button" data-use="${k}" title="Convert from ${n}"><b>${fmt(val, dp)}</b><span>${n}</span></button><button type="button" class="t3-icon-btn" data-copy-u="${k}" aria-label="Copy ${n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button></li>`;
  }).join('');
  // The answer shows three other units people ask for most
  const others = ['sqft', 'katha', 'decimal', 'sqm'].filter((x) => x !== from.value).slice(0, 3).map(unit);
  $('[data-answer]', root).textContent = Number.isFinite(v)
    ? `${fmt(v, 4)} ${short(u[1])} = ${others.map((o) => `${fmt(sqft / o[2], o[0] === 'sqft' ? 2 : 3)} ${o[0] === 'sqft' ? 'sq ft' : o[0] === 'sqm' ? 'm²' : short(o[1])}`).join(' = ')}`
    : 'Type an area';
  link.set({ v: inp.value, u: from.value });
  if (scene) scene.set(sqft, `<b>${fmt(v || 0, 3)} ${short(u[1])}</b><span>${fmt(sqft, 0)} sq ft · ${fmt(sqft / 10.76391041671, 1)} m²</span>`);
}

inp.addEventListener('input', paint);
from.addEventListener('change', paint);
list.addEventListener('click', (e) => {
  const use = e.target.closest('[data-use]');
  const cp = e.target.closest('[data-copy-u]');
  if (use) {
    const u = unit(use.dataset.use);
    inp.value = +(sqft / u[2]).toFixed(4);
    from.value = u[0];
    paint();
    inp.focus();
  }
  if (cp) { const u = unit(cp.dataset.copyU); copyText(`${fmt(sqft / u[2], 4)} ${short(u[1])}`, cp); }
});
$$('[data-q]', root).forEach((b) => b.addEventListener('click', () => {
  inp.value = b.dataset.v;
  from.value = b.dataset.q;
  paint();
}));
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-answer]', root).textContent, e.currentTarget));
if (link.get('v')) inp.value = link.get('v');
if (link.get('u') && unit(link.get('u'))) from.value = link.get('u');
paint();
mountScene($('[data-stage]'), () => import('../scenes/plot.js'), (s) => { scene = s; paint(); });
reveals();
