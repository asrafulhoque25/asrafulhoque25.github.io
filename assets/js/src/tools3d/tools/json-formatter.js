// JSON formatter, validator and minifier, with a repair step for the usual
// mistakes (trailing commas, single quotes, unquoted keys, comments). In 3D the
// formatted lines lie on a sheet; a broken line lights up red.
import { $, $$, reveals, mountScene, copyText, download, bytes } from '../core/ui.js';

const root = $('[data-json]');
const input = $('#json-in', root);
const output = $('#json-out', root);
let scene = null;
let mode = 'format';

function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.keys(v).sort().reduce((o, k) => { o[k] = sortKeys(v[k]); return o; }, {});
  return v;
}
function where(text, err) {
  const msg = String(err.message);
  const lc = msg.match(/line (\d+) column (\d+)/i);
  if (lc) return { line: +lc[1], col: +lc[2] };
  const m = msg.match(/position (\d+)/i);
  if (!m) return null;
  const before = text.slice(0, +m[1]);
  return { line: before.split('\n').length, col: +m[1] - before.lastIndexOf('\n') };
}
// Fix the mistakes people make when writing JSON by hand or copying JavaScript objects
function repair(t) {
  return t
    .replace(/^\uFEFF/, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:"'\\])\/\/.*$/gm, '$1')
    .replace(/'((?:[^'\\]|\\.)*)'/g, (m, s) => `"${s.replace(/\\'/g, "'").replace(/"/g, '\\"')}"`)
    .replace(/([{,]\s*)([A-Za-z_$][\w$-]*)(\s*:)/g, '$1"$2"$3')
    .replace(/,(\s*[}\]])/g, '$1')
    .replace(/\bundefined\b/g, 'null')
    .replace(/\bNaN\b|\bInfinity\b/g, 'null');
}
const describe = (d) => (Array.isArray(d) ? `Array · ${d.length} items` : d && typeof d === 'object' ? `Object · ${Object.keys(d).length} keys` : `A single ${d === null ? 'null' : typeof d}`);
function depth(v) { return v && typeof v === 'object' ? 1 + Math.max(0, ...Object.values(v).map(depth)) : 0; }

function run() {
  const text = input.value;
  const st = $('[data-status]', root);
  $('[data-fix]', root).hidden = true;
  if (!text.trim()) { output.value = ''; st.className = 't3-verdict'; st.innerHTML = 'Paste JSON above, or open a .json file.'; push([], '<b>Empty</b><span>paste some JSON</span>'); return; }
  let data;
  try { data = JSON.parse(text); } catch (e) {
    const at = where(text, e);
    st.className = 't3-verdict is-bad';
    st.innerHTML = `<b>Invalid JSON${at ? ` at line ${at.line}, column ${at.col}` : ''}</b><span>${String(e.message).replace(/[<>&]/g, '')}</span>`;
    let fixable = false;
    try { JSON.parse(repair(text)); fixable = true; } catch (_) { /* not fixable automatically */ }
    $('[data-fix]', root).hidden = !fixable;
    output.value = '';
    const lines = text.split('\n');
    const bad = at ? at.line - 1 : -1;
    const from = Math.max(0, Math.min(bad - 5, lines.length - 12));
    push(lines.slice(from, from + 12).map((l, i) => ({ key: `r${from + i}`, text: l || ' ', state: from + i === bad ? 'del' : 'keep' })), `<b>Invalid</b><span>${at ? `line ${at.line}, column ${at.col}` : 'cannot read it'}</span>`);
    return;
  }
  if ($('[data-sort]', root).checked) data = sortKeys(data);
  const ind = $('[data-indent]', root).value;
  const txt = mode === 'minify' ? JSON.stringify(data) : JSON.stringify(data, null, ind === 'tab' ? '\t' : +ind);
  output.value = txt;
  const a = new Blob([text]).size;
  const b = new Blob([txt]).size;
  st.className = 't3-verdict is-ok';
  st.innerHTML = `<b>Valid JSON</b><span>${describe(data)} · ${depth(data)} levels deep · ${bytes(a)} → ${bytes(b)}</span>`;
  const shown = (mode === 'minify' ? JSON.stringify(data, null, 2) : txt).split('\n');
  // Top-level keys show as headings on the sheet, everything nested as plain lines
  push(shown.slice(0, 12).map((l, i) => ({ key: `f${i}`, text: l.replace(/\t/g, '  ') || ' ', state: /^(\s{1,2}|\t)"[^"]+":/.test(l) ? 'head' : 'keep' })), `<b>Valid</b><span>${describe(data)}</span>`);
}
function push(list, text) { if (scene) scene.set(list, text); }

$$('[data-mode]', root).forEach((b) => b.addEventListener('click', () => {
  mode = b.dataset.mode;
  $$('[data-mode]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  run();
}));
$('[data-fix]', root).addEventListener('click', () => { input.value = repair(input.value); run(); });
$('[data-copy]', root).addEventListener('click', (e) => copyText(output.value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([output.value], { type: 'application/json' }), mode === 'minify' ? 'data.min.json' : 'data.json'));
$('[data-open]', root).addEventListener('change', (e) => { const f = e.target.files[0]; if (f) f.text().then((t) => { input.value = t; run(); }); });
$('[data-clear]', root).addEventListener('click', () => { input.value = ''; run(); input.focus(); });
$$('[data-sample]', root).forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.sample; run(); }));
input.addEventListener('input', run);
$$('[data-sort], [data-indent]', root).forEach((el) => el.addEventListener('change', run));
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; run(); });
reveals();
