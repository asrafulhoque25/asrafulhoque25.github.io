/* Shopify speed checker: sends a store address to the Lab API and explains what it finds */
(() => {
  const app = document.getElementById('ssc-app');
  if (!app) return;
  const API = app.dataset.api;
  const form = document.getElementById('ssc-form');
  const input = document.getElementById('ssc-url');
  const btn = document.getElementById('ssc-go');
  const out = document.getElementById('ssc-out');
  const GUIDE = '/blog/shopify-speed-optimization/';
  const DEADLINE = new Date('2027-03-01T00:00:00Z');
  const MAIL = 'asrafulhoqueemon25@gmail.com';
  let last = null;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LEVEL = {
    high: { badge: 'error', name: 'Fix first' },
    medium: { badge: 'warning', name: 'Worth fixing' },
    low: { badge: 'info', name: 'Minor' },
    info: { badge: 'info', name: 'Check' },
    good: { badge: 'ok', name: 'Good' },
  };
  const ICON_WARN = '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>';
  const ICON_OK = '<path d="M20 6 9 17l-5-5"/>';
  const ICON_ERR = '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>';
  const svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

  function normalise(raw) {
    let t = raw.trim();
    if (!t) return '';
    if (!/^https?:\/\//i.test(t)) t = 'https://' + t;
    try {
      const u = new URL(t);
      if (!u.hostname.includes('.')) return '';
      return u.hostname;
    } catch (e) {
      return '';
    }
  }

  const STEPS = ['Loading your home page…', 'Reading apps and script tags…', 'Checking a product page…', 'Putting the report together…'];
  let stepTimer = 0;
  function loading(host) {
    btn.disabled = true;
    let i = 0;
    out.innerHTML = `<div class="ssc-loading" role="status"><span class="ssc-spin" aria-hidden="true"></span><p><strong>Checking ${esc(host)}</strong><span id="ssc-step">${STEPS[0]}</span></p></div>`;
    clearInterval(stepTimer);
    stepTimer = setInterval(() => {
      i = Math.min(i + 1, STEPS.length - 1);
      const el = document.getElementById('ssc-step');
      if (el) el.textContent = STEPS[i];
    }, 1800);
  }
  function done() {
    btn.disabled = false;
    clearInterval(stepTimer);
  }

  function showError(msg) {
    out.innerHTML = `<div class="verdict verdict--bad" role="alert">${svg(ICON_ERR)}<p><strong>Couldn't check that store</strong>${esc(msg)}</p></div>`;
  }

  async function run(host) {
    loading(host);
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: host }) });
      let data = null;
      try { data = await res.json(); } catch (e) { data = null; }
      done();
      if (!res.ok || !data || data.error) {
        showError((data && data.error) || 'Something went wrong. Try again in a moment.');
        return;
      }
      last = data;
      render(data);
      const u = new URL(location.href);
      u.searchParams.set('store', host);
      history.replaceState(null, '', u);
    } catch (e) {
      done();
      showError('The checker could not be reached. Check your connection and try again.');
    }
  }

  function daysLeft() {
    return Math.max(0, Math.ceil((DEADLINE - Date.now()) / 86400000));
  }

  function themeLine(t) {
    if (!t) return 'Theme name not found';
    const base = t.schema ? `${t.schema}${t.version ? ' ' + t.version : ''}` : t.name;
    return t.name && t.schema && t.name !== t.schema ? `${base} (saved as “${t.name}”)` : base;
  }

  function render(d) {
    const high = d.findings.filter((f) => f.level === 'high').length;
    const medium = d.findings.filter((f) => f.level === 'medium').length;
    const v = high
      ? { cls: 'bad', icon: ICON_WARN, t: `${high} thing${high > 1 ? 's' : ''} to fix first`, d: 'These have the biggest effect on speed, or will break on a set date. Start at the top.' }
      : medium
        ? { cls: 'warn', icon: ICON_WARN, t: 'No big problems, a few worth fixing', d: 'The basics are in place. The items below will still make the store feel faster.' }
        : { cls: 'ok', icon: ICON_OK, t: 'This store is in good shape', d: 'Nothing serious found in the HTML. Check real-shopper numbers in PageSpeed Insights to be sure.' };
    const s = d.stats;
    const product = d.pages.find((p) => p.label === 'Product page');
    const deadline = s.scriptTags
      ? `<div class="ssc-deadline" role="note"><b>${daysLeft()}</b><p><strong>days until March 1, 2027</strong>On that date Shopify stops running script tags, and ${s.scriptTags === 1 ? 'the app below that still uses one' : `the ${s.scriptTags} apps below that still use them`} will stop working unless they move to app embeds.</p></div>`
      : '';

    const findings = d.findings.map((f) => {
      const l = LEVEL[f.level] || LEVEL.info;
      const items = f.items && f.items.length && f.id !== 'apps'
        ? `<ul class="ssc-items">${f.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '';
      const fix = f.fix ? `<a class="ssc-fix" href="${GUIDE}#fix-${f.fix}">How to fix it: fix ${f.fix} in my Shopify speed guide</a>` : '';
      return `<li class="ssc-f ssc-f--${esc(f.level)}"><span class="badge badge--${l.badge}">${l.name}</span><div><h3>${esc(f.title)}</h3><p>${esc(f.detail)}</p>${items}${fix}</div></li>`;
    }).join('');

    const apps = d.apps.length
      ? `<details class="ssc-apps"><summary>See all ${d.apps.length} apps and services</summary><div class="issues-wrap"><table class="issues"><thead><tr><th>App or service</th><th>Type</th><th>How it loads</th></tr></thead><tbody>${d.apps.map((a) => `<tr><td>${esc(a.name)}</td><td>${esc(a.kind)}</td><td>${a.via.map((x) => x === 'script tag' ? '<span class="badge badge--error">script tag</span>' : esc(x)).join(', ')}</td></tr>`).join('')}</tbody></table></div></details>`
      : '';

    const psi = `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(d.url)}&form_factor=mobile`;
    out.innerHTML = `
      <div class="ssc-head">
        <p class="ssc-host"><strong>${esc(d.host)}</strong><span>Theme: ${esc(themeLine(d.theme))}</span><span>Checked the home page${product ? ` and <a href="${esc(product.url)}" target="_blank" rel="noopener nofollow">one product page</a>` : ''}</span></p>
      </div>
      <div class="verdict verdict--${v.cls}" role="status">${svg(v.icon)}<p><strong>${v.t}</strong>${v.d}</p></div>
      ${deadline}
      <div class="stats">
        <div class="stat ${s.apps >= 15 ? 'stat--bad' : s.apps >= 8 ? 'stat--warn' : 'stat--ok'}"><b>${s.apps}</b><span>Apps and services</span></div>
        <div class="stat ${s.scriptTags ? 'stat--bad' : 'stat--ok'}"><b>${s.scriptTags}</b><span>Script tags</span></div>
        <div class="stat"><b>${s.scripts}</b><span>Scripts on home page</span></div>
        <div class="stat ${s.htmlKB >= 700 ? 'stat--warn' : ''}"><b>${s.htmlKB}<small> KB</small></b><span>Home page HTML</span></div>
      </div>
      <ol class="ssc-list">${findings}</ol>
      ${apps}
      <div class="ssc-next">
        <h3>Next steps</h3>
        <div class="actions">
          <a class="tbtn" href="${psi}" target="_blank" rel="noopener">${svg('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>')}Real-shopper numbers in PageSpeed Insights</a>
          <button type="button" class="tbtn" data-act="copy">${svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>')}<span>Copy the report</span></button>
          <button type="button" class="tbtn" data-act="again">Check another store</button>
        </div>
        <div class="ssc-help">
          <p><strong>Want me to fix these?</strong> Email me this report and I'll reply with the three fixes I'd make first, free.</p>
          <div class="actions">
            <a class="tbtn tbtn--accent" href="${mailto(d)}">${svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>')}Email me the report</a>
            <a class="tbtn" href="https://cal.com/asrafulhoque/intro" data-cal-open aria-haspopup="dialog">Book a free 30-minute call</a>
          </div>
        </div>
      </div>`;
    out.querySelector('.ssc-head').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }

  function reportText(d) {
    const lines = [`Shopify speed check: ${d.host}`, `Theme: ${themeLine(d.theme)}`, `Apps and services: ${d.stats.apps}, script tags: ${d.stats.scriptTags}, home page HTML: ${d.stats.htmlKB} KB`, ''];
    d.findings.forEach((f) => {
      const l = LEVEL[f.level] || LEVEL.info;
      lines.push(`[${l.name}] ${f.title}`);
      if (f.items && f.items.length && f.id !== 'apps') lines.push('  ' + f.items.join(', '));
    });
    if (d.apps.length) lines.push('', 'Apps: ' + d.apps.map((a) => a.name).join(', '));
    lines.push('', `Checked with ${location.origin}/tools/shopify-speed-checker/`);
    return lines.join('\n');
  }

  function mailto(d) {
    let body = `Hi Asraful,\n\nCan you tell me the three fixes you'd make first on my store?\n\n${reportText(d)}`;
    if (body.length > 1800) body = body.slice(0, 1800) + '\n…';
    return `mailto:${MAIL}?subject=${encodeURIComponent('Shopify speed check: ' + d.host)}&body=${encodeURIComponent(body)}`;
  }

  out.addEventListener('click', async (e) => {
    // The booking pop-up only binds to links that exist at page load, so hand the click to the navbar button
    const cal = e.target.closest('[data-cal-open]');
    if (cal && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0)) {
      const nav = document.querySelector('.nav [data-cal-open]');
      if (nav) { e.preventDefault(); nav.click(); }
      return;
    }
    const a = e.target.closest('[data-act]');
    if (!a || !last) return;
    if (a.dataset.act === 'again') {
      out.innerHTML = '';
      input.value = '';
      input.focus();
      const u = new URL(location.href);
      u.searchParams.delete('store');
      history.replaceState(null, '', u);
    }
    if (a.dataset.act === 'copy') {
      const label = a.querySelector('span');
      try {
        await navigator.clipboard.writeText(reportText(last));
        label.textContent = 'Copied';
      } catch (err) {
        label.textContent = 'Copy failed';
      }
      setTimeout(() => { label.textContent = 'Copy the report'; }, 1800);
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const host = normalise(input.value);
    if (!host) {
      showError('Type your store address, like yourstore.com or yourstore.myshopify.com.');
      input.focus();
      return;
    }
    input.value = host;
    run(host);
  });

  // A link like ?store=yourstore.com runs the check straight away
  const pre = normalise(new URLSearchParams(location.search).get('store') || '');
  if (pre) {
    input.value = pre;
    run(pre);
  }
})();
