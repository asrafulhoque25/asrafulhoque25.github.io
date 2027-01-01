// Shopify product CSV checker page. The checking itself is the tested classic
// script (/assets/js/tools/csv-checker.js) that fills #csv-out; this module
// reads its results and shows them in 3D: each issue is a strip on a sheet,
// errors red, warnings amber, with the counts on the tag.
import { $, $$, reveals, mountScene } from '../core/ui.js';

const out = $('#csv-out');
let scene = null;
const HEAD = ['URL handle', 'Title', 'Option1 name', 'Option1 value', 'Price', 'SKU', 'Inventory quantity', 'Product image URL', 'Status'];

function read() {
  if (!scene) return;
  const stats = $$('.stat', out).map((s) => ({ n: s.querySelector('b')?.textContent.trim(), k: s.querySelector('span')?.textContent.trim() }));
  if (!stats.length) {
    const bad = $('.verdict--bad', out);
    if (bad) { scene.set([{ key: 'x', text: bad.textContent.trim().slice(0, 60), state: 'del' }], '<b>Could not check</b><span>see the message</span>'); return; }
    // Before a file is chosen: the columns Shopify expects
    scene.set(HEAD.map((h, i) => ({ key: `h${i}`, text: h, state: i === 0 ? 'head' : 'keep' })), '<b>Product CSV</b><span>drop a file to check it</span>');
    return;
  }
  const get = (k) => (stats.find((s) => s.k === k) || {}).n || '0';
  const rows = $$('.issues tbody tr', out).slice(0, 11).map((tr, i) => {
    const td = [...tr.children].map((c) => c.textContent.trim());
    const sev = tr.className.includes('error') || /error|fix/i.test(td[0]) ? 'del' : /warn|check/i.test(td[0]) ? 'dup' : 'keep';
    return { key: `i${i}:${td.join('|')}`, text: `Line ${td[1]} · ${td[2]}: ${td[3]}`.slice(0, 80), state: sev };
  });
  const errs = +get('Errors'); const warns = +get('Warnings');
  const head = { key: 'head', text: `${get('Products')} products · ${get('Variants')} variants · ${get('Images')} images`, state: 'head' };
  scene.set([head, ...(rows.length ? rows : [{ key: 'ok', text: 'No problems found', state: 'add' }])], `<b>${errs} error${errs === 1 ? '' : 's'} · ${warns} warning${warns === 1 ? '' : 's'}</b><span>${get('Products')} products checked</span>`);
}
new MutationObserver(() => requestAnimationFrame(read)).observe(out, { childList: true, subtree: true });
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; read(); });
reveals();
