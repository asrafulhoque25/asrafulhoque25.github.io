/* Image compressor and WebP converter. Images are processed in the browser and never uploaded. */
(function () {
  'use strict';

  const app = document.getElementById('img-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const drop = $('img-drop');
  const input = $('img-file');
  const list = $('img-list');
  const summary = $('img-summary');
  const zipBtn = $('img-zip');
  const clearBtn = $('img-clear');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const kb = (n) => (n >= 1048576 ? (n / 1048576).toFixed(2) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');

  let items = []; // { id, file, out: Blob, name, w, h, error, url }
  let seq = 0;
  let runToken = 0;

  const settings = () => ({
    type: app.querySelector('[data-fmt][aria-pressed="true"]').dataset.fmt,
    quality: parseInt($('img-q').value, 10) / 100,
    maxW: parseInt($('img-w').value, 10) || 0,
  });

  app.querySelectorAll('[data-fmt]').forEach((b) => b.addEventListener('click', () => {
    app.querySelectorAll('[data-fmt]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    processAll();
  }));
  $('img-q').addEventListener('input', () => { $('img-q-v').textContent = $('img-q').value; });
  $('img-q').addEventListener('change', processAll);
  $('img-w').addEventListener('change', processAll);

  function addFiles(files) {
    const arr = Array.from(files).filter((f) => /^image\//.test(f.type) || /\.(heic|heif|avif|webp)$/i.test(f.name));
    if (!arr.length) return;
    const room = 40 - items.length;
    arr.slice(0, Math.max(0, room)).forEach((file) => items.push({ id: ++seq, file }));
    if (arr.length > room) summary.textContent = 'You can add up to 40 images at a time.';
    processAll();
  }

  async function decode(file) {
    if ('createImageBitmap' in window) {
      try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { /* fall back below */ }
    }
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => { resolve(im); setTimeout(() => URL.revokeObjectURL(url), 1000); };
      im.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      im.src = url;
    });
  }

  function encode(canvas, type, quality) {
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), type, quality));
  }

  async function processOne(it, s, token) {
    try {
      const src = await decode(it.file);
      const sw = src.width, sh = src.height;
      let w = sw, h = sh;
      if (s.maxW && sw > s.maxW) { w = s.maxW; h = Math.round(sh * (s.maxW / sw)); }
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const c = cv.getContext('2d');
      if (s.type === 'image/jpeg') { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); } // JPEG has no transparency
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(src, 0, 0, w, h);
      if (src.close) src.close();
      const blob = await encode(cv, s.type, s.quality);
      if (token !== runToken) return;
      if (!blob) throw new Error('encode');
      const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
      if (it.url) URL.revokeObjectURL(it.url);
      Object.assign(it, { out: blob, w, h, sw, sh, error: '', url: URL.createObjectURL(blob), name: it.file.name.replace(/\.[^.]+$/, '') + '.' + ext, fellBack: blob.type !== s.type });
    } catch (e) {
      if (token !== runToken) return;
      Object.assign(it, { out: null, error: /heic|heif/i.test(it.file.name) || /heic|heif/.test(it.file.type) ? 'This browser can\'t open HEIC photos. Open it on an iPhone or Mac in Safari, or convert it to JPG first.' : 'This image couldn\'t be read.' });
    }
  }

  async function processAll() {
    const token = ++runToken;
    const s = settings();
    drop.querySelector('strong').textContent = items.length ? 'Add more images' : 'Drop images here';
    render(true);
    for (const it of items) {
      if (token !== runToken) return;
      await processOne(it, s, token);
      render(false);
    }
  }

  function render(working) {
    clearBtn.hidden = !items.length;
    list.innerHTML = items.map((it) => {
      if (it.error) return `<div class="img-row"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><div><div class="img-row__name">${esc(it.file.name)}</div><div class="img-row__meta">${esc(it.error)}</div></div><span></span></div>`;
      if (!it.out) return `<div class="img-row"><img alt=""><div><div class="img-row__name">${esc(it.file.name)}</div><div class="img-row__meta">Compressing…</div></div><span></span></div>`;
      const saved = 1 - it.out.size / it.file.size;
      const pct = Math.round(Math.abs(saved) * 100);
      const better = saved > 0;
      const dims = it.w !== it.sw ? `${it.sw}×${it.sh} → ${it.w}×${it.h}` : `${it.w}×${it.h}`;
      return `<div class="img-row"><img src="${it.url}" alt="${esc(it.name)} preview" loading="lazy">
        <div><div class="img-row__name" title="${esc(it.name)}">${esc(it.name)}</div>
        <div class="img-row__meta">${kb(it.file.size)} → ${kb(it.out.size)} <b class="${better ? '' : 'is-worse'}">${better ? '−' : '+'}${pct}%</b> · ${dims}${better ? '' : ' · bigger than the original, keep your original file'}${it.fellBack ? ' · this browser saved it as ' + it.out.type.replace('image/', '').toUpperCase() : ''}</div></div>
        <button type="button" class="tbtn" data-dl="${it.id}">Download</button></div>`;
    }).join('');
    const done = items.filter((it) => it.out);
    const before = done.reduce((a, it) => a + it.file.size, 0);
    const after = done.reduce((a, it) => a + it.out.size, 0);
    zipBtn.disabled = !done.length || working;
    if (!items.length) summary.textContent = '';
    else if (done.length) summary.innerHTML = `${done.length} of ${items.length} image${items.length > 1 ? 's' : ''} ready · ${kb(before)} → ${kb(after)} <b style="color:#3ddc97">(${before ? Math.round((1 - after / before) * 100) : 0}% smaller)</b>`;
  }

  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-dl]');
    if (!b) return;
    const it = items.find((x) => String(x.id) === b.dataset.dl);
    if (it && it.out) save(it.out, it.name);
  });

  function save(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  /* ---------- minimal ZIP writer (stored, no compression: images are already compressed) ---------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u8) => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

  async function makeZip(files) {
    const enc = new TextEncoder();
    const d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const parts = [], central = [];
    let offset = 0;
    for (const f of files) {
      const data = new Uint8Array(await f.blob.arrayBuffer());
      const name = enc.encode(f.name);
      const crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      parts.push(lh.buffer, name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
      ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
      ch.setUint16(30, 0, true); ch.setUint16(32, 0, true); ch.setUint16(34, 0, true); ch.setUint16(36, 0, true); ch.setUint32(38, 0, true); ch.setUint32(42, offset, true);
      central.push(ch.buffer, name);
      offset += 30 + name.length + data.length;
    }
    const cdSize = central.reduce((a, p) => a + (p.byteLength !== undefined ? p.byteLength : p.length), 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
  }

  zipBtn.addEventListener('click', async () => {
    const done = items.filter((it) => it.out);
    if (!done.length) return;
    const used = new Set();
    const files = done.map((it) => {
      let n = it.name, i = 2;
      while (used.has(n.toLowerCase())) n = it.name.replace(/(\.[^.]+)$/, `-${i++}$1`);
      used.add(n.toLowerCase());
      return { name: n, blob: it.out };
    });
    zipBtn.disabled = true;
    save(await makeZip(files), 'compressed-images.zip');
    zipBtn.disabled = false;
  });

  clearBtn.addEventListener('click', () => {
    items.forEach((it) => it.url && URL.revokeObjectURL(it.url));
    items = []; runToken++; render(false); drop.querySelector('strong').textContent = 'Drop images here'; input.value = '';
  });

  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { addFiles(input.files); input.value = ''; });
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', (e) => addFiles(e.dataTransfer.files));
  window.addEventListener('paste', (e) => { if (e.clipboardData && e.clipboardData.files.length) addFiles(e.clipboardData.files); });
})();
