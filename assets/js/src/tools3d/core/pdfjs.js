// pdf.js (Apache-2.0), loaded only when a PDF page tool needs to draw pages.
const WORKER = '/assets/js/vendor/pdfjs/pdf.worker.min.mjs?v=4.10.38';
let lib = null;
export async function pdfjs() {
  if (!lib) {
    lib = await import('pdfjs-dist/build/pdf.min.mjs');
    lib.GlobalWorkerOptions.workerSrc = WORKER;
  }
  return lib;
}
export async function openPdf(data) {
  const p = await pdfjs();
  return p.getDocument({ data: data.slice ? data.slice(0) : data, isEvalSupported: false }).promise;
}
// Draw one page (numbered from 1) into a canvas, at most maxSide pixels on its longest side
export async function drawPage(doc, n, maxSide = 300, rotation = 0) {
  const page = await doc.getPage(n);
  const base = page.getViewport({ scale: 1, rotation: (page.rotate + rotation) % 360 });
  const scale = maxSide / Math.max(base.width, base.height);
  const vp = page.getViewport({ scale, rotation: (page.rotate + rotation) % 360 });
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(vp.width));
  c.height = Math.max(1, Math.round(vp.height));
  const x = c.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: x, viewport: vp }).promise;
  return c;
}
