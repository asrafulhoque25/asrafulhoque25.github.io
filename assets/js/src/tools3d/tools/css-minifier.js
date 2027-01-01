// CSS minifier and beautifier: strip comments and spaces, shorten colours and
// zero units, or lay the CSS out neatly. Lines collapse or spread out in 3D.
import { $, $$, copyText, reveals, mountScene, download, bytes } from '../core/ui.js';

const root = $('[data-css]');
const inBox = $('#cs-in', root);
const outBox = $('#cs-out', root);
let scene = null;
let mode = 'min';

// Keep strings and url() safe from changes while we work
function protect(css) {
  const keep = [];
  const s = css.replace(/("([^"\\]|\\.)*"|'([^'\\]|\\.)*'|url\([^)]*\))/g, (m) => { keep.push(m); return `\u0001${keep.length - 1}\u0001`; });
  return { s, put: (t) => t.replace(/\u0001(\d+)\u0001/g, (m, i) => keep[+i]) };
}
function minify(css) {
  const { s, put } = protect(css);
  let t = s.replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>])\s*/g, '$1') // not + or -: calc() needs the spaces
    .replace(/;}/g, '}')
    .replace(/(^|[^\w.-])0(px|em|rem|pt|vh|vw)(?=[\s;},)])/g, '$10')
    .replace(/#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3\b/gi, '#$1$2$3')
    .replace(/(:|\s)0\.(\d)/g, '$1.$2')
    .trim();
  // Media queries need the space in "and ("
  t = t.replace(/and\(/g, 'and (');
  return put(t);
}
function beautify(css) {
  const { s, put } = protect(css);
  const decl = (c) => c.trim().replace(/\s*:\s*/, ': ');
  const out = [];
  let depth = 0;
  let cur = '';
  const pad = () => '  '.repeat(depth);
  s.replace(/\s+/g, ' ').split(/([{};])/).forEach((tk) => {
    if (tk === '{') { out.push(`${pad()}${cur.trim()} {`); cur = ''; depth++; } else if (tk === ';') { if (cur.trim()) out.push(`${pad()}${decl(cur)};`); cur = ''; } else if (tk === '}') {
      if (cur.trim()) out.push(`${pad()}${decl(cur)};`);
      cur = '';
      depth = Math.max(0, depth - 1);
      out.push(`${pad()}}`);
      if (!depth) out.push('');
    } else cur += tk;
  });
  if (cur.trim()) out.push(cur.trim());
  return `${put(out.join('\n').trim())}\n`;
}
function run() {
  const css = inBox.value;
  outBox.value = mode === 'min' ? minify(css) : beautify(css);
  const a = new Blob([css]).size;
  const b = new Blob([outBox.value]).size;
  $('[data-stats]', root).innerHTML = `${bytes(a)} → <b>${bytes(b)}</b>${a ? ` (${b <= a ? '−' : '+'}${Math.abs(Math.round((1 - b / a) * 100))}%)` : ''}`;
  if (scene) {
    const lines = outBox.value.split('\n').filter((l) => l.trim());
    scene.set(lines.slice(0, 12).map((l, i) => ({ key: `${mode}${i}`, text: l, state: /{\s*$/.test(l) ? 'head' : 'keep' })), `<b>${bytes(b)}</b><span>${mode === 'min' ? 'minified' : 'beautified'} · ${lines.length} line${lines.length === 1 ? '' : 's'}</span>`);
  }
}
$$('[data-mode]', root).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; $$('[data-mode]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); run(); }));
inBox.addEventListener('input', run);
$('[data-copy]', root).addEventListener('click', (e) => copyText(outBox.value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([outBox.value], { type: 'text/css' }), mode === 'min' ? 'style.min.css' : 'style.css'));
$('[data-file]', root).addEventListener('change', async (e) => { const f = e.target.files[0]; if (f) { inBox.value = await f.text(); run(); } });
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; run(); });
reveals();
