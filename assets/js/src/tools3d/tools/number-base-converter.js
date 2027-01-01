// Number base converter: decimal, binary, octal, hexadecimal and any base from
// 2 to 36, live in every box, with big numbers (BigInt) and a bit view.
import { $, $$, copyText, reveals, mountScene, link } from '../core/ui.js';

const root = $('[data-base]');
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';
let scene = null;
let value = 255n;
let neg = false;

function parse(text, base) {
  let t = text.trim().toLowerCase().replace(/[\s_,]/g, '');
  let sign = false;
  if (t.startsWith('-')) { sign = true; t = t.slice(1); }
  t = t.replace(/^0[xbo]/, '');
  if (!t) return null;
  let v = 0n;
  const B = BigInt(base);
  for (const ch of t) {
    const d = DIGITS.indexOf(ch);
    if (d < 0 || d >= base) return undefined;
    v = v * B + BigInt(d);
  }
  return { v, sign };
}
const show = (v, base) => v.toString(base);
const group = (s, n) => s.replace(new RegExp(`\\B(?=(.{${n}})+(?!.))`, 'g'), ' ');

function paint(except) {
  const custom = +$('[data-custom-base]', root).value || 36;
  const fields = { dec: 10, bin: 2, oct: 8, hex: 16, custom };
  $$('[data-b]', root).forEach((inp) => {
    if (inp === except) return;
    const b = fields[inp.dataset.b];
    let s = show(value, b);
    if (inp.dataset.b === 'hex' && $('[data-upper]', root).checked) s = s.toUpperCase();
    inp.value = (neg && value ? '-' : '') + s;
  });
  const bin = value.toString(2);
  const bitsLen = Math.max(8, Math.ceil(bin.length / 8) * 8);
  $('[data-bits]', root).innerHTML = bitsLen <= 64
    ? bin.padStart(bitsLen, '0').split('').map((b, i) => `<i class="${b === '1' ? 'is-on' : ''}" title="bit ${bitsLen - 1 - i}">${b}</i>`).join('')
    : `<p class="t3-hint">${bin.length} bits. Too long to draw, but every box above is exact.</p>`;
  $('[data-info]', root).textContent = `${bin.length} bit${bin.length === 1 ? '' : 's'} · ${Math.ceil(bin.length / 8)} byte${Math.ceil(bin.length / 8) === 1 ? '' : 's'}${value <= 0x10ffffn && value >= 32n ? ` · character “${String.fromCodePoint(Number(value))}”` : ''}`;
  link.set({ n: (neg ? '-' : '') + value.toString(10) });
  if (scene) {
    scene.set([{ label: 'DECIMAL', text: group((neg ? '-' : '') + value.toString(10), 3), color: '#f4f2ee' }, { label: 'HEX', text: (neg ? '-' : '') + value.toString(16).toUpperCase(), color: '#ffb01f' }, { label: 'BINARY', text: group(bin, 4), color: '#3ddc97' }],
      `<b>${(neg ? '-' : '') + value.toString(10)}</b><span>0x${value.toString(16).toUpperCase()}</span>`);
  }
}
$$('[data-b]', root).forEach((inp) => inp.addEventListener('input', () => {
  const fields = { dec: 10, bin: 2, oct: 8, hex: 16, custom: +$('[data-custom-base]', root).value || 36 };
  const r = parse(inp.value, fields[inp.dataset.b]);
  inp.classList.toggle('is-bad', r === undefined);
  $('[data-err]', root).hidden = r !== undefined;
  if (r === undefined) { $('[data-err]', root).textContent = `That box only takes base-${fields[inp.dataset.b]} digits (${DIGITS.slice(0, fields[inp.dataset.b]).toUpperCase()}).`; return; }
  if (r === null) return;
  value = r.v;
  neg = r.sign;
  paint(inp);
}));
$('[data-custom-base]', root).addEventListener('input', () => paint());
$('[data-upper]', root).addEventListener('change', () => paint());
$('[data-bits]', root).addEventListener('click', (e) => {
  const i = e.target.closest('i');
  if (!i) return;
  const bit = BigInt(i.title.split(' ')[1]);
  value ^= 1n << bit; // click a bit to flip it
  paint();
});
$$('[data-copy-b]', root).forEach((b) => b.addEventListener('click', () => copyText($(`[data-b="${b.dataset.copyB}"]`, root).value, b)));
const start = link.get('n');
if (start && /^-?\d+$/.test(start)) { neg = start.startsWith('-'); value = BigInt(start.replace('-', '')); }
paint();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; paint(); });
reveals();
