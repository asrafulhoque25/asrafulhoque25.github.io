/*! qrcode-generator 1.4.4 | (c) 2009 Kazuhiko Arase | MIT license | "QR Code" is a registered trademark of DENSO WAVE INCORPORATED */
// Small wrapper: text in, a square grid of dark/light modules out, plus SVG and canvas drawing.
import qrcode from 'qrcode-generator';

qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

// level: 'L' | 'M' | 'Q' | 'H' (error correction)
export function qrMatrix(text, level = 'M') {
  const q = qrcode(0, level);
  q.addData(text, 'Byte');
  q.make();
  const n = q.getModuleCount();
  const rows = [];
  for (let r = 0; r < n; r++) { const row = []; for (let c = 0; c < n; c++) row.push(q.isDark(r, c)); rows.push(row); }
  return { n, rows, version: (n - 17) / 4 };
}

// Draw the code on a 2D canvas context inside a square at (x, y) of size s, with a quiet zone of `quiet` modules
export function drawQr(ctx, m, x, y, s, { dark = '#000', light = '#fff', quiet = 4, dots = false } = {}) {
  const cell = s / (m.n + quiet * 2);
  ctx.fillStyle = light;
  ctx.fillRect(x, y, s, s);
  ctx.fillStyle = dark;
  for (let r = 0; r < m.n; r++) {
    for (let c = 0; c < m.n; c++) {
      if (!m.rows[r][c]) continue;
      const px = x + (c + quiet) * cell;
      const py = y + (r + quiet) * cell;
      const finder = (r < 7 && c < 7) || (r < 7 && c >= m.n - 7) || (r >= m.n - 7 && c < 7);
      if (dots && !finder) { ctx.beginPath(); ctx.arc(px + cell / 2, py + cell / 2, cell * 0.46, 0, Math.PI * 2); ctx.fill(); } else ctx.fillRect(px, py, cell + 0.5, cell + 0.5);
    }
  }
}

export function qrSvg(m, { dark = '#000', light = '#fff', quiet = 4, size = 1024 } = {}) {
  const n = m.n + quiet * 2;
  let d = '';
  for (let r = 0; r < m.n; r++) for (let c = 0; c < m.n; c++) if (m.rows[r][c]) d += `M${c + quiet} ${r + quiet}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${size}" height="${size}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}
