// Case converter and URL slug generator: sentence, title, upper, lower, slug,
// camel, Pascal, snake, kebab and constant case. The split-flap board flips to
// the case you pick, with three others below it.
import { $, reveals, mountScene, copyText, link } from '../core/ui.js';

const root = $('[data-case]');
const input = $('#case-in', root);
const out = $('[data-cases]', root);
let scene = null;
let picked = 1;
const SMALL = new Set('a an and as at but by en for if in nor of on or per the to vs via'.split(' '));

// Split camelCase only when the input looks like a code name (no spaces), so "iPhone" in a sentence stays one word
const words = (s) => s
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/([a-z0-9])([A-Z])/g, /\s/.test(s.trim()) ? '$1$2' : '$1 $2')
  .split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
// Brand-style words such as iPhone, YouTube or WordPress keep their own capitals
const mixed = (w) => /\p{Ll}/u.test(w) && /\p{Lu}/u.test(w.slice(1));
const WORD = /[\p{L}\p{N}][\p{L}\p{N}\p{M}'’]*/gu;
const title = (s) => s.replace(WORD, (w, i) => (mixed(w) ? w : i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : cap(w)))
  .replace(/([.:!?]\s+)([\p{Ll}])/gu, (m, p, c) => p + c.toUpperCase());
const sentence = (s) => s.replace(WORD, (w) => (mixed(w) ? w : w.toLowerCase()))
  .replace(/(^\s*|[.!?]\s+)(\p{Ll})(?!\p{Ll}*\p{Lu})/gu, (m, p, c) => p + c.toUpperCase());

const CASES = [
  ['Sentence case', 'For headings in apps and most UI text', sentence],
  ['Title Case', 'Blog titles, headlines, product names', title],
  ['UPPERCASE', 'Short labels and buttons', (s) => s.toUpperCase()],
  ['lowercase', 'Tags, emails, casual text', (s) => s.toLowerCase()],
  ['URL slug', 'Page addresses: /blog/your-slug/', (s) => words(s).join('-').toLowerCase().replace(/-+/g, '-')],
  ['camelCase', 'JavaScript variables', (s) => words(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join('')],
  ['PascalCase', 'Class and component names', (s) => words(s).map(cap).join('')],
  ['snake_case', 'Python, database columns', (s) => words(s).join('_').toLowerCase()],
  ['kebab-case', 'CSS classes, file names', (s) => words(s).join('-').toLowerCase()],
  ['CONSTANT_CASE', 'Constants and env variables', (s) => words(s).join('_').toUpperCase()],
];
const COLORS = ['#8ea2ff', '#f4f2ee', '#3ddc97', '#ffb01f'];
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function run() {
  const t = input.value;
  out.innerHTML = CASES.map(([name, hint, fn], i) => {
    const v = t ? fn(t) : '';
    return `<li class="${i === picked ? 'is-on' : ''}"><button type="button" class="t3-case__pick" data-pick="${i}" aria-pressed="${i === picked}"><b>${name}</b><small>${hint}</small></button><code>${esc(v) || '<em>—</em>'}</code><button type="button" class="t3-btn t3-btn--ghost" data-c="${i}"${v ? '' : ' disabled'}>Copy</button></li>`;
  }).join('');
  $('[data-count]', root).textContent = `${[...t].length} characters · ${words(t).length} words`;
  if (scene) {
    const order = [picked, ...[1, 4, 5, 2, 0].filter((k) => k !== picked)].slice(0, 4);
    scene.set(order.map((k, j) => ({ label: CASES[k][0].toUpperCase(), text: t ? CASES[k][2](t) : '—', color: COLORS[j] })),
      `<b>${CASES[picked][0]}</b><span>${esc((t ? CASES[picked][2](t) : '').slice(0, 40))}</span>`);
  }
}
out.addEventListener('click', (e) => {
  const c = e.target.closest('[data-c]');
  if (c) { copyText(CASES[+c.dataset.c][2](input.value), c); picked = +c.dataset.c; run(); return; }
  const p = e.target.closest('[data-pick]');
  if (p) { picked = +p.dataset.pick; run(); }
});
input.addEventListener('input', run);
$('[data-clear]', root).addEventListener('click', () => { input.value = ''; run(); input.focus(); });
const shared = link.get('t');
if (shared) input.value = shared;
run();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; run(); });
reveals();
