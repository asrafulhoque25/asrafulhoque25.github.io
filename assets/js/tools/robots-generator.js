/* robots.txt generator. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('rb-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const AI_BOTS = [
    ['GPTBot', 'OpenAI (model training)'],
    ['Google-Extended', 'Google Gemini training (does not affect Google Search)'],
    ['CCBot', 'Common Crawl'],
    ['ClaudeBot', 'Anthropic'],
    ['PerplexityBot', 'Perplexity'],
    ['Applebot-Extended', 'Apple AI training (does not affect Apple search)'],
  ];
  $('rb-ai').innerHTML = AI_BOTS.map(([b, who]) => `<label class="chk"><input type="checkbox" value="${b}"> <span><b>${b}</b> · ${who}</span></label>`).join('');

  const PRESETS = {
    wordpress: { disallow: '/wp-admin/', allow: '/wp-admin/admin-ajax.php' },
    general: { disallow: '', allow: '' },
    staging: null,
  };
  let mode = 'general';
  app.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.preset;
    app.querySelectorAll('[data-preset]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const p = PRESETS[mode];
    if (p) { $('rb-disallow').value = p.disallow; $('rb-allow').value = p.allow; }
    run();
  }));

  const lines = (id) => $(id).value.split(/\n/).map((s) => s.trim()).filter(Boolean)
    .map((s) => (/^https?:\/\//i.test(s) || s.startsWith('/') || s.startsWith('*') ? s : '/' + s));

  function run() {
    const out = [];
    const warn = [];
    const sitemap = $('rb-sitemap').value.trim();
    out.push('# robots.txt made with asrafulhoque25.github.io/tools/robots-txt-generator/');
    out.push('User-agent: *');
    if (mode === 'staging') {
      out.push('Disallow: /');
      warn.push(['error', 'This blocks the whole site from all search engines. Only use it on a test or staging site, never on your live website.']);
    } else {
      const dis = lines('rb-disallow');
      const allow = lines('rb-allow');
      allow.forEach((a) => out.push('Allow: ' + a));
      dis.forEach((d) => out.push('Disallow: ' + d));
      if (!dis.length && !allow.length) out.push('Disallow:');
      if (dis.includes('/')) warn.push(['error', '"Disallow: /" blocks your entire site from search engines.']);
      if (dis.some((d) => /\.(css|js)$|\/(assets|static|css|js)\/?$/i.test(d))) warn.push(['warning', 'Blocking CSS or JavaScript stops Google from seeing your pages properly. Leave them open.']);
    }
    const delay = parseInt($('rb-delay').value, 10);
    if (delay > 0) { out.push('Crawl-delay: ' + delay); warn.push(['info', 'Google ignores Crawl-delay. Bing and some other crawlers follow it.']); }
    const ai = [...$('rb-ai').querySelectorAll('input:checked')].map((i) => i.value);
    ai.forEach((b) => { out.push(''); out.push('User-agent: ' + b); out.push('Disallow: /'); });
    if (sitemap) {
      out.push('');
      if (!/^https?:\/\//i.test(sitemap)) warn.push(['warning', 'The sitemap must be a full URL, starting with https://']);
      out.push('Sitemap: ' + sitemap);
    } else warn.push(['info', 'Add your sitemap URL so search engines find all your pages faster.']);
    $('rb-out').textContent = out.join('\n') + '\n';
    $('rb-warn').innerHTML = warn.map(([s, t]) => `<li><span class="badge badge--${s}">${s === 'error' ? 'Careful' : s === 'warning' ? 'Check' : 'Note'}</span><span>${t}</span></li>`).join('')
      || '<li><span class="badge badge--ok">Good</span><span>Search engines can crawl your site.</span></li>';
  }

  $('rb-copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('rb-out').textContent); } catch (err) { /* ignore */ }
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1400);
  });
  $('rb-dl').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([$('rb-out').textContent], { type: 'text/plain' }));
    const a = document.createElement('a'); a.href = url; a.download = 'robots.txt'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  app.addEventListener('input', run);
  app.addEventListener('change', run);
  run();
})();
