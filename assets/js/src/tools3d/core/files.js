// Shared helpers for the file tools: a drop zone, reading images, encoding a
// canvas, and a small ZIP writer (files are stored as they are, no compression,
// because JPG, PNG, WebP and PDF are already compressed).

export function dropZone(zone, input, onFiles) {
  const take = (list) => { const files = [...list]; if (files.length) onFiles(files); };
  input.addEventListener('change', () => { take(input.files); input.value = ''; });
  ['dragenter', 'dragover'].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add('is-over'); }));
  ['dragleave', 'dragend'].forEach((ev) => zone.addEventListener(ev, () => zone.classList.remove('is-over')));
  zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('is-over'); take(e.dataTransfer.files); });
  // Paste images from the clipboard
  document.addEventListener('paste', (e) => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    const files = [...(e.clipboardData?.files || [])];
    if (files.length) take(files);
  });
}

export async function loadImage(file) {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    return { img: bmp, w: bmp.width, h: bmp.height };
  } catch (e) {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return { img, w: img.naturalWidth, h: img.naturalHeight, url };
  }
}

// Draw an image into a new size. Big reductions go down in halves, which
// keeps thin lines and text sharper than one big jump.
export function drawResized(src, sw, sh, w, h, { fit = 'stretch', bg = null, sx = 0, sy = 0, cw = sw, ch = sh } = {}) {
  let cur = src;
  let curW = cw;
  let curH = ch;
  let ox = sx;
  let oy = sy;
  const target = fit === 'contain' ? Math.min(w / cw, h / ch) : fit === 'cover' ? Math.max(w / cw, h / ch) : Math.max(w / cw, h / ch);
  while (target < 0.5 && curW * 0.5 > w * 1.02 && curH * 0.5 > h * 1.02 && curW > 2) {
    const half = document.createElement('canvas');
    half.width = Math.max(1, Math.round(curW / 2));
    half.height = Math.max(1, Math.round(curH / 2));
    const hx = half.getContext('2d');
    hx.imageSmoothingQuality = 'high';
    hx.drawImage(cur, ox, oy, curW, curH, 0, 0, half.width, half.height);
    cur = half;
    curW = half.width;
    curH = half.height;
    ox = 0;
    oy = 0;
  }
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const x = out.getContext('2d');
  x.imageSmoothingQuality = 'high';
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  if (fit === 'contain') {
    const s = Math.min(w / curW, h / curH);
    const dw = curW * s;
    const dh = curH * s;
    x.drawImage(cur, ox, oy, curW, curH, (w - dw) / 2, (h - dh) / 2, dw, dh);
  } else if (fit === 'cover') {
    const s = Math.max(w / curW, h / curH);
    const vw = w / s;
    const vh = h / s;
    x.drawImage(cur, ox + (curW - vw) / 2, oy + (curH - vh) / 2, vw, vh, 0, 0, w, h);
  } else {
    x.drawImage(cur, ox, oy, curW, curH, 0, 0, w, h);
  }
  return out;
}

export const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif' };
export const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif', 'image/bmp': 'bmp', 'image/svg+xml': 'svg' };

export function encode(canvas, type, quality) {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), type, quality));
}

// Which formats this browser can write (AVIF only in some browsers)
export async function writable() {
  const c = document.createElement('canvas');
  c.width = c.height = 2;
  const out = {};
  for (const [k, m] of Object.entries(MIME)) {
    try {
      const b = await encode(c, m, 0.8);
      out[k] = b.type === m;
    } catch (e) {
      out[k] = false;
    }
  }
  return out;
}

export function baseName(name) {
  return name.replace(/\.[^.]+$/, '') || 'image';
}

// ---- ZIP (store only) ----
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(u8) {
  let c = 0xffffffff;
  for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export async function zip(entries) {
  const enc = new TextEncoder();
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = [];
  const central = [];
  let offset = 0;
  const used = new Set();
  for (const { name, blob } of entries) {
    // Keep names unique inside the ZIP
    let n = name;
    let i = 2;
    while (used.has(n)) n = name.replace(/(\.[^.]+)?$/, ` (${i++})$1`);
    used.add(n);
    const data = new Uint8Array(await blob.arrayBuffer());
    const nm = enc.encode(n);
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 names
    local.setUint16(8, 0, true);
    local.setUint16(10, time, true);
    local.setUint16(12, date, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, nm.length, true);
    parts.push(local, nm, data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 20, true);
    cd.setUint16(6, 20, true);
    cd.setUint16(8, 0x0800, true);
    cd.setUint16(12, time, true);
    cd.setUint16(14, date, true);
    cd.setUint32(16, crc, true);
    cd.setUint32(20, data.length, true);
    cd.setUint32(24, data.length, true);
    cd.setUint16(28, nm.length, true);
    cd.setUint32(42, offset, true);
    central.push(cd, nm);
    offset += 30 + nm.length + data.length;
  }
  const cdSize = central.reduce((s, p) => s + p.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, cdSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], { type: 'application/zip' });
}

// A small sample photo, drawn in code, for the 3D scene before a file is added
export function samplePhoto(w = 640, h = 420) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#3b5bff');
  sky.addColorStop(0.55, '#ff9a6b');
  sky.addColorStop(1, '#ffd29a');
  x.fillStyle = sky;
  x.fillRect(0, 0, w, h);
  x.fillStyle = '#fff3c4';
  x.beginPath();
  x.arc(w * 0.68, h * 0.5, h * 0.13, 0, Math.PI * 2);
  x.fill();
  const hill = (col, base, amp, f, ph) => {
    x.fillStyle = col;
    x.beginPath();
    x.moveTo(0, h);
    for (let i = 0; i <= w; i += 8) x.lineTo(i, base + Math.sin(i * f + ph) * amp + Math.sin(i * f * 2.7 + ph) * amp * 0.35);
    x.lineTo(w, h);
    x.fill();
  };
  hill('#7b4fd6', h * 0.62, h * 0.08, 0.012, 1);
  hill('#4a2f9e', h * 0.72, h * 0.07, 0.016, 3);
  hill('#24184f', h * 0.84, h * 0.05, 0.02, 5);
  return c;
}
