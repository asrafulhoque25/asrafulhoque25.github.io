/* WhatsApp click-to-chat link and button generator. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('wa-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  app.querySelectorAll('[data-wa-msg]').forEach((b) => b.addEventListener('click', () => { $('wa-msg').value = b.dataset.waMsg; run(); }));

  function run() {
    let num = $('wa-num').value.replace(/[^\d]/g, '');
    const warn = [];
    // a common slip: a local number with its leading 0 after the country code (e.g. 88 017...)
    if (/^8800/.test(num)) { num = '880' + num.slice(4); warn.push(['info', 'Removed the extra 0 after the country code 880.']); }
    if (/^0/.test(num)) warn.push(['warning', 'Start with the country code, not 0. For Bangladesh 01712345678 becomes 8801712345678.']);
    const msg = $('wa-msg').value;
    const label = $('wa-label').value.trim() || 'Chat on WhatsApp';
    if (!num) {
      $('wa-link').textContent = 'Enter your WhatsApp number to create the link.';
      $('wa-code').textContent = '';
      $('wa-test').removeAttribute('href');
      $('wa-warn').innerHTML = '';
      return;
    }
    if (num.length < 8 || num.length > 15) warn.push(['warning', 'That number looks too short or too long. Use the full international number, digits only.']);
    const link = `https://wa.me/${num}` + (msg.trim() ? `?text=${encodeURIComponent(msg)}` : '');
    $('wa-link').textContent = link;
    $('wa-test').href = link;
    $('wa-code').textContent = `<a href="${esc(link)}" target="_blank" rel="noopener"\n   style="display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;background:#25D366;color:#fff;font:600 16px/1 system-ui,sans-serif;text-decoration:none">\n  ${esc(label)}\n</a>`;
    $('wa-preview').innerHTML = `<a href="${esc(link)}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;background:#25D366;color:#fff;font:600 16px/1 system-ui,sans-serif;text-decoration:none">${esc(label)}</a>`;
    $('wa-warn').innerHTML = (warn.length ? warn : [['ok', 'Test the link on your phone before you share it.']]).map(([s, t]) =>
      `<li><span class="badge badge--${s}">${{ warning: 'Check', info: 'Note', ok: 'Good' }[s]}</span><span>${t}</span></li>`).join('');
  }
  async function copy(text, b, label) {
    try { await navigator.clipboard.writeText(text); } catch (err) { /* ignore */ }
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = label; }, 1400);
  }
  $('wa-copy').addEventListener('click', (e) => copy($('wa-link').textContent, e.currentTarget, 'Copy link'));
  $('wa-copy-code').addEventListener('click', (e) => copy($('wa-code').textContent, e.currentTarget, 'Copy'));
  app.addEventListener('input', run);
  run();
})();
