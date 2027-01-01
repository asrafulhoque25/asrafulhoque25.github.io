// Schema markup (JSON-LD) generator: Local Business, Product, Article, Person,
// Organization, Website name, Breadcrumb and FAQ, with checks. In 3D the
// properties lie on a sheet; missing required ones show as red strips.
import { $, $$, reveals, mountScene, copyText, download } from '../core/ui.js';

const root = $('[data-sc]');
let scene = null;
let type = 'local';
const v = (k) => { const el = $(`[data-f="${k}"]`, root); return el ? el.value.trim() : ''; };
const list = (k) => v(k).split('\n').map((s) => s.trim()).filter(Boolean);
const REQUIRED = { local: ['name', 'address'], product: ['name', 'offers', 'image'], article: ['headline', 'datePublished', 'author', 'image'], person: ['name', 'sameAs'], website: ['name', 'url'], crumbs: ['itemListElement'], faq: ['mainEntity'], org: ['name', 'url', 'logo'] };

function rows(box, a, b) {
  return $$(`[data-rows="${box}"] .t3-rowitem`, root).map((r) => [r.querySelector(`[data-${a}]`).value.trim(), r.querySelector(`[data-${b}]`).value.trim()]);
}
function addRow(box, a, b, la, lb, va = '', vb = '', area = false) {
  const el = document.createElement('div');
  el.className = 't3-rowitem';
  el.innerHTML = `<label class="t3-opt">${la}<input class="t3-input" data-${a}></label><label class="t3-opt">${lb}${area ? `<textarea class="t3-area" rows="2" data-${b}></textarea>` : `<input class="t3-input" data-${b}>`}</label><button type="button" class="t3-icon-btn" data-del aria-label="Remove">×</button>`;
  el.querySelector(`[data-${a}]`).value = va;
  el.querySelector(`[data-${b}]`).value = vb;
  $(`[data-rows="${box}"]`, root).appendChild(el);
}
const clean = (o) => {
  if (Array.isArray(o)) { const a = o.map(clean).filter((x) => x !== undefined); return a.length ? a : undefined; }
  if (o && typeof o === 'object') {
    const r = {};
    Object.keys(o).forEach((k) => { const c = clean(o[k]); if (c !== undefined && !(typeof c === 'object' && !Array.isArray(c) && Object.keys(c).filter((x) => x !== '@type').length === 0)) r[k] = c; });
    return Object.keys(r).length ? r : undefined;
  }
  return o === '' || o === null || o === undefined || Number.isNaN(o) ? undefined : o;
};

function build() {
  const warn = [];
  let data;
  if (type === 'local') {
    data = { '@context': 'https://schema.org', '@type': v('lb-type') || 'LocalBusiness', name: v('lb-name'), url: v('lb-url'), telephone: v('lb-phone'), image: v('lb-image'), priceRange: v('lb-price'),
      address: { '@type': 'PostalAddress', streetAddress: v('lb-street'), addressLocality: v('lb-city'), postalCode: v('lb-zip'), addressCountry: v('lb-country') },
      geo: v('lb-lat') && v('lb-lng') ? { '@type': 'GeoCoordinates', latitude: parseFloat(v('lb-lat')), longitude: parseFloat(v('lb-lng')) } : undefined,
      openingHours: list('lb-hours'), sameAs: list('lb-same') };
    if (!v('lb-name')) warn.push(['bad', 'Add the business name.']);
    if (!v('lb-street') || !v('lb-city')) warn.push(['check', 'Add the full address. Google uses it to match your business.']);
    if (!v('lb-phone')) warn.push(['note', 'A phone number helps Google connect this to your Business Profile.']);
  } else if (type === 'product') {
    const price = v('pr-price');
    data = { '@context': 'https://schema.org', '@type': 'Product', name: v('pr-name'), image: list('pr-image'), description: v('pr-desc'), sku: v('pr-sku'),
      brand: v('pr-brand') ? { '@type': 'Brand', name: v('pr-brand') } : undefined,
      offers: price ? { '@type': 'Offer', url: v('pr-url'), price, priceCurrency: v('pr-cur') || 'BDT', availability: `https://schema.org/${v('pr-avail')}`, itemCondition: 'https://schema.org/NewCondition' } : undefined,
      aggregateRating: v('pr-rating') && v('pr-count') ? { '@type': 'AggregateRating', ratingValue: parseFloat(v('pr-rating')), reviewCount: parseInt(v('pr-count'), 10) } : undefined };
    if (!v('pr-name')) warn.push(['bad', 'Add the product name.']);
    if (!price) warn.push(['check', 'Add a price so the product can show price and stock in search results.']);
    else if (!/^\d+(\.\d+)?$/.test(price)) warn.push(['bad', 'Price should be a number only, like 1850 or 29.99, with no symbol.']);
    if (!list('pr-image').length) warn.push(['check', 'Add at least one product image address.']);
    if (v('pr-rating')) warn.push(['note', 'Only add ratings from real customer reviews shown on the page. Made-up ratings break Google’s rules.']);
  } else if (type === 'faq') {
    const items = rows('faq', 'q', 'a').filter(([q, a]) => q && a);
    data = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
    if (!items.length) warn.push(['bad', 'Add at least one question with an answer.']);
    warn.push(['note', 'Google stopped showing FAQ rich results for every site on 7 May 2026. FAQPage is still valid schema that search engines and AI tools read; check it with the Schema.org validator. The questions must be visible on the page.']);
  } else if (type === 'article') {
    const date = /^\d{4}-\d{2}-\d{2}$/;
    data = { '@context': 'https://schema.org', '@type': v('ar-type') || 'BlogPosting', headline: v('ar-head'), image: list('ar-image'), datePublished: v('ar-pub'), dateModified: v('ar-mod'),
      mainEntityOfPage: v('ar-url') ? { '@type': 'WebPage', '@id': v('ar-url') } : undefined,
      author: v('ar-author') ? { '@type': 'Person', name: v('ar-author'), url: v('ar-aurl') } : undefined,
      publisher: v('ar-publisher') ? { '@type': 'Organization', name: v('ar-publisher'), logo: v('ar-logo') ? { '@type': 'ImageObject', url: v('ar-logo') } : undefined } : undefined };
    if (!v('ar-head')) warn.push(['bad', 'Add the headline, written the same as the title on the page.']);
    if (!list('ar-image').length) warn.push(['check', 'Add at least one large image of the article.']);
    if (!v('ar-pub')) warn.push(['check', 'Add the date it was first published.']);
    else if (!date.test(v('ar-pub'))) warn.push(['bad', 'Write the published date as YYYY-MM-DD, like 2027-01-01.']);
    if (v('ar-mod') && !date.test(v('ar-mod'))) warn.push(['bad', 'Write the updated date as YYYY-MM-DD.']);
    if (!v('ar-author')) warn.push(['check', 'Add the author’s name. A named author with a profile page builds trust.']);
  } else if (type === 'person') {
    const person = { '@type': 'Person', name: v('pe-name'), jobTitle: v('pe-job'), url: v('pe-url'), image: v('pe-image'), description: v('pe-desc'),
      worksFor: v('pe-work') ? { '@type': 'Organization', name: v('pe-work') } : undefined,
      address: v('pe-city') || v('pe-country') ? { '@type': 'PostalAddress', addressLocality: v('pe-city'), addressCountry: v('pe-country') } : undefined,
      knowsAbout: v('pe-skills').split(',').map((x) => x.trim()).filter(Boolean), sameAs: list('pe-same') };
    data = $('[data-f="pe-profile"]', root).checked ? { '@context': 'https://schema.org', '@type': 'ProfilePage', url: v('pe-url'), mainEntity: person } : { '@context': 'https://schema.org', ...person };
    if (!v('pe-name')) warn.push(['bad', 'Add your full name, the way you want people to search for it.']);
    if (!list('pe-same').length) warn.push(['check', 'Add your profiles (LinkedIn, GitHub…). This is how Google connects them to you.']);
  } else if (type === 'website') {
    data = { '@context': 'https://schema.org', '@type': 'WebSite', name: v('ws-name'), alternateName: list('ws-alt'), url: v('ws-url') };
    if (!v('ws-name')) warn.push(['bad', 'Add the site name.']);
    if (v('ws-url') && !/^https?:\/\/[^/]+\/?$/i.test(v('ws-url'))) warn.push(['check', 'Use your home page address, like https://www.example.com/']);
    warn.push(['note', 'Put this on your home page only. Google uses it for the site name above your results.']);
  } else if (type === 'crumbs') {
    const r = rows('crumbs', 'n', 'u').filter(([n]) => n);
    data = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: r.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) };
    if (r.length < 2) warn.push(['check', 'Add at least two levels, like Home and the current page.']);
    r.forEach(([n, u], i) => { if (!u && i < r.length - 1) warn.push(['bad', `Add an address for “${n}”. Only the last level may leave it out.`]); });
  } else {
    data = { '@context': 'https://schema.org', '@type': 'Organization', name: v('or-name'), url: v('or-url'), logo: v('or-logo'), email: v('or-email'), telephone: v('or-phone'), sameAs: list('or-same') };
    if (!v('or-name') || !v('or-url')) warn.push(['bad', 'Add the organisation name and website.']);
    if (!v('or-logo')) warn.push(['note', 'Add a logo address (at least 112 × 112 px) so Google can show your logo.']);
  }
  return { json: clean(data) || {}, warn };
}
function run() {
  const { json, warn: all } = build();
  const warn = all.filter(([, t], i) => all.findIndex(([, x]) => x === t) === i);
  const code = `<script type="application/ld+json">\n${JSON.stringify(json, null, 2)}\n</script>`;
  $('[data-out]', root).value = code;
  $('[data-notes]', root).innerHTML = (warn.length ? warn : [['good', 'Looks complete. Paste it into your page and test it.']]).map(([s, t]) => `<li class="is-${s}"><b>${{ bad: 'Fix', check: 'Check', note: 'Note', good: 'Good' }[s]}</b><span>${t}</span></li>`).join('');
  const have = Object.keys(json).filter((k) => !k.startsWith('@'));
  const inner = json.mainEntity && !Array.isArray(json.mainEntity) ? Object.keys(json.mainEntity) : [];
  const missing = REQUIRED[type].filter((k) => !have.includes(k) && !inner.includes(k));
  const done = REQUIRED[type].length - missing.length;
  $('[data-prog]', root).innerHTML = `<b>${done}/${REQUIRED[type].length}</b> key properties filled`;
  if (scene) {
    const shown = [{ key: '@type', text: `@type: ${json['@type'] || '?'}`, state: 'head' }, ...have.map((k) => ({ key: k, text: `${k}: ${typeof json[k] === 'object' ? (Array.isArray(json[k]) ? `[${json[k].length}]` : '{…}') : json[k]}`, state: REQUIRED[type].includes(k) ? 'add' : 'keep' })), ...missing.map((k) => ({ key: k, text: `${k}: missing`, state: 'del' }))];
    scene.set(shown.slice(0, 12), `<b>${json['@type'] || 'Schema'}</b><span>${done} of ${REQUIRED[type].length} key properties</span>`);
  }
}
$$('[data-type]', root).forEach((b) => b.addEventListener('click', () => {
  type = b.dataset.type;
  $$('[data-type]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $$('[data-for]', root).forEach((g) => { g.hidden = g.dataset.for !== type; });
  run();
}));
root.addEventListener('input', run);
root.addEventListener('change', run);
root.addEventListener('click', (e) => { if (e.target.closest('[data-del]')) { e.target.closest('.t3-rowitem').remove(); run(); } });
$('[data-add="faq"]', root).addEventListener('click', () => { addRow('faq', 'q', 'a', 'Question', 'Answer', '', '', true); run(); });
$('[data-add="crumbs"]', root).addEventListener('click', () => { addRow('crumbs', 'n', 'u', 'Name', 'Address'); run(); });
addRow('faq', 'q', 'a', 'Question', 'Answer', 'How long does delivery take?', 'Orders inside Dhaka arrive in 1–2 days and outside Dhaka in 3–5 days.', true);
addRow('faq', 'q', 'a', 'Question', 'Answer', 'Can I return a product?', 'Yes. You can return unused items within 7 days for a full refund.', true);
[['Home', 'https://www.example.com/'], ['Blog', 'https://www.example.com/blog/'], ['How to Speed Up a Slow Shopify Store', 'https://www.example.com/blog/speed-up-shopify/']].forEach(([n, u]) => addRow('crumbs', 'n', 'u', 'Name', 'Address', n, u));
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-out]', root).value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([$('[data-out]', root).value], { type: 'text/html' }), `schema-${type}.html`));
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; run(); });
reveals();
