/* Favicon generator: PNG sizes, a multi-size favicon.ico, a web manifest and the HTML tags. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('fav-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const SIZES = [
    { name: 'favicon-16x16.png', s: 16 }, { name: 'favicon-32x32.png', s: 32 }, { name: 'favicon-48x48.png', s: 48 },
    { name: 'apple-touch-icon.png', s: 180, solid: true }, { name: 'android-chrome-192x192.png', s: 192 }, { name: 'android-chrome-512x512.png', s: 512 },
  ];
  let src = null, srcName = '', files = [];

  function load(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => { src = im; srcName = file.name; $('fav-drop').querySelector('strong').textContent = file.name; render(); };
    im.onerror = () => { $('fav-msg').textContent = 'That file couldn\'t be opened. Use a PNG, JPG, WebP or SVG.'; };
    im.src = url;
  }

  function draw(size, solid) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const pad = Math.round(size * (+$('fav-pad').value / 100));
    const radius = +$('fav-round').value / 100;
    const bgOn = $('fav-bg-on').checked || solid;
    const bg = $('fav-bg').value;
    g.save();
    if (radius > 0 && !solid) {
      const r = size * radius / 2;
      g.beginPath(); g.moveTo(r, 0); g.arcTo(size, 0, size, size, r); g.arcTo(size, size, 0, size, r); g.arcTo(0, size, 0, 0, r); g.arcTo(0, 0, size, 0, r); g.closePath(); g.clip();
    }
    if (bgOn) { g.fillStyle = bg; g.fillRect(0, 0, size, size); }
    const box = size - pad * 2;
    const k = Math.min(box / src.width, box / src.height);
    const w = src.width * k, h = src.height * k;
    g.imageSmoothingQuality = 'high';
    g.drawImage(src, (size - w) / 2, (size - h) / 2, w, h);
    g.restore();
    return c;
  }
  const toBlob = (c) => new Promise((r) => c.toBlob(r, 'image/png'));

  // ICO file that stores PNG images (supported by all current browsers and Windows)
  async function ico(pngs) {
    const bufs = await Promise.all(pngs.map((p) => p.blob.arrayBuffer()));
    const head = new DataView(new ArrayBuffer(6 + 16 * pngs.length));
    head.setUint16(0, 0, true); head.setUint16(2, 1, true); head.setUint16(4, pngs.length, true);
    let off = 6 + 16 * pngs.length;
    pngs.forEach((p, i) => {
      const o = 6 + i * 16;
      head.setUint8(o, p.s >= 256 ? 0 : p.s); head.setUint8(o + 1, p.s >= 256 ? 0 : p.s);
      head.setUint8(o + 2, 0); head.setUint8(o + 3, 0); head.setUint16(o + 4, 1, true); head.setUint16(o + 6, 32, true);
      head.setUint32(o + 8, bufs[i].byteLength, true); head.setUint32(o + 12, off, true);
      off += bufs[i].byteLength;
    });
    return new Blob([head.buffer, ...bufs], { type: 'image/x-icon' });
  }

  async function render() {
    if (!src) return;
    $('fav-msg').textContent = '';
    files = [];
    const prev = [];
    for (const z of SIZES) {
      const c = draw(z.s, z.solid);
      const blob = await toBlob(c);
      files.push({ name: z.name, blob, s: z.s });
      prev.push(`<figure class="fav-pv"><img src="${URL.createObjectURL(blob)}" width="${Math.min(z.s, 96)}" height="${Math.min(z.s, 96)}" alt="${z.s} pixel icon"><figcaption>${z.s}×${z.s}</figcaption></figure>`);
    }
    files.unshift({ name: 'favicon.ico', blob: await ico(files.filter((f) => f.s <= 48)) });
    const appName = $('fav-name').value.trim() || 'My site';
    const theme = $('fav-bg').value;
    const manifest = JSON.stringify({ name: appName, short_name: appName.slice(0, 12), icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' }, { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }], theme_color: theme, background_color: theme, display: 'standalone' }, null, 2);
    files.push({ name: 'site.webmanifest', blob: new Blob([manifest], { type: 'application/manifest+json' }) });
    $('fav-preview').innerHTML = prev.join('');
    $('fav-code').textContent = [
      '<link rel="icon" href="/favicon.ico" sizes="48x48">',
      '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
      '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
      '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
      '<link rel="manifest" href="/site.webmanifest">',
      `<meta name="theme-color" content="${theme}">`,
    ].join('\n');
    $('fav-zip').disabled = false;
    // browser tab mock-up
    $('fav-tab').src = URL.createObjectURL(files.find((f) => f.name === 'favicon-32x32.png').blob);
    $('fav-tab-name').textContent = appName;
  }

  /* minimal ZIP writer (stored) */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (u) => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  async function zip(list) {
    const enc = new TextEncoder(); const parts = [], central = []; let off = 0;
    for (const f of list) {
      const d = new Uint8Array(await f.blob.arrayBuffer()), n = enc.encode(f.name), crc = crc32(d);
      const l = new DataView(new ArrayBuffer(30));
      l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint32(14, crc, true); l.setUint32(18, d.length, true); l.setUint32(22, d.length, true); l.setUint16(26, n.length, true);
      parts.push(l.buffer, n, d);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
      central.push(c.buffer, n);
      off += 30 + n.length + d.length;
    }
    const size = central.reduce((a, p) => a + (p.byteLength !== undefined ? p.byteLength : p.length), 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, list.length, true); e.setUint16(10, list.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, e.buffer], { type: 'application/zip' });
  }

  $('fav-zip').addEventListener('click', async () => {
    const url = URL.createObjectURL(await zip(files));
    const a = document.createElement('a'); a.href = url; a.download = 'favicons.zip'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  $('fav-copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('fav-code').textContent); } catch (err) { /* ignore */ }
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1400);
  });
  const drop = $('fav-drop'), input = $('fav-file');
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => load(input.files[0]));
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', (e) => load(e.dataTransfer.files[0]));
  ['fav-pad', 'fav-round', 'fav-bg', 'fav-bg-on', 'fav-name'].forEach((id) => $(id).addEventListener('input', () => { $('fav-pad-v').textContent = $('fav-pad').value + '%'; $('fav-round-v').textContent = $('fav-round').value + '%'; render(); }));
})();
