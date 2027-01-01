// Base64 encoder and decoder: text both ways (UTF-8 safe), URL-safe Base64,
// files to data URLs and Base64 back to a file, with a 3D view of the bits
import { $, $$, copyText, reveals, mountScene, download, bytes as size, toast } from '../core/ui.js';

const root = $('[data-b64]');
const text = $('#b64-text', root);
const code = $('#b64-code', root);
const urlSafe = $('[data-urlsafe]', root);
const wrap = $('[data-wrap]', root);
const err = $('[data-err]', root);
let scene = null;
let lastBytes = new TextEncoder().encode(text.value);

const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });

function bytesToB64(u8) {
  let bin = '';
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  let s = btoa(bin);
  if (urlSafe.checked) s = s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (wrap.checked) s = s.replace(/(.{76})/g, '$1\n');
  return s;
}
function b64ToBytes(s) {
  let t = s.replace(/^data:[^,]*,/, '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (/[^A-Za-z0-9+/=]/.test(t)) throw new Error('bad');
  while (t.length % 4) t += '=';
  const bin = atob(t);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8;
}

function stats(u8, b64) {
  $('[data-s-chars]', root).textContent = [...text.value].length.toLocaleString('en-US');
  $('[data-s-bytes]', root).textContent = size(u8.length);
  $('[data-s-b64]', root).textContent = size(b64.replace(/\s/g, '').length);
}

function fromText() {
  const u8 = enc.encode(text.value);
  const b = bytesToB64(u8);
  code.value = b;
  err.hidden = true;
  lastBytes = u8;
  stats(u8, b);
  if (scene) scene.set(u8.slice(0, 30));
}
function fromCode() {
  try {
    const u8 = b64ToBytes(code.value);
    err.hidden = true;
    try {
      text.value = dec.decode(u8);
    } catch (e) {
      text.value = '';
      err.hidden = false;
      err.textContent = `This decodes to ${size(u8.length)} of binary data (like an image), not text. Use "Save as a file" below.`;
    }
    lastBytes = u8;
    stats(u8, code.value);
    if (scene) scene.set(u8.slice(0, 30));
  } catch (e) {
    err.hidden = false;
    err.textContent = 'That is not valid Base64. It can only hold A–Z, a–z, 0–9, + and / (or - and _), with = at the end.';
  }
}

text.addEventListener('input', fromText);
code.addEventListener('input', fromCode);
[urlSafe, wrap].forEach((c) => c.addEventListener('change', fromText));
$('[data-copy-text]', root).addEventListener('click', (e) => copyText(text.value, e.currentTarget));
$('[data-copy-code]', root).addEventListener('click', (e) => copyText(code.value, e.currentTarget));
$('[data-clear]', root).addEventListener('click', () => { text.value = ''; fromText(); text.focus(); });
$('[data-swap-b64]', root).addEventListener('click', () => {
  // Put the Base64 in the text box, so it can be encoded again (or the other way round)
  const t = text.value;
  text.value = code.value;
  code.value = t;
  fromCode();
});

// Files: read as a data URL; Base64 back to a file
const fileIn = $('[data-file]', root);
const fileOut = $('#b64-file-out', root);
const preview = $('[data-preview]', root);
const drop = $('.t3-drop', root);
async function readFile(f) {
  if (!f) return;
  if (f.size > 20 * 1024 * 1024) { toast('That file is over 20 MB, which makes a very long text. Try a smaller one.'); return; }
  const url = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); });
  fileOut.value = url;
  $('[data-file-info]', root).textContent = `${f.name} · ${size(f.size)} → ${size(url.length)} of text`;
  preview.innerHTML = f.type.startsWith('image/') ? `<img src="${url}" alt="Preview of ${f.name.replace(/"/g, '')}">` : '';
  const u8 = new Uint8Array(await f.slice(0, 30).arrayBuffer());
  if (scene) scene.set(u8);
  $('[data-file-box]', root).hidden = false;
}
fileIn.addEventListener('change', () => readFile(fileIn.files[0]));
['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('is-over')));
drop.addEventListener('drop', (e) => { e.preventDefault(); readFile(e.dataTransfer.files[0]); });
$('[data-copy-file]', root).addEventListener('click', (e) => copyText(fileOut.value, e.currentTarget));
$('[data-copy-raw]', root).addEventListener('click', (e) => copyText(fileOut.value.replace(/^data:[^,]*,/, ''), e.currentTarget));

// Guess a file type from its first bytes
function sniff(u8) {
  const h = [...u8.slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (h.startsWith('89504e47')) return ['image/png', 'png'];
  if (h.startsWith('ffd8ff')) return ['image/jpeg', 'jpg'];
  if (h.startsWith('47494638')) return ['image/gif', 'gif'];
  if (h.startsWith('25504446')) return ['application/pdf', 'pdf'];
  if (h.startsWith('52494646') && h.slice(16, 24) === '57454250') return ['image/webp', 'webp'];
  if (h.startsWith('504b0304')) return ['application/zip', 'zip'];
  return ['application/octet-stream', 'bin'];
}
$('[data-save]', root).addEventListener('click', () => {
  try {
    const src = code.value.trim();
    const u8 = b64ToBytes(src);
    const m = src.match(/^data:([^;,]+)/);
    const [type, ext] = m ? [m[1], m[1].split('/')[1].replace('jpeg', 'jpg').replace('svg+xml', 'svg')] : sniff(u8);
    download(new Blob([u8], { type }), `decoded.${ext}`);
  } catch (e) {
    toast('Paste valid Base64 in the Base64 box first.');
  }
});

fromText();
mountScene($('[data-stage]'), () => import('../scenes/bits.js'), (s) => { scene = s; scene.set(lastBytes.slice(0, 30)); });
reveals();
