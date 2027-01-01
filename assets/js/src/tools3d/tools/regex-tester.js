// Regex tester: JavaScript regular expressions with flags, matches highlighted
// in the text, every match and group listed, and a replace preview. Matching
// lines light up green on the 3D sheet.
import { $, $$, copyText, reveals, mountScene, link } from '../core/ui.js';

const root = $('[data-rx]');
const pat = $('#rx-p', root);
const text = $('#rx-t', root);
const rep = $('#rx-r', root);
let scene = null;
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const flags = () => $$('[data-f]', root).filter((c) => c.checked).map((c) => c.dataset.f).join('');

function run() {
  const err = $('[data-err]', root);
  let re;
  try { re = new RegExp(pat.value, flags()); err.hidden = true; } catch (e) { err.hidden = false; err.textContent = e.message.replace(/^Invalid regular expression: /, ''); return; }
  link.set({ p: pat.value, f: flags() });
  const t = text.value;
  const matches = [];
  if (pat.value) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    let m;
    let guard = 0;
    while ((m = g.exec(t)) && guard++ < 5000) { matches.push(m); if (m[0] === '') g.lastIndex++; if (!re.flags.includes('g')) break; }
  }
  let html = '';
  let last = 0;
  matches.forEach((m) => { html += `${esc(t.slice(last, m.index))}<mark>${esc(m[0]) || '​'}</mark>`; last = m.index + m[0].length; });
  $('[data-hl]', root).innerHTML = html + esc(t.slice(last));
  $('[data-count]', root).textContent = pat.value ? `${matches.length} match${matches.length === 1 ? '' : 'es'}` : 'Type a pattern';
  $('[data-list]', root).innerHTML = matches.slice(0, 50).map((m, i) => `<tr><th>${i + 1}</th><td><code>${esc(m[0])}</code></td><td>${m.slice(1).map((gv, k) => `<span class="t3-grp">${m.groups ? Object.keys(m.groups)[k] || `$${k + 1}` : `$${k + 1}`}: ${esc(gv ?? '—')}</span>`).join(' ')}</td><td>${m.index}</td></tr>`).join('');
  try { $('[data-out]', root).textContent = pat.value ? t.replace(re, rep.value) : t; } catch (e) { $('[data-out]', root).textContent = t; }
  if (scene) {
    const lines = t.split('\n');
    scene.set(lines.slice(0, 12).map((l, i) => ({ key: `r${i}`, text: l, state: pat.value && new RegExp(re.source, re.flags.replace('g', '')).test(l) ? 'add' : 'keep' })), `<b>${matches.length} match${matches.length === 1 ? '' : 'es'}</b><span>/${esc(pat.value).slice(0, 24)}/${flags()}</span>`);
  }
}
[pat, text, rep].forEach((el) => el.addEventListener('input', run));
$$('[data-f]', root).forEach((c) => c.addEventListener('change', run));
$$('[data-ex]', root).forEach((b) => b.addEventListener('click', () => { pat.value = b.dataset.ex; run(); pat.focus(); }));
$('[data-copy]', root).addEventListener('click', (e) => copyText(`/${pat.value}/${flags()}`, e.currentTarget));
if (link.get('p')) { pat.value = link.get('p'); const f = link.get('f') || ''; $$('[data-f]', root).forEach((c) => { c.checked = f.includes(c.dataset.f); }); }
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; run(); });
reveals();
