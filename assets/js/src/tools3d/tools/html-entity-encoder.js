// HTML entity encoder and decoder: escape the characters that break HTML, or
// every non-ASCII character, as named or numeric entities; decode any entity.
import { $, copyText, reveals, mountScene } from '../core/ui.js';

const root = $('[data-ent]');
const plain = $('#ent-plain', root);
const coded = $('#ent-coded', root);
const allBox = $('[data-all]', root);
const namedBox = $('[data-named]', root);
let scene = null;
const NAMED = { '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot', "'": 'apos', '\u00a0': 'nbsp', '©': 'copy', '®': 'reg', '™': 'trade', '€': 'euro', '£': 'pound',
  '¥': 'yen', '°': 'deg', '±': 'plusmn', '×': 'times', '÷': 'divide', '—': 'mdash', '–': 'ndash', '…': 'hellip', '“': 'ldquo', '”': 'rdquo', '‘': 'lsquo', '’': 'rsquo', '•': 'bull', '→': 'rarr', '←': 'larr', '½': 'frac12', '¼': 'frac14', '৳': null };
const decoder = document.createElement('textarea');

function encode(t) {
  let out = '';
  for (const ch of t) {
    const code = ch.codePointAt(0);
    const must = '&<>"\''.includes(ch);
    if (!must && !(allBox.checked && code > 126) && ch !== '\u00a0') { out += ch; continue; }
    const name = namedBox.checked ? NAMED[ch] : null;
    out += name ? `&${name};` : `&#${code};`;
  }
  return out;
}
function decode(t) { decoder.innerHTML = t; return decoder.value; }

function show() {
  const n = (coded.value.match(/&[#a-z0-9]+;/gi) || []).length;
  $('[data-count]', root).textContent = `${n} entit${n === 1 ? 'y' : 'ies'} · ${[...plain.value].length} → ${coded.value.length} characters`;
  $('[data-preview]', root).textContent = decode(coded.value); // what a browser shows for this HTML
  if (scene) scene.set([{ label: 'TEXT', text: plain.value, color: '#f4f2ee' }, { label: 'HTML', text: coded.value, color: '#ffb01f' }], `<b>${n} entities</b><span>${coded.value.length} characters</span>`);
}
const fromPlain = () => { coded.value = encode(plain.value); show(); };
const fromCoded = () => { plain.value = decode(coded.value); show(); };
plain.addEventListener('input', fromPlain);
coded.addEventListener('input', fromCoded);
[allBox, namedBox].forEach((b) => b.addEventListener('change', fromPlain));
$('[data-copy-plain]', root).addEventListener('click', (e) => copyText(plain.value, e.currentTarget));
$('[data-copy-coded]', root).addEventListener('click', (e) => copyText(coded.value, e.currentTarget));
fromPlain();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; show(); });
reveals();
