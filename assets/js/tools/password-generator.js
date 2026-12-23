/* Password generator. Uses the browser's cryptographic random numbers; nothing leaves the page. */
(function () {
  'use strict';
  const app = document.getElementById('pw-app');
  if (!app || !window.crypto || !crypto.getRandomValues) return;
  const $ = (id) => document.getElementById(id);
  const SETS = {
    lower: 'abcdefghijklmnopqrstuvwxyz',
    upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    digits: '0123456789',
    symbols: '!@#$%^&*()-_=+[]{};:,.?/~',
  };
  const SIMILAR = /[Il1O0o|`'"]/g;

  // unbiased random integer in [0, n)
  function rnd(n) {
    const buf = new Uint32Array(1);
    const limit = Math.floor(0x100000000 / n) * n;
    let x;
    do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= limit);
    return x % n;
  }

  function pools() {
    const out = [];
    for (const k of Object.keys(SETS)) {
      if (!$('pw-' + k).checked) continue;
      let s = SETS[k];
      if ($('pw-similar').checked) s = s.replace(SIMILAR, '');
      out.push(s);
    }
    return out;
  }

  function make(len, ps) {
    const all = ps.join('');
    // one character from every chosen set, the rest from all of them, then shuffle
    const chars = ps.map((p) => p[rnd(p.length)]);
    while (chars.length < len) chars.push(all[rnd(all.length)]);
    for (let i = chars.length - 1; i > 0; i--) { const j = rnd(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
    return chars.join('');
  }

  function strength(len, poolSize) {
    const bits = Math.round(len * Math.log2(poolSize));
    const label = bits < 45 ? ['Weak', 'bad'] : bits < 65 ? ['Fair', 'warn'] : bits < 90 ? ['Strong', 'ok'] : ['Very strong', 'ok'];
    return { bits, label };
  }

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function generate() {
    const len = parseInt($('pw-len').value, 10);
    $('pw-len-v').textContent = String(len);
    const ps = pools();
    const out = $('pw-list');
    if (!ps.length) { out.innerHTML = '<p class="tool__note">Choose at least one type of character.</p>'; $('pw-strength').innerHTML = ''; return; }
    const size = new Set(ps.join('')).size;
    const st = strength(len, size);
    $('pw-strength').innerHTML = `<span class="badge badge--${st.label[1] === 'bad' ? 'error' : st.label[1] === 'warn' ? 'warning' : 'ok'}">${st.label[0]}</span> about ${st.bits} bits of entropy`;
    const n = 5;
    out.innerHTML = Array.from({ length: n }, () => make(len, ps)).map((pw, i) =>
      `<div class="pw-row"><code>${esc(pw)}</code><button type="button" class="tbtn" data-copy="${i}">Copy</button></div>`).join('');
  }

  $('pw-list').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const text = b.previousElementSibling.textContent;
    try { await navigator.clipboard.writeText(text); } catch (err) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e2) { /* ignore */ } ta.remove();
    }
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1400);
  });
  app.addEventListener('input', generate);
  $('pw-again').addEventListener('click', generate);
  generate();
})();
