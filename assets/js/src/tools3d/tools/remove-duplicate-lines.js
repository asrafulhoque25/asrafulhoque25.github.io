// Text cleaner: remove duplicate lines, trim spaces, drop empty lines and sort.
// In 3D the duplicate lines lift off the sheet and the rest slide into order.
import { $, $$, copyText, reveals, mountScene, download } from '../core/ui.js';

const root = $('[data-clean]');
const input = $('#cl-in', root);
const output = $('#cl-out', root);
let scene = null;

function run() {
  const opt = (k) => $(`[data-o="${k}"]`, root).checked;
  const ci = opt('case');
  let lines = input.value.split(/\r?\n/);
  const before = lines.length;
  if (opt('trim')) lines = lines.map((l) => l.replace(/\s+/g, ' ').trim());
  const states = [];
  const seen = new Set();
  let dups = 0;
  let empties = 0;
  const kept = [];
  lines.forEach((l, i) => {
    const key = ci ? l.toLowerCase() : l;
    if (opt('empty') && !l.trim()) { empties++; states.push({ i, l, s: 'del' }); return; }
    if (opt('dedupe') && seen.has(key)) { dups++; states.push({ i, l, s: 'dup' }); return; }
    seen.add(key);
    kept.push({ i, l });
  });
  const sort = $('[data-sort]', root).value;
  const coll = new Intl.Collator(undefined, { numeric: true, sensitivity: ci ? 'base' : 'variant' });
  if (sort === 'az') kept.sort((p, q) => coll.compare(p.l, q.l));
  if (sort === 'za') kept.sort((p, q) => coll.compare(q.l, p.l));
  if (sort === 'len') kept.sort((p, q) => p.l.length - q.l.length);
  if (sort === 'rev') kept.reverse();
  if (sort === 'shuffle') for (let k = kept.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [kept[k], kept[j]] = [kept[j], kept[k]]; }
  output.value = kept.map((k) => k.l).join('\n');
  $('[data-stats]', root).innerHTML = `${before} lines in · <b>${kept.length}</b> out · ${dups} duplicate${dups === 1 ? '' : 's'} removed${empties ? ` · ${empties} empty` : ''}`;
  if (scene) {
    // Each input line keeps its own strip, so sorting moves strips and removals lift them off
    scene.set(kept.slice(0, 12).map((k) => ({ key: `L${k.i}`, text: k.l || '(empty)', state: 'keep' })), `<b>${kept.length} lines</b><span>${dups} duplicate${dups === 1 ? '' : 's'} removed</span>`);
  }
}
input.addEventListener('input', run);
$$('[data-o], [data-sort]', root).forEach((el) => el.addEventListener('change', run));
$('[data-copy]', root).addEventListener('click', (e) => copyText(output.value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([output.value], { type: 'text/plain;charset=utf-8' }), 'cleaned.txt'));
$('[data-use]', root).addEventListener('click', () => { input.value = output.value; run(); });
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => {
  scene = s;
  // Show the raw lines first, then clean them, so the duplicates visibly lift off
  s.set(input.value.split(/\r?\n/).slice(0, 12).map((l, i) => ({ key: `L${i}`, text: l || '(empty)', state: 'keep' })), '<b>Before</b><span>your lines</span>');
  setTimeout(run, 1100);
});
reveals();
