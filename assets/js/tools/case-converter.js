/* Text case converter and URL slug generator. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('case-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const SMALL = new Set('a an and as at but by en for if in nor of on or per the to vs via'.split(' '));

  // split camelCase only when the input looks like a code identifier (no spaces), so "iPhone" in a sentence stays one word
  const words = (s) => s
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/([a-z0-9])([A-Z])/g, /\s/.test(s.trim()) ? '$1$2' : '$1 $2')
    .split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  // brand-style words such as iPhone, YouTube or WordPress keep their own capitals
  const mixed = (w) => /\p{Ll}/u.test(w) && /\p{Lu}/u.test(w.slice(1));
  const WORD = /[\p{L}\p{N}][\p{L}\p{N}\p{M}'’]*/gu;
  const title = (s) => s.replace(WORD, (w, i) => (mixed(w) ? w : i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : cap(w)))
    .replace(/([.:!?]\s+)([\p{Ll}])/gu, (m, p, c) => p + c.toUpperCase());
  const sentence = (s) => s.replace(WORD, (w) => (mixed(w) ? w : w.toLowerCase()))
    .replace(/(^\s*|[.!?]\s+)(\p{Ll})/gu, (m, p, c) => p + c.toUpperCase());

  const CASES = [
    ['Sentence case', sentence],
    ['Title Case', title],
    ['UPPERCASE', (s) => s.toUpperCase()],
    ['lowercase', (s) => s.toLowerCase()],
    ['URL slug', (s) => words(s).join('-').toLowerCase().replace(/-+/g, '-')],
    ['camelCase', (s) => words(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join('')],
    ['PascalCase', (s) => words(s).map(cap).join('')],
    ['snake_case', (s) => words(s).join('_').toLowerCase()],
    ['kebab-case', (s) => words(s).join('-').toLowerCase()],
    ['CONSTANT_CASE', (s) => words(s).join('_').toUpperCase()],
  ];
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function run() {
    const t = $('case-in').value;
    $('case-out').innerHTML = CASES.map(([name, fn], i) => {
      const v = t ? fn(t) : '';
      return `<div class="case-row"><span class="case-row__name">${name}</span><code>${esc(v) || '<span style="opacity:.4">—</span>'}</code><button type="button" class="tbtn" data-c="${i}" ${v ? '' : 'disabled'}>Copy</button></div>`;
    }).join('');
  }
  $('case-out').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const v = CASES[+b.dataset.c][1]($('case-in').value);
    try { await navigator.clipboard.writeText(v); } catch (err) { /* ignore */ }
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1300);
  });
  $('case-in').addEventListener('input', run);
  run();
})();
