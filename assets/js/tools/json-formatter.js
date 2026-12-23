/* JSON formatter, validator and minifier. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('json-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const input = $('json-in');
  let mode = 'format';

  function sortKeys(v) {
    if (Array.isArray(v)) return v.map(sortKeys);
    if (v && typeof v === 'object') return Object.keys(v).sort().reduce((o, k) => { o[k] = sortKeys(v[k]); return o; }, {});
    return v;
  }
  function where(text, err) {
    const m = String(err.message).match(/position (\d+)/i);
    const lc = String(err.message).match(/line (\d+) column (\d+)/i);
    if (lc) return { line: +lc[1], col: +lc[2] };
    if (!m) return null;
    const pos = +m[1];
    const before = text.slice(0, pos);
    const line = before.split('\n').length;
    return { line, col: pos - before.lastIndexOf('\n') };
  }

  function run() {
    const text = input.value;
    const status = $('json-status');
    const out = $('json-out');
    if (!text.trim()) { out.textContent = ''; status.className = 'verdict'; status.innerHTML = '<p>Paste JSON on the left.</p>'; return; }
    let data;
    try { data = JSON.parse(text); } catch (e) {
      const at = where(text, e);
      status.className = 'verdict verdict--bad';
      status.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><p><strong>Invalid JSON${at ? ` at line ${at.line}, column ${at.col}` : ''}</strong>${String(e.message).replace(/[<>&]/g, '')}. Common causes: a trailing comma, single quotes instead of double quotes, or a missing comma between items.</p>`;
      out.textContent = '';
      return;
    }
    if ($('json-sort').checked) data = sortKeys(data);
    const ind = $('json-indent').value;
    const txt = mode === 'minify' ? JSON.stringify(data) : JSON.stringify(data, null, ind === 'tab' ? '\t' : +ind);
    out.textContent = txt;
    const kb = (n) => (n < 1024 ? n + ' bytes' : (n / 1024).toFixed(1) + ' KB');
    const size = new Blob([txt]).size, orig = new Blob([text]).size;
    status.className = 'verdict verdict--ok';
    status.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><p><strong>Valid JSON</strong>${Array.isArray(data) ? `Array with ${data.length} items` : data && typeof data === 'object' ? `Object with ${Object.keys(data).length} keys` : 'A single value'} · ${kb(orig)} → ${kb(size)}</p>`;
  }

  app.querySelectorAll('[data-json-mode]').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.jsonMode;
    app.querySelectorAll('[data-json-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    run();
  }));
  $('json-copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('json-out').textContent); } catch (err) { /* ignore */ }
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1400);
  });
  $('json-dl').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([$('json-out').textContent], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = mode === 'minify' ? 'data.min.json' : 'data.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  $('json-open').addEventListener('click', () => $('json-file').click());
  $('json-file').addEventListener('change', () => {
    const f = $('json-file').files[0]; if (!f) return;
    f.text().then((t) => { input.value = t; run(); });
  });
  app.addEventListener('input', run);
  app.addEventListener('change', run);
  run();
})();
