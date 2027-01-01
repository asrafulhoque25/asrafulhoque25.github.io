// Roman numeral converter: numbers to Roman numerals and back (1 to 3,999),
// with the breakdown, dates in Roman numerals, and a check for invalid numerals.
import { $, $$, copyText, reveals, mountScene, link } from '../core/ui.js';

const root = $('[data-roman]');
const numIn = $('#ro-n', root);
const romIn = $('#ro-r', root);
let scene = null;
const MAP = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
function toRoman(n) {
  let left = n;
  const parts = [];
  MAP.forEach(([v, s]) => { while (left >= v) { parts.push([v, s]); left -= v; } });
  return parts;
}
function fromRoman(s) {
  const t = s.toUpperCase().replace(/\s/g, '');
  if (!/^[MDCLXVI]+$/.test(t)) return null;
  const val = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
  let total = 0;
  for (let i = 0; i < t.length; i++) { const v = val[t[i]]; const n = val[t[i + 1]] || 0; total += v < n ? -v : v; }
  // Only accept the standard form: it must turn back into the same letters
  const std = toRoman(total).map((p) => p[1]).join('');
  return { total, valid: std === t, std };
}
function show(n, roman, parts, note) {
  $('[data-answer]', root).textContent = n ? `${n.toLocaleString('en-US')} = ${roman}` : 'Type a number from 1 to 3,999';
  $('[data-break]', root).innerHTML = parts.map(([v, s]) => `<li><b>${s}</b><span>${v.toLocaleString('en-US')}</span></li>`).join('<li class="t3-plus">+</li>');
  $('[data-note]', root).textContent = note || '';
  link.set({ n: n || null });
  if (scene) scene.set([{ label: 'NUMBER', text: n ? String(n) : '', color: '#f4f2ee' }, { label: 'ROMAN', text: roman, color: '#ffb01f' }], `<b>${roman || '—'}</b><span>${n || ''}</span>`);
}
function fromNum() {
  const n = Math.floor(+numIn.value);
  if (!n || n < 1 || n > 3999) { romIn.value = ''; show(0, '', [], n > 3999 ? 'Standard Roman numerals stop at 3,999 (MMMCMXCIX). Bigger numbers used a bar over the letters to mean × 1,000.' : ''); return; }
  const parts = toRoman(n);
  romIn.value = parts.map((p) => p[1]).join('');
  show(n, romIn.value, parts);
}
function fromRom() {
  const r = fromRoman(romIn.value);
  if (!r) { numIn.value = ''; show(0, '', [], romIn.value ? 'Use only the letters I, V, X, L, C, D and M.' : ''); return; }
  numIn.value = r.total;
  show(r.total, r.std, toRoman(r.total), r.valid ? '' : `“${romIn.value.toUpperCase()}” is not written the standard way. The usual form is ${r.std}.`);
}
function dateRoman() {
  const v = $('#ro-d', root).value;
  if (!v) return;
  const [y, m, d] = v.split('-').map(Number);
  const R = (n) => toRoman(n).map((p) => p[1]).join('');
  $('[data-date]', root).textContent = `${R(d)} · ${R(m)} · ${R(y)}   (day · month · year)`;
}
numIn.addEventListener('input', fromNum);
romIn.addEventListener('input', fromRom);
$('#ro-d', root).addEventListener('input', dateRoman);
$$('[data-q]', root).forEach((b) => b.addEventListener('click', () => { numIn.value = b.dataset.q; fromNum(); }));
$('[data-copy]', root).addEventListener('click', (e) => copyText(romIn.value, e.currentTarget));
$('[data-copy-date]', root).addEventListener('click', (e) => copyText($('[data-date]', root).textContent.split('   ')[0], e.currentTarget));
if (link.get('n')) numIn.value = link.get('n');
fromNum();
const today = new Date();
$('#ro-d', root).value = today.toISOString().slice(0, 10);
dateRoman();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; numIn.value ? fromNum() : fromRom(); });
reveals();
