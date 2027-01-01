// Hash generator: MD5, SHA-1, SHA-256, SHA-384 and SHA-512 of text or a file,
// with a box to check a hash you were given. SHA uses the browser's Web Crypto;
// MD5 is written out below because Web Crypto does not offer it.
import { $, copyText, reveals, mountScene, bytes as size } from '../core/ui.js';

const root = $('[data-hash]');
const input = $('#hs-in', root);
let scene = null;
let data = new TextEncoder().encode(input.value);
let fileName = '';
let results = {};

// MD5 (RFC 1321)
function md5(msg) {
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0;
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const len = msg.length;
  const padded = new Uint8Array((((len + 8) >> 6) + 1) * 64);
  padded.set(msg);
  padded[len] = 0x80;
  const bits = len * 8;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, bits >>> 0, true);
  dv.setUint32(padded.length - 4, Math.floor(bits / 2 ** 32), true);
  let a0 = 0x67452301; let b0 = 0xefcdab89; let c0 = 0x98badcfe; let d0 = 0x10325476;
  const M = new Uint32Array(16);
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) M[i] = dv.getUint32(off + i * 4, true);
    let A = a0; let B = b0; let C = c0; let D = d0;
    for (let i = 0; i < 64; i++) {
      let F; let g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; } else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; } else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; } else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D; D = C; C = B;
      const s = S[(i >> 4) * 4 + (i % 4)];
      B = (B + ((F << s) | (F >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((v, i) => out.setUint32(i * 4, v, true));
  return new Uint8Array(out.buffer);
}
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const ALGOS = [['MD5', null], ['SHA-1', 'SHA-1'], ['SHA-256', 'SHA-256'], ['SHA-384', 'SHA-384'], ['SHA-512', 'SHA-512']];

async function run() {
  const up = $('[data-upper]', root).checked;
  results = {};
  for (const [name, web] of ALGOS) {
    const h = web ? hex(await crypto.subtle.digest(web, data)) : hex(md5(data));
    results[name] = up ? h.toUpperCase() : h;
  }
  $('[data-list]', root).innerHTML = ALGOS.map(([name]) => `<li><span>${name}</span><code>${results[name]}</code><button type="button" class="t3-icon-btn" data-copy-h="${name}" aria-label="Copy ${name}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button></li>`).join('');
  $('[data-src]', root).textContent = fileName ? `${fileName} · ${size(data.length)}` : `${data.length} bytes of text (UTF-8)`;
  verify();
  if (scene) scene.set([{ label: 'SHA-256', text: results['SHA-256'], color: '#3ddc97' }, { label: 'SHA-1', text: results['SHA-1'], color: '#8ea2ff' }, { label: 'MD5', text: results.MD5, color: '#ffb01f' }],
    `<b>${results['SHA-256'].slice(0, 8)}…</b><span>SHA-256 of ${fileName ? 'the file' : 'your text'}</span>`);
}
function verify() {
  const want = $('#hs-check', root).value.trim().toLowerCase();
  const box = $('[data-match]', root);
  if (!want) { box.textContent = ''; box.className = 't3-hint'; return; }
  const hit = Object.entries(results).find(([, h]) => h.toLowerCase() === want);
  box.className = hit ? 't3-ok' : 't3-err';
  box.textContent = hit ? `It matches the ${hit[0]} hash. The file or text is the same.` : 'No match. The file or text is different, or the hash uses another method.';
}
input.addEventListener('input', () => { fileName = ''; data = new TextEncoder().encode(input.value); run(); });
$('[data-upper]', root).addEventListener('change', run);
$('#hs-check', root).addEventListener('input', verify);
$('[data-list]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-copy-h]'); if (b) copyText(results[b.dataset.copyH], b); });
const drop = $('.t3-drop', root);
const fileIn = $('[data-file]', root);
async function readFile(f) {
  if (!f) return;
  fileName = f.name;
  data = new Uint8Array(await f.arrayBuffer());
  run();
}
fileIn.addEventListener('change', () => readFile(fileIn.files[0]));
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
drop.addEventListener('drop', (e) => { e.preventDefault(); readFile(e.dataTransfer.files[0]); });
run();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; run(); });
reveals();
