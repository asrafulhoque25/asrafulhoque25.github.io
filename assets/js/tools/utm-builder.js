/* UTM link builder. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('utm-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const F = ['source', 'medium', 'campaign', 'term', 'content'];
  const PRESETS = {
    facebook: { source: 'facebook', medium: 'paid_social' },
    instagram: { source: 'instagram', medium: 'social' },
    google: { source: 'google', medium: 'cpc' },
    newsletter: { source: 'newsletter', medium: 'email' },
    whatsapp: { source: 'whatsapp', medium: 'messaging' },
    linkedin: { source: 'linkedin', medium: 'social' },
  };
  app.querySelectorAll('[data-utm-preset]').forEach((b) => b.addEventListener('click', () => {
    const p = PRESETS[b.dataset.utmPreset];
    $('utm-source').value = p.source; $('utm-medium').value = p.medium;
    run();
  }));

  const clean = (s) => s.trim();
  function run() {
    const base = $('utm-url').value.trim();
    const warn = [];
    let url;
    try { url = new URL(/^[a-z]+:\/\//i.test(base) ? base : 'https://' + base); } catch (e) { url = null; }
    const vals = {};
    F.forEach((k) => { vals[k] = clean($('utm-' + k).value); });
    if (!base || !url) {
      $('utm-out').textContent = 'Enter your page URL to build the link.';
      $('utm-warn').innerHTML = '';
      return;
    }
    F.forEach((k) => {
      url.searchParams.delete('utm_' + k);
      if (vals[k]) url.searchParams.set('utm_' + k, vals[k]);
    });
    $('utm-out').textContent = url.toString();
    if (!vals.source || !vals.medium || !vals.campaign) warn.push(['warning', 'Fill in source, medium and campaign. Google Analytics needs all three to report the visit correctly.']);
    if (F.some((k) => /[A-Z]/.test(vals[k]))) warn.push(['info', 'UTM values are case-sensitive: "Facebook" and "facebook" show as two different sources. Lowercase is safest.']);
    if (F.some((k) => /\s/.test(vals[k]))) warn.push(['info', 'Spaces become %20 or + in the link. Use dashes or underscores instead.']);
    if (url.hostname && /(^|\.)(bit\.ly|tinyurl\.com)$/i.test(url.hostname)) warn.push(['warning', 'Add UTM tags to your real page URL, then shorten the result. Tags on a short link are lost.']);
    $('utm-warn').innerHTML = (warn.length ? warn : [['ok', 'Ready to use. Paste it into your ad, post or email.']]).map(([s, t]) =>
      `<li><span class="badge badge--${s}">${{ warning: 'Check', info: 'Note', ok: 'Good' }[s]}</span><span>${t}</span></li>`).join('');
  }
  $('utm-copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('utm-out').textContent); } catch (err) { /* ignore */ }
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy link'; }, 1400);
  });
  app.addEventListener('input', run);
  run();
})();
