/* QR code generator. Uses qrcode-generator (MIT) and runs entirely in the browser. */
(function () {
  'use strict';

  const app = document.getElementById('qr-app');
  if (!app || typeof qrcode === 'undefined') return;
  qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

  const $ = (id) => document.getElementById(id);
  const stage = $('qr-stage');
  const payloadEl = $('qr-payload');
  const warnEl = $('qr-warn');
  let type = 'url';
  let lastSvg = '';
  let lastQr = null;

  // which inputs belong to each QR type
  app.querySelectorAll('[data-qr-type]').forEach((b) => b.addEventListener('click', () => {
    type = b.dataset.qrType;
    app.querySelectorAll('[data-qr-type]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    app.querySelectorAll('[data-for]').forEach((g) => { g.hidden = !g.dataset.for.split(' ').includes(type); });
    draw();
  }));

  const wifiEscape = (s) => s.replace(/([\\;,:"])/g, '\\$1');

  function payload() {
    const v = (id) => ($(id).value || '').trim();
    switch (type) {
      case 'url': {
        const u = v('qr-url');
        if (!u) return '';
        return /^[a-z][a-z0-9+.-]*:/i.test(u) ? u : 'https://' + u;
      }
      case 'text': return $('qr-text').value;
      case 'whatsapp': {
        const num = v('qr-wa').replace(/[^\d]/g, '');
        if (!num) return '';
        const msg = v('qr-wa-msg');
        return `https://wa.me/${num}` + (msg ? `?text=${encodeURIComponent(msg)}` : '');
      }
      case 'wifi': {
        const ssid = $('qr-ssid').value;
        if (!ssid) return '';
        const enc = $('qr-enc').value;
        const pass = $('qr-pass').value;
        const hidden = $('qr-hidden').checked;
        return `WIFI:T:${enc};S:${wifiEscape(ssid)};` + (enc !== 'nopass' ? `P:${wifiEscape(pass)};` : '') + (hidden ? 'H:true;' : '') + ';';
      }
      case 'email': {
        const to = v('qr-email');
        if (!to) return '';
        const q = [];
        if (v('qr-subject')) q.push('subject=' + encodeURIComponent(v('qr-subject')));
        if (v('qr-body')) q.push('body=' + encodeURIComponent(v('qr-body')));
        return `mailto:${to}` + (q.length ? '?' + q.join('&') : '');
      }
      case 'phone': {
        const p = v('qr-phone').replace(/[^\d+]/g, '');
        return p ? `tel:${p}` : '';
      }
      default: return '';
    }
  }

  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function buildSvg(qr, margin, fg, bg) {
    const n = qr.getModuleCount();
    const size = n + margin * 2;
    let d = '';
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (!qr.isDark(r, c)) { c++; continue; }
        let run = 1;
        while (c + run < n && qr.isDark(r, c + run)) run++;
        d += `M${c + margin} ${r + margin}h${run}v1h-${run}z`;
        c += run;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="${bg}"/><path fill="${fg}" d="${d}"/></svg>`;
  }

  function draw() {
    const data = payload();
    const fg = $('qr-fg').value, bg = $('qr-bg').value;
    const margin = parseInt($('qr-margin').value, 10);
    $('qr-margin-v').textContent = String(margin);
    const dl = app.querySelectorAll('[data-dl]');
    payloadEl.textContent = data || 'Fill in the fields to create your QR code.';
    warnEl.hidden = true;
    if (!data) {
      stage.innerHTML = '<p class="qr-empty">Your QR code will appear here.</p>';
      lastSvg = ''; lastQr = null; dl.forEach((b) => { b.disabled = true; });
      return;
    }
    let qr;
    try {
      qr = qrcode(0, $('qr-ecc').value);
      qr.addData(data, 'Byte');
      qr.make();
    } catch (e) {
      stage.innerHTML = '<p class="qr-empty">That is too much text for one QR code. Shorten it, or use a lower error correction level.</p>';
      lastSvg = ''; lastQr = null; dl.forEach((b) => { b.disabled = true; });
      return;
    }
    lastQr = { qr, margin, fg, bg };
    lastSvg = buildSvg(qr, margin, fg, bg);
    stage.innerHTML = lastSvg;
    stage.firstChild.setAttribute('role', 'img');
    stage.firstChild.setAttribute('aria-label', 'QR code');
    dl.forEach((b) => { b.disabled = false; });

    const lf = lum(fg), lb = lum(bg);
    const ratio = (Math.max(lf, lb) + 0.05) / (Math.min(lf, lb) + 0.05);
    const msgs = [];
    if (lf > lb) msgs.push('The code is lighter than the background. Many phone cameras can\'t read inverted QR codes, so keep the code dark on a light background.');
    else if (ratio < 4) msgs.push('The colours are too close. Use a darker code colour or a lighter background so phones can scan it reliably.');
    if (margin < 2) msgs.push('A very small border makes the code harder to scan. Keep at least 2, ideally 4.');
    if (msgs.length) { warnEl.innerHTML = msgs.join('<br>'); warnEl.hidden = false; }
  }

  function download(name, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  const fileBase = () => 'qr-code-' + type;
  app.querySelector('[data-dl="svg"]').addEventListener('click', () => { if (lastSvg) download(fileBase() + '.svg', new Blob([lastSvg], { type: 'image/svg+xml' })); });
  app.querySelector('[data-dl="png"]').addEventListener('click', () => {
    if (!lastQr) return;
    const { qr, margin, fg, bg } = lastQr;
    const n = qr.getModuleCount() + margin * 2;
    const target = parseInt($('qr-size').value, 10);
    const scale = Math.max(1, Math.floor(target / n));
    const cv = document.createElement('canvas');
    cv.width = cv.height = n * scale;
    const c = cv.getContext('2d');
    c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = fg;
    const m = qr.getModuleCount();
    for (let r = 0; r < m; r++) for (let col = 0; col < m; col++) if (qr.isDark(r, col)) c.fillRect((col + margin) * scale, (r + margin) * scale, scale, scale);
    cv.toBlob((b) => b && download(fileBase() + '.png', b), 'image/png');
  });

  app.addEventListener('input', draw);
  app.addEventListener('change', draw);
  draw();
})();
