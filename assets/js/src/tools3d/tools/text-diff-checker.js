// Text diff checker: compare two texts line by line (and word by word inside
// changed lines). Added lines are green, removed ones red. The 3D sheet shows
// the same lines as strips.
import { $, $$, copyText, reveals, mountScene } from '../core/ui.js';

const root = $('[data-diff]');
const a = $('#df-a', root);
const b = $('#df-b', root);
const out = $('[data-out]', root);
let scene = null;
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

// Longest common subsequence on two lists, giving keep / del / add steps
function diff(x, y, eq) {
  const n = x.length;
  const m = y.length;
  if (n * m > 4e6) return null;
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = eq(x[i], y[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (eq(x[i], y[j])) { ops.push(['keep', x[i], y[j]]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) { ops.push(['del', x[i]]); i++; } else { ops.push(['add', y[j]]); j++; }
  }
  while (i < n) ops.push(['del', x[i++]]);
  while (j < m) ops.push(['add', y[j++]]);
  return ops;
}
function wordDiff(oldL, newL) {
  const ops = diff(oldL.split(/(\s+)/), newL.split(/(\s+)/), (p, q) => p === q) || [];
  return ops.map(([t, w]) => (t === 'keep' ? esc(w) : t === 'del' ? `<del>${esc(w)}</del>` : `<ins>${esc(w)}</ins>`)).join('');
}

function run() {
  const ic = $('[data-case]', root).checked;
  const iw = $('[data-space]', root).checked;
  const norm = (s) => { let t = s; if (iw) t = t.replace(/\s+/g, ' ').trim(); if (ic) t = t.toLowerCase(); return t; };
  const x = a.value.split('\n');
  const y = b.value.split('\n');
  const ops = diff(x, y, (p, q) => norm(p) === norm(q));
  if (!ops) { out.innerHTML = '<p class="t3-err">These texts are too long to compare here. Try fewer than 2,000 lines each.</p>'; return; }
  let add = 0;
  let del = 0;
  let same = 0;
  const rows = [];
  for (let k = 0; k < ops.length; k++) {
    const [t, v] = ops[k];
    // A removed line followed by an added one is shown as a change, word by word
    if (t === 'del' && ops[k + 1] && ops[k + 1][0] === 'add') {
      rows.push(`<li class="is-del"><span>−</span><code>${wordDiff(v, ops[k + 1][1]).replace(/<ins>.*?<\/ins>/g, '')}</code></li>`);
      rows.push(`<li class="is-add"><span>+</span><code>${wordDiff(v, ops[k + 1][1]).replace(/<del>.*?<\/del>/g, '')}</code></li>`);
      add++; del++; k++;
      continue;
    }
    if (t === 'keep') same++; else if (t === 'add') add++; else del++;
    rows.push(`<li class="is-${t}"><span>${t === 'add' ? '+' : t === 'del' ? '−' : ''}</span><code>${esc(v) || '&nbsp;'}</code></li>`);
  }
  out.innerHTML = `<ol class="t3-difflist">${rows.join('')}</ol>`;
  $('[data-stats]', root).innerHTML = `<b class="is-add">+${add}</b> added · <b class="is-del">−${del}</b> removed · ${same} unchanged`;
  if (scene) {
    const seen = {};
    const list = ops.filter((o) => o[0] !== 'keep' || ops.length < 12).slice(0, 12).map(([t, v]) => { const key = `${t}:${v}`; seen[key] = (seen[key] || 0) + 1; return { key: `${key}#${seen[key]}`, text: v, state: t }; });
    scene.set(list, `<b>+${add} −${del}</b><span>${same} lines the same</span>`);
  }
}
[a, b].forEach((t) => t.addEventListener('input', run));
$$('[data-case], [data-space]', root).forEach((c) => c.addEventListener('change', run));
$('[data-swap-diff]', root).addEventListener('click', () => { const t = a.value; a.value = b.value; b.value = t; run(); });
$('[data-copy]', root).addEventListener('click', (e) => copyText(out.innerText, e.currentTarget));
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; run(); });
reveals();
