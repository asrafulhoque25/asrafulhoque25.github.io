// CSV to JSON and JSON to CSV: quoted fields, auto-detected delimiter, a header
// row, optional number typing, and a download. Rows show as strips in 3D.
import { $, $$, copyText, reveals, mountScene, download } from '../core/ui.js';

const root = $('[data-csv]');
const inBox = $('#cv-in', root);
const outBox = $('#cv-out', root);
let scene = null;
let dir = 'csv2json';

function parseCSV(text, delim) {
  const rows = [];
  let row = [];
  let f = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(f); f = ''; } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(f); rows.push(row); row = []; f = '';
    } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== '');
}
function guessDelim(text) {
  const line = text.split(/\r?\n/)[0] || '';
  const counts = [',', ';', '\t', '|'].map((d) => [d, line.split(d).length]);
  return counts.sort((a, b) => b[1] - a[1])[0][0];
}
const cell = (v) => { const s = String(v ?? ''); return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const typed = (s) => (s === '' ? '' : /^-?\d+(\.\d+)?$/.test(s) && !/^0\d/.test(s) ? Number(s) : s === 'true' ? true : s === 'false' ? false : s);

function run() {
  const err = $('[data-err]', root);
  err.hidden = true;
  let rows = [];
  try {
    if (dir === 'csv2json') {
      const dSel = $('[data-delim]', root).value;
      const d = dSel === 'auto' ? guessDelim(inBox.value) : dSel === 'tab' ? '\t' : dSel;
      rows = parseCSV(inBox.value, d);
      const head = $('[data-head]', root).checked;
      const types = $('[data-types]', root).checked;
      const conv = (s) => (types ? typed(s) : s);
      let data;
      if (head && rows.length) { const keys = rows[0].map((k, i) => k.trim() || `column${i + 1}`); data = rows.slice(1).map((r) => Object.fromEntries(keys.map((k, i) => [k, conv(r[i] ?? '')]))); } else data = rows.map((r) => r.map(conv));
      outBox.value = JSON.stringify(data, null, $('[data-min]', root).checked ? 0 : 2);
      $('[data-stats]', root).textContent = `${Math.max(0, rows.length - (head ? 1 : 0))} rows · ${rows[0] ? rows[0].length : 0} columns · delimiter “${d === '\t' ? 'tab' : d}”`;
    } else {
      const data = JSON.parse(inBox.value);
      const list = Array.isArray(data) ? data : [data];
      const keys = [...new Set(list.flatMap((o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.keys(o) : [])))];
      rows = keys.length ? [keys, ...list.map((o) => keys.map((k) => (typeof o[k] === 'object' && o[k] !== null ? JSON.stringify(o[k]) : o[k])))] : list.map((r) => (Array.isArray(r) ? r : [r]));
      outBox.value = rows.map((r) => r.map(cell).join(',')).join('\n');
      $('[data-stats]', root).textContent = `${list.length} rows · ${keys.length} columns`;
    }
  } catch (e) {
    err.hidden = false;
    err.textContent = dir === 'csv2json' ? 'The CSV could not be read.' : `That is not valid JSON: ${e.message}`;
  }
  if (scene) scene.set(rows.slice(0, 12).map((r, i) => ({ key: `${dir}${i}`, text: r.join('  ·  '), state: i === 0 && (dir === 'json2csv' || $('[data-head]', root).checked) ? 'head' : 'keep' })), `<b>${Math.max(0, rows.length - 1)} rows</b><span>${dir === 'csv2json' ? 'CSV → JSON' : 'JSON → CSV'}</span>`);
}
$$('[data-dir]', root).forEach((b) => b.addEventListener('click', () => {
  dir = b.dataset.dir;
  $$('[data-dir]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const before = outBox.value;
  if (before && $('[data-err]', root).hidden) inBox.value = before; // carry the result over, so it converts back
  root.classList.toggle('is-json', dir === 'json2csv');
  $('[data-in-label]', root).textContent = dir === 'csv2json' ? 'CSV' : 'JSON';
  $('[data-out-label]', root).textContent = dir === 'csv2json' ? 'JSON' : 'CSV';
  run();
}));
$$('[data-delim], [data-head], [data-types], [data-min]', root).forEach((el) => el.addEventListener('change', run));
inBox.addEventListener('input', run);
$('[data-file]', root).addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) { inBox.value = await f.text(); run(); } });
$('[data-copy]', root).addEventListener('click', (e) => copyText(outBox.value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([outBox.value], { type: dir === 'csv2json' ? 'application/json' : 'text/csv' }), dir === 'csv2json' ? 'data.json' : 'data.csv'));
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; run(); });
reveals();
