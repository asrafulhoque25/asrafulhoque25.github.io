// Strong password generator using the browser's cryptographic random numbers,
// plus a checker for a password you already have. In 3D a gauge shows the
// strength in bits of entropy, with red, amber and green zones.
import { $, $$, reveals, mountScene, copyText } from '../core/ui.js';

const root = $('[data-pw]');
let scene = null;
let first = true;
let lastColor = '';
let subText = '';
const SETS = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789', symbols: '!@#$%^&*()-_=+[]{};:,.?/~' };
const SIMILAR = /[Il1O0o|`'"]/g;
const ZONES = [[0, 45, '#ff4f7b'], [45, 65, '#ffb01f'], [65, 160, '#3ddc97']];

// Unbiased random whole number from 0 to n - 1
function rnd(n) {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / n) * n;
  let x;
  do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
  return x % n;
}
function pools() {
  return Object.keys(SETS).filter((k) => $(`[data-set="${k}"]`, root).checked).map((k) => ($('[data-similar]', root).checked ? SETS[k].replace(SIMILAR, '') : SETS[k]));
}
function make(len, ps) {
  const all = ps.join('');
  // One character from every chosen set, the rest from all of them, then shuffle
  const chars = ps.map((p) => p[rnd(p.length)]);
  while (chars.length < len) chars.push(all[rnd(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) { const j = rnd(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return chars.join('');
}
const rate = (bits) => (bits < 45 ? ['Weak', '#ff4f7b'] : bits < 65 ? ['Fair', '#ffb01f'] : bits < 90 ? ['Strong', '#3ddc97'] : ['Very strong', '#3ddc97']);
// Time to try half of all guesses at 10 billion guesses a second (a fast offline attack)
function crack(bits) {
  const sec = 2 ** (bits - 1) / 1e10;
  if (sec < 1) return 'instantly';
  const units = [['seconds', 60], ['minutes', 60], ['hours', 24], ['days', 365], ['years', 1e3], ['thousand years', 1e3], ['million years', 1e3], ['billion years', Infinity]];
  let v = sec;
  for (const [u, n] of units) {
    if (u === 'billion years' && v >= 14) return 'longer than the universe has existed';
    if (v < n) return `${v < 10 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US')} ${u}`;
    v /= n;
  }
  return 'longer than the universe';
}
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function show(bits, label) {
  const [word, color] = rate(bits);
  const st = $('[data-strength]', root);
  st.style.setProperty('--c', color);
  st.innerHTML = `<b>${word}</b><span>about ${bits} bits · ${label} · ${crack(bits) === 'instantly' ? 'cracked instantly' : crack(bits).startsWith('longer') ? `would take ${crack(bits)} to crack` : `cracked in about ${crack(bits)}`} by a fast attacker</span>`;
  if (scene) {
    subText = word;
    const cfg = first || color !== lastColor ? { a: 'bits', b: '', k: 0, title: 'STRENGTH', accent: color, ranges: [128, 160], zones: ZONES, sub: () => subText } : undefined;
    first = false;
    lastColor = color;
    scene.set(bits, `<b>${word}</b><span>${bits} bits of entropy</span>`, cfg);
  }
}

function generate() {
  const len = +$('[data-len]', root).value;
  $('[data-len-out]', root).textContent = len;
  const ps = pools();
  const list = $('[data-list]', root);
  if (!ps.length) { list.innerHTML = '<li class="is-empty">Choose at least one type of character.</li>'; return; }
  const size = new Set(ps.join('')).size;
  const bits = Math.round(len * Math.log2(size));
  const n = +$('[data-n]', root).value;
  list.innerHTML = Array.from({ length: n }, () => make(len, ps)).map((pw, i) => `<li><code>${esc(pw)}</code><button type="button" class="t3-btn t3-btn--ghost" data-copy="${i}">Copy</button></li>`).join('');
  show(bits, `${len} characters from ${size} possible`);
}
// Estimate for a password the person types: character variety times length, minus common patterns
function check() {
  const v = $('[data-test]', root).value;
  const out = $('[data-test-out]', root);
  if (!v) { out.innerHTML = ''; generate(); return; }
  let size = 0;
  if (/[a-z]/.test(v)) size += 26;
  if (/[A-Z]/.test(v)) size += 26;
  if (/\d/.test(v)) size += 10;
  if (/[^a-zA-Z\d]/.test(v)) size += 33;
  let bits = Math.round([...v].length * Math.log2(Math.max(size, 2)));
  const notes = [];
  if (/(.)\1{2,}/.test(v)) { bits -= 10; notes.push('repeated characters'); }
  if (/(0123|1234|2345|3456|4567|5678|6789|abcd|qwer|asdf|zxcv)/i.test(v)) { bits -= 15; notes.push('a keyboard or number run'); }
  if (/(password|pass|admin|welcome|letmein|iloveyou|bangladesh|dhaka|qwerty)/i.test(v)) { bits -= 25; notes.push('a very common word'); }
  if (/(19|20)\d{2}/.test(v)) { bits -= 6; notes.push('a year'); }
  bits = Math.max(0, bits);
  out.innerHTML = notes.length ? `Contains ${notes.join(', ')}, which attackers try first.` : 'No common patterns found.';
  show(bits, `${[...v].length} characters`);
}
$$('[data-set], [data-similar], [data-len], [data-n]', root).forEach((el) => el.addEventListener('input', generate));
$('[data-again]', root).addEventListener('click', generate);
$('[data-list]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-copy]'); if (b) copyText(b.previousElementSibling.textContent, b); });
$('[data-test]', root).addEventListener('input', check);
$('[data-eye]', root).addEventListener('click', (e) => { const i = $('[data-test]', root); i.type = i.type === 'password' ? 'text' : 'password'; e.currentTarget.textContent = i.type === 'password' ? 'Show' : 'Hide'; });
generate();
mountScene($('[data-stage]'), () => import('../scenes/gauge.js'), (s) => { scene = s; first = true; generate(); });
reveals();
