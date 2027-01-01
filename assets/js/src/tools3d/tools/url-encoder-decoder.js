// URL encoder and decoder, live in both directions, with a URL parser that
// lists the parts of a link and its query parameters. A split-flap board
// shows the text turning into its encoded form.
import { $, $$, copyText, reveals, mountScene, link } from '../core/ui.js';

const root = $('[data-url]');
const plain = $('#url-plain', root);
const coded = $('#url-coded', root);
const err = $('[data-err]', root);
let scene = null;
let mode = link.get('mode') || 'component';

const enc = (t) => {
  if (mode === 'full') return encodeURI(t);
  const e = encodeURIComponent(t);
  return mode === 'form' ? e.replace(/%20/g, '+') : e;
};
const dec = (t) => decodeURIComponent(mode === 'form' ? t.replace(/\+/g, ' ') : t);

function parts(text) {
  const box = $('[data-parts]', root);
  let u = null;
  try { u = new URL(text.trim()); } catch (e) { box.innerHTML = '<p class="t3-hint">Paste a full link starting with http:// or https:// to see its parts here.</p>'; return; }
  const rows = [['Protocol', u.protocol], ['Host', u.host], ['Path', u.pathname], ['Query', u.search || '—'], ['Fragment', u.hash || '—']];
  const params = [...u.searchParams.entries()];
  box.innerHTML = `<table class="t3-kvtable"><tbody>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${escapeHtml(v)}</td></tr>`).join('')}</tbody></table>`
    + (params.length ? `<p class="t3-sub">Query parameters</p><table class="t3-kvtable"><tbody>${params.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v) || '<em>empty</em>'}</td></tr>`).join('')}</tbody></table>` : '');
}
const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function show() {
  $('[data-count]', root).textContent = `${[...plain.value].length} characters → ${coded.value.length} characters`;
  parts(plain.value.startsWith('http') ? plain.value : coded.value.startsWith('http') ? safeDec(coded.value) : plain.value);
  if (scene) scene.set([{ label: 'TEXT', text: plain.value, color: '#f4f2ee' }, { label: mode === 'full' ? 'ENCODED URL' : 'ENCODED', text: coded.value, color: '#8ea2ff' }],
    `<b>${coded.value.length} chars</b><span>${(coded.value.match(/%[0-9A-F]{2}/gi) || []).length} escapes</span>`);
}
const safeDec = (t) => { try { return dec(t); } catch (e) { return t; } };

function fromPlain() { coded.value = enc(plain.value); err.hidden = true; show(); }
function fromCoded() {
  try { plain.value = dec(coded.value); err.hidden = true; } catch (e) { err.hidden = false; err.textContent = 'This has a broken % code. Each % must be followed by two hex digits, like %20.'; }
  show();
}
plain.addEventListener('input', fromPlain);
coded.addEventListener('input', fromCoded);
$$('[data-mode]', root).forEach((b) => {
  b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
  b.addEventListener('click', () => {
    mode = b.dataset.mode;
    $$('[data-mode]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    link.set({ mode: mode === 'component' ? null : mode });
    fromPlain();
  });
});
$('[data-copy-plain]', root).addEventListener('click', (e) => copyText(plain.value, e.currentTarget));
$('[data-copy-coded]', root).addEventListener('click', (e) => copyText(coded.value, e.currentTarget));
$('[data-swap-url]', root).addEventListener('click', () => { const t = plain.value; plain.value = coded.value; coded.value = t; fromCoded(); });
fromPlain();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; show(); });
reveals();
