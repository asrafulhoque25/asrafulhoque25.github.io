// UUID generator (version 4 random and version 7 time-ordered), in bulk, with
// format options, and a checker that reads the version, variant and v7 time.
import { $, $$, copyText, reveals, mountScene, download } from '../core/ui.js';

const root = $('[data-uuid]');
const out = $('#uu-out', root);
let scene = null;
let list = [];

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
const shape = (h) => `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
function v4() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  return shape(hex(b));
}
// Version 7: 48 bits of Unix time in ms, then random bits (RFC 9562)
function v7() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  const ms = BigInt(Date.now());
  for (let i = 0; i < 6; i++) b[i] = Number((ms >> BigInt(8 * (5 - i))) & 0xffn);
  b[6] = (b[6] & 0x0f) | 0x70;
  b[8] = (b[8] & 0x3f) | 0x80;
  return shape(hex(b));
}
function style(u) {
  let s = u;
  if ($('[data-o="nohyphen"]', root).checked) s = s.replace(/-/g, '');
  if ($('[data-o="upper"]', root).checked) s = s.toUpperCase();
  if ($('[data-o="braces"]', root).checked) s = `{${s}}`;
  if ($('[data-o="quotes"]', root).checked) s = `"${s}"`;
  return s;
}
function make() {
  const n = Math.max(1, Math.min(1000, +$('[data-n]', root).value || 1));
  const ver = $('[data-ver]', root).value;
  list = Array.from({ length: n }, () => (ver === '7' ? v7() : v4()));
  paint();
}
function paint() {
  out.value = list.map(style).join($('[data-o="quotes"]', root).checked ? ',\n' : '\n');
  const u = list[0];
  if (scene && u) {
    const [p1, p2, p3, p4, p5] = u.split('-');
    scene.set([{ label: u[14] === '7' ? 'TIME (MS)' : 'RANDOM', text: `${p1}-${p2}`, color: '#8ea2ff' }, { label: 'VERSION · VARIANT', text: `${p3}-${p4}`, color: '#ffb01f' }, { label: 'RANDOM', text: p5, color: '#3ddc97' }],
      `<b>UUID v${u[14]}</b><span>${list.length} made</span>`);
  }
}
function check() {
  const v = $('#uu-check', root).value.trim().replace(/[{}"]/g, '');
  const box = $('[data-info]', root);
  if (!v) { box.innerHTML = ''; return; }
  const h = v.replace(/-/g, '').toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(h)) { box.innerHTML = '<p class="t3-err">That is not a UUID. It needs 32 hex digits (0–9, a–f), usually in groups of 8-4-4-4-12.</p>'; return; }
  const ver = parseInt(h[12], 16);
  const vb = parseInt(h[16], 16);
  const variant = vb >= 8 && vb <= 11 ? 'RFC 9562 (the usual one)' : vb < 8 ? 'NCS (old)' : vb < 14 ? 'Microsoft' : 'reserved';
  const rows = [['Version', `${ver}${ver === 4 ? ' (random)' : ver === 7 ? ' (time-ordered)' : ver === 1 ? ' (time and MAC address)' : ''}`], ['Variant', variant]];
  if (ver === 7) rows.push(['Created', new Date(parseInt(h.slice(0, 12), 16)).toISOString().replace('T', ' ').replace('Z', ' UTC')]);
  if (h === '0'.repeat(32)) rows.unshift(['Special', 'The nil UUID (all zeros)']);
  box.innerHTML = `<table class="t3-kvtable"><tbody>${rows.map(([k, val]) => `<tr><th>${k}</th><td>${val}</td></tr>`).join('')}</tbody></table>`;
}
$$('[data-o]', root).forEach((c) => c.addEventListener('change', paint));
$$('[data-n], [data-ver]', root).forEach((c) => c.addEventListener('change', make));
$('[data-new]', root).addEventListener('click', make);
$('[data-copy]', root).addEventListener('click', (e) => copyText(out.value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([out.value], { type: 'text/plain' }), 'uuids.txt'));
$('#uu-check', root).addEventListener('input', check);
make();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; paint(); });
reveals();
