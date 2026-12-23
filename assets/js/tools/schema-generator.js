/* Schema markup (JSON-LD) generator: Local Business, Product, FAQ and Organization. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('sc-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const v = (id) => ($(id) ? $(id).value.trim() : '');
  const list = (id) => v(id).split(/\n/).map((s) => s.trim()).filter(Boolean);
  let type = 'local';

  app.querySelectorAll('[data-sc-type]').forEach((b) => b.addEventListener('click', () => {
    type = b.dataset.scType;
    app.querySelectorAll('[data-sc-type]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    app.querySelectorAll('[data-sc]').forEach((g) => { g.hidden = !g.dataset.sc.split(' ').includes(type); });
    run();
  }));

  // FAQ rows
  const faqBox = $('sc-faq');
  function addFaq(q = '', a = '') {
    const row = document.createElement('div');
    row.className = 'faq-row';
    row.innerHTML = '<div class="field"><label>Question</label><input type="text" class="fq"></div><div class="field"><label>Answer</label><textarea rows="2" class="fa"></textarea></div><button type="button" class="tbtn" data-del>Remove</button>';
    row.querySelector('.fq').value = q; row.querySelector('.fa').value = a;
    faqBox.appendChild(row);
  }
  $('sc-faq-add').addEventListener('click', () => { addFaq(); run(); });
  faqBox.addEventListener('click', (e) => { if (e.target.closest('[data-del]')) { e.target.closest('.faq-row').remove(); run(); } });
  addFaq('How long does delivery take?', 'Orders inside Dhaka arrive in 1–2 days and outside Dhaka in 3–5 days.');
  addFaq('Can I return a product?', 'Yes. You can return unused items within 7 days for a full refund.');

  const clean = (o) => {
    if (Array.isArray(o)) { const a = o.map(clean).filter((x) => x !== undefined); return a.length ? a : undefined; }
    if (o && typeof o === 'object') {
      const r = {};
      for (const k in o) { const c = clean(o[k]); if (c !== undefined && !(typeof c === 'object' && !Array.isArray(c) && Object.keys(c).filter((x) => x !== '@type').length === 0)) r[k] = c; }
      return Object.keys(r).length ? r : undefined;
    }
    return o === '' || o === null || o === undefined ? undefined : o;
  };

  function build() {
    const warn = [];
    let data;
    if (type === 'local') {
      data = {
        '@context': 'https://schema.org', '@type': v('lb-type') || 'LocalBusiness',
        name: v('lb-name'), url: v('lb-url'), telephone: v('lb-phone'), image: v('lb-image'), priceRange: v('lb-price'),
        address: { '@type': 'PostalAddress', streetAddress: v('lb-street'), addressLocality: v('lb-city'), addressRegion: v('lb-region'), postalCode: v('lb-zip'), addressCountry: v('lb-country') },
        geo: v('lb-lat') && v('lb-lng') ? { '@type': 'GeoCoordinates', latitude: parseFloat(v('lb-lat')), longitude: parseFloat(v('lb-lng')) } : undefined,
        openingHours: list('lb-hours'),
        sameAs: list('lb-same'),
      };
      if (!v('lb-name')) warn.push(['error', 'Add the business name.']);
      if (!v('lb-street') || !v('lb-city')) warn.push(['warning', 'Add the full address. Google uses it to match your business.']);
      if (!v('lb-phone')) warn.push(['info', 'Adding a phone number helps Google connect this to your Business Profile.']);
    } else if (type === 'product') {
      const price = v('pr-price');
      data = {
        '@context': 'https://schema.org', '@type': 'Product',
        name: v('pr-name'), image: list('pr-image'), description: v('pr-desc'), sku: v('pr-sku'),
        brand: v('pr-brand') ? { '@type': 'Brand', name: v('pr-brand') } : undefined,
        offers: price ? { '@type': 'Offer', url: v('pr-url'), price: price, priceCurrency: v('pr-cur') || 'USD', availability: 'https://schema.org/' + v('pr-avail'), itemCondition: 'https://schema.org/NewCondition' } : undefined,
        aggregateRating: v('pr-rating') && v('pr-count') ? { '@type': 'AggregateRating', ratingValue: parseFloat(v('pr-rating')), reviewCount: parseInt(v('pr-count'), 10) } : undefined,
      };
      if (!v('pr-name')) warn.push(['error', 'Add the product name.']);
      if (!price) warn.push(['warning', 'Add a price so the product can show price and stock in search results.']);
      else if (!/^\d+(\.\d+)?$/.test(price)) warn.push(['error', 'Price should be a number only, like 29.99, with no currency symbol.']);
      if (!list('pr-image').length) warn.push(['warning', 'Add at least one product image URL.']);
      if (v('pr-rating')) warn.push(['info', 'Only add ratings that come from real customer reviews shown on the page. Made-up ratings break Google\'s rules.']);
    } else if (type === 'faq') {
      const items = [...faqBox.querySelectorAll('.faq-row')].map((r) => [r.querySelector('.fq').value.trim(), r.querySelector('.fa').value.trim()]).filter(([q, a]) => q && a);
      data = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
      if (!items.length) warn.push(['error', 'Add at least one question with an answer.']);
      warn.push(['info', 'The questions and answers must also be visible on the page. Since 2023 Google shows FAQ rich results mainly for well-known government and health sites, but the markup still helps search engines and AI tools understand the page.']);
    } else {
      data = {
        '@context': 'https://schema.org', '@type': 'Organization',
        name: v('or-name'), url: v('or-url'), logo: v('or-logo'), email: v('or-email'), telephone: v('or-phone'),
        sameAs: list('or-same'),
      };
      if (!v('or-name') || !v('or-url')) warn.push(['error', 'Add the organisation name and website.']);
      if (!v('or-logo')) warn.push(['info', 'Add a logo URL (at least 112×112 px) so Google can show your logo.']);
    }
    for (const id of ['lb-url', 'lb-image', 'pr-url', 'or-url', 'or-logo']) {
      const x = v(id);
      if (x && !/^https?:\/\//i.test(x) && !$(id).closest('[hidden]')) warn.push(['warning', 'Links must be full URLs starting with https://']);
    }
    return { json: clean(data) || {}, warn };
  }

  function run() {
    const { json, warn } = build();
    $('sc-out').textContent = '<script type="application/ld+json">\n' + JSON.stringify(json, null, 2) + '\n</script>';
    $('sc-warn').innerHTML = (warn.length ? warn : [['ok', 'Looks complete. Paste it into your page and test it.']]).map(([s, t]) =>
      `<li><span class="badge badge--${s}">${{ error: 'Fix', warning: 'Check', info: 'Note', ok: 'Good' }[s]}</span><span>${t}</span></li>`).join('');
  }

  $('sc-copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('sc-out').textContent); } catch (err) { /* ignore */ }
    b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1400);
  });
  app.addEventListener('input', run);
  app.addEventListener('change', run);
  run();
})();
