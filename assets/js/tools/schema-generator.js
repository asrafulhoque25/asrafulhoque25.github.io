/* Schema markup (JSON-LD) generator: Local Business, Product, Article, Person, Organization,
   Website name, Breadcrumb and FAQ. Runs in the browser. */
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

  // Breadcrumb rows
  const crumbBox = $('sc-crumbs');
  function addCrumb(n = '', u = '') {
    const row = document.createElement('div');
    row.className = 'faq-row';
    row.innerHTML = '<div class="row2"><div class="field"><label>Name</label><input type="text" class="cn"></div><div class="field"><label>URL</label><input type="url" class="cu"></div></div><button type="button" class="tbtn" data-del>Remove</button>';
    row.querySelector('.cn').value = n; row.querySelector('.cu').value = u;
    crumbBox.appendChild(row);
  }
  $('sc-crumb-add').addEventListener('click', () => { addCrumb(); run(); });
  crumbBox.addEventListener('click', (e) => { if (e.target.closest('[data-del]')) { e.target.closest('.faq-row').remove(); run(); } });
  addCrumb('Home', 'https://www.example.com/');
  addCrumb('Blog', 'https://www.example.com/blog/');
  addCrumb('How to Speed Up a Slow Shopify Store', 'https://www.example.com/blog/speed-up-shopify/');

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
      warn.push(['info', 'Google stopped showing FAQ rich results for every site on 7 May 2026, and its Rich Results Test no longer checks FAQ markup. FAQPage is still valid schema that search engines and AI tools can read, so check it with the Schema.org validator. The questions must also be visible on the page.']);
    } else if (type === 'article') {
      const date = /^\d{4}-\d{2}-\d{2}$/;
      data = {
        '@context': 'https://schema.org', '@type': v('ar-type') || 'BlogPosting',
        headline: v('ar-head'), image: list('ar-image'), datePublished: v('ar-pub'), dateModified: v('ar-mod'),
        mainEntityOfPage: v('ar-url') ? { '@type': 'WebPage', '@id': v('ar-url') } : undefined,
        author: v('ar-author') ? { '@type': 'Person', name: v('ar-author'), url: v('ar-aurl') } : undefined,
        publisher: v('ar-publisher') ? { '@type': 'Organization', name: v('ar-publisher'), logo: v('ar-logo') ? { '@type': 'ImageObject', url: v('ar-logo') } : undefined } : undefined,
      };
      if (!v('ar-head')) warn.push(['error', 'Add the headline, written the same as the title on the page.']);
      if (!list('ar-image').length) warn.push(['warning', 'Add at least one large image of the article.']);
      if (!v('ar-pub')) warn.push(['warning', 'Add the date the article was first published.']);
      else if (!date.test(v('ar-pub'))) warn.push(['error', 'Write the published date as YYYY-MM-DD, like 2026-12-30.']);
      if (v('ar-mod') && !date.test(v('ar-mod'))) warn.push(['error', 'Write the updated date as YYYY-MM-DD.']);
      if (!v('ar-author')) warn.push(['warning', 'Add the author\'s name. A named author with a profile page builds trust.']);
      else if (!v('ar-aurl')) warn.push(['info', 'Add a link to the author\'s profile or About page so Google can tell who wrote it.']);
    } else if (type === 'person') {
      const person = {
        '@type': 'Person', name: v('pe-name'), jobTitle: v('pe-job'), url: v('pe-url'), image: v('pe-image'), description: v('pe-desc'),
        worksFor: v('pe-work') ? { '@type': 'Organization', name: v('pe-work') } : undefined,
        address: v('pe-city') || v('pe-country') ? { '@type': 'PostalAddress', addressLocality: v('pe-city'), addressCountry: v('pe-country') } : undefined,
        knowsAbout: v('pe-skills').split(',').map((x) => x.trim()).filter(Boolean),
        sameAs: list('pe-same'),
      };
      data = $('pe-profile').checked
        ? { '@context': 'https://schema.org', '@type': 'ProfilePage', url: v('pe-url'), mainEntity: person }
        : Object.assign({ '@context': 'https://schema.org' }, person);
      if (!v('pe-name')) warn.push(['error', 'Add your full name, the way you want people to search for it.']);
      if (!list('pe-same').length) warn.push(['warning', 'Add your profiles (LinkedIn, GitHub and so on). This is how Google connects them to you.']);
      if (!v('pe-image')) warn.push(['info', 'Add a photo URL. Use the same photo you use on your profiles.']);
      if ($('pe-profile').checked) warn.push(['info', 'Use the ProfilePage version only on a page about you, like your About page.']);
    } else if (type === 'website') {
      data = { '@context': 'https://schema.org', '@type': 'WebSite', name: v('ws-name'), alternateName: list('ws-alt'), url: v('ws-url') };
      if (!v('ws-name')) warn.push(['error', 'Add the site name.']);
      if (v('ws-url') && !/^https?:\/\/[^/]+\/?$/i.test(v('ws-url'))) warn.push(['warning', 'Use your home page URL, like https://www.example.com/ with nothing after the slash.']);
      warn.push(['info', 'Put this on your home page only. Google uses it to pick the site name it shows above your results, and the name should match the one on your site.']);
    } else if (type === 'crumbs') {
      const rows = [...crumbBox.querySelectorAll('.faq-row')].map((r) => [r.querySelector('.cn').value.trim(), r.querySelector('.cu').value.trim()]).filter(([n]) => n);
      data = {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: rows.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })),
      };
      if (rows.length < 2) warn.push(['warning', 'Add at least two levels, like Home and the current page.']);
      rows.forEach(([n, u], i) => {
        if (!u && i < rows.length - 1) warn.push(['error', `Add a URL for "${n}". Only the last level may leave it out.`]);
        else if (u && !/^https?:\/\//i.test(u)) warn.push(['warning', `The URL for "${n}" must start with https://`]);
      });
      warn.push(['info', 'The same breadcrumb trail should also be visible on the page.']);
    } else {
      data = {
        '@context': 'https://schema.org', '@type': 'Organization',
        name: v('or-name'), url: v('or-url'), logo: v('or-logo'), email: v('or-email'), telephone: v('or-phone'),
        sameAs: list('or-same'),
      };
      if (!v('or-name') || !v('or-url')) warn.push(['error', 'Add the organisation name and website.']);
      if (!v('or-logo')) warn.push(['info', 'Add a logo URL (at least 112×112 px) so Google can show your logo.']);
    }
    for (const id of ['lb-url', 'lb-image', 'pr-url', 'or-url', 'or-logo', 'ar-url', 'ar-aurl', 'ar-logo', 'pe-url', 'pe-image', 'ws-url']) {
      const x = v(id);
      if (x && !/^https?:\/\//i.test(x) && !$(id).closest('[hidden]')) warn.push(['warning', 'Links must be full URLs starting with https://']);
    }
    return { json: clean(data) || {}, warn };
  }

  function run() {
    const { json, warn: all } = build();
    // Show each message once
    const warn = all.filter(([, t], i) => all.findIndex(([, x]) => x === t) === i);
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
