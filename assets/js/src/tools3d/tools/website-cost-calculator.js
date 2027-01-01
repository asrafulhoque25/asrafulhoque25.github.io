// Website cost calculator with my real packages (Shopify, WordPress, Webflow,
// AI-built site fixes). It picks the smallest package that fits the size, moves up
// when a feature needs a bigger one, and turns anything larger into a call.
// The split-flap board shows the package, price, delivery and revisions.
import { $, $$, reveals, mountScene, copyText } from '../core/ui.js';

const root = $('[data-cost-root]');
let scene = null;
const FIVERR = 'https://www.fiverr.com/asrafulpro/';
// Package data comes from my Fiverr gigs (December 2026). "need" maps a feature to the
// lowest package (0, 1 or 2) that includes it. "max" is the size limit of each package.
const PLAT = {
  shopify: {
    label: 'Shopify store', noun: 'Shopify store', unit: ['product', 'products'], q: 'How many products?', min: 1, max: 80, def: 20,
    fiverr: FIVERR + 'design-and-build-a-high-converting-shopify-store-or-redesign-your-store',
    need: { custom: 1, trust: 1, speed: 1, popup: 2, seo: 2 },
    tiers: [
      { name: 'Starter Store', price: 80, days: 4, revs: '2', max: 10, incl: ['Modern Shopify theme set up for your brand', 'Up to 10 products added', 'Payments and shipping set up', 'Works well on phones'] },
      { name: 'Business Store', price: 160, days: 7, revs: '3', max: 30, incl: ['Custom home, collection and product pages', 'Up to 30 products added', 'Trust sections: reviews, FAQs and guarantees', 'Speed setup'] },
      { name: 'Brand Store', price: 280, days: 10, revs: 'Unlimited', max: 50, incl: ['Full brand store design', 'Up to 50 products added', 'Pages designed to turn visitors into buyers', 'Email signup popup', 'SEO and speed setup'] },
    ],
  },
  wordpress: {
    label: 'WordPress site', noun: 'WordPress site', unit: ['page', 'pages'], q: 'How many pages?', min: 1, max: 20, def: 5,
    fiverr: FIVERR + 'design-and-develop-a-modern-wordpress-website-or-redesign-your-website',
    need: { custom: 1, whatsapp: 1, speed: 1, blog: 2, booking: 2, shop: 2, backup: 2 },
    tiers: [
      { name: 'Starter Website', price: 80, days: 3, revs: '2', max: 3, incl: ['Up to 3 pages built with Elementor', 'Works well on phones', 'Contact form', 'Basic SEO'] },
      { name: 'Business Website', price: 150, days: 6, revs: '3', max: 6, incl: ['Up to 6 pages with a custom design', 'WhatsApp chat button', 'Speed optimization', 'SEO plugin set up'] },
      { name: 'Full Website or Shop', price: 260, days: 10, revs: 'Unlimited', max: 10, incl: ['Up to 10 pages, or a WooCommerce shop with up to 20 products', 'Blog and booking', 'Speed optimization', 'Security and backups'] },
    ],
  },
  webflow: {
    label: 'Webflow site', noun: 'Webflow site', unit: ['page', 'pages'], q: 'How many pages?', min: 1, max: 20, def: 5,
    fiverr: FIVERR + 'create-figma-xd-scratch-uiux-psd-to-webflow-design',
    need: { figma: 0, anim: 1, cms: 2 },
    tiers: [
      { name: '1-page landing site', price: 80, days: 2, revs: '', max: 1, incl: ['One landing page, from your Figma design or a fresh design', 'Responsive on phone, tablet and desktop', 'SEO basics: titles, meta, alt text', 'Help connecting your domain'] },
      { name: 'Business website', price: 150, days: 4, revs: '', max: 10, incl: ['A multi-page business website', 'Smooth interactions and scroll animations', 'Responsive on every screen', 'Clean class names, so editing is easy later'] },
      { name: 'Full website with CMS', price: 220, days: 6, revs: '', max: 10, incl: ['Everything in the business website', 'CMS for a blog, projects or team pages', 'You edit text, images and CMS items yourself', 'Short video guide to the Webflow Editor'] },
    ],
  },
  aifix: {
    label: 'Fix an AI-built site', noun: 'AI-built site fix', unit: ['problem', 'problems'], q: 'How many problems need fixing?', min: 1, max: 20, def: 4,
    fiverr: FIVERR + 'convert-figma-xd-scratch-psd-to-responsive-bootstrap-website',
    need: { mobile: 0, deploy: 1, backend: 2, pay: 2, seo: 2 },
    tiers: [
      { name: 'Quick Fix', price: 80, days: 2, revs: '', max: 5, incl: ['Fix up to 5 bugs or errors', 'Make it work on phones', 'A short summary of every change'] },
      { name: 'Fix and Launch', price: 140, days: 5, revs: '', max: 12, incl: ['Fix up to 12 issues', 'Responsive on every screen', 'Live on Vercel or Netlify with your domain'] },
      { name: 'Production Ready', price: 250, days: 7, revs: '', max: 12, incl: ['Everything in Fix and Launch', 'Supabase login and database', 'Forms or Stripe payments', 'Speed and SEO basics'] },
    ],
  },
};
const FEAT = {
  custom: 'Custom design', trust: 'Trust sections', speed: 'Speed setup', popup: 'Email signup popup', seo: 'SEO setup',
  whatsapp: 'WhatsApp chat button', blog: 'Blog', booking: 'Booking', shop: 'WooCommerce shop', backup: 'Security and backups',
  figma: 'Figma design ready', cms: 'CMS', anim: 'Scroll animations',
  mobile: 'Mobile fixes', deploy: 'Go live on my domain', backend: 'Login and database', pay: 'Forms or payments',
};
const EXTRA = { lang: 'More than one language', copy: 'Text written for the pages', logo: 'Logo or brand colours' };
const CUSTOM = { auth: 'User accounts and login', pay: 'Payments or subscriptions', admin: 'Admin dashboard', ai: 'AI features', api: 'Connections to other tools' };


let plat = 'shopify';
let job = 'new';
const sizes = {};
const size = $('[data-size]', root);
const money = (n) => `$${n}`;
const plural = (n, u) => `${n} ${n === 1 ? u[0] : u[1]}`;
const checked = (sel) => $$(sel, root).filter((i) => i.checked && !i.closest('[hidden]'));

function setPlat(p) {
  if (PLAT[plat]) sizes[plat] = +size.value;
  plat = p;
  $$('[data-plat]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.plat === p)));
  $$('[data-cost]', root).forEach((g) => { g.hidden = !g.dataset.cost.split(' ').includes(p); });
  const d = PLAT[p];
  if (d) { size.min = d.min; size.max = d.max; size.value = sizes[p] || d.def; $('[data-size-label]', root).textContent = d.q; }
  run();
}
// Work out the package and the reasons for it
function estimate() {
  const d = PLAT[plat];
  const extras = checked('[data-x]').map((i) => EXTRA[i.dataset.x]);
  if (!d) return { custom: true, reason: 'app', picks: checked('[data-c]').map((i) => CUSTOM[i.dataset.c]), extras: [] };
  const n = +size.value;
  const feats = checked('[data-f]').map((i) => i.dataset.f);
  const largest = d.tiers[d.tiers.length - 1];
  const why = [];
  let tier = d.tiers.findIndex((t) => n <= t.max);
  if (tier === -1) return { custom: true, reason: 'size', n, d, feats, extras, largest };
  const sizeTier = tier;
  const sizeWhy = `${plural(n, d.unit)} need the ${d.tiers[tier].name} package (up to ${d.tiers[tier].max}).`;
  feats.forEach((f) => { const t = d.need[f] || 0; if (t > tier) tier = t; });
  if (tier > 0 && tier === sizeTier) why.push(sizeWhy);
  feats.filter((f) => (d.need[f] || 0) === tier && tier > sizeTier).forEach((f) => why.push(`${FEAT[f]} is part of the ${d.tiers[tier].name} package.`));
  if (plat === 'wordpress' && feats.includes('shop') && n > 10) why.push('A WooCommerce shop is priced as one site; I confirm the page count on a call.');
  if (plat === 'webflow' && feats.includes('figma')) why.push('You already have a Figma design, so I can start building on day one.');
  if (!why.length) why.push(`Everything you picked fits the ${d.tiers[tier].name}, my smallest package for this.`);
  return { custom: false, d, tier, t: d.tiers[tier], n, feats, extras, why };
}
const li = (s, label, text) => `<li class="is-${s}"><b>${label}</b><span>${text}</span></li>`;

function run() {
  const d = PLAT[plat];
  if (d) $('[data-size-out]', root).textContent = +size.value >= d.max ? `${d.max}+ ${d.unit[1]}` : plural(+size.value, d.unit);
  const r = estimate();
  const fiverr = $('[data-fiverr]', root);
  const put = (k, t) => { $(`[data-r="${k}"]`, root).textContent = t; };
  let board;
  // The three packages side by side, with the chosen one lit
  $('[data-tiers]', root).innerHTML = d ? d.tiers.map((t, i) => `<li class="${!r.custom && r.tier === i ? 'is-on' : ''}"><b>${t.name}</b><span>${money(t.price)}</span><small>${t.days} days · up to ${t.max} ${d.unit[1]}</small></li>`).join('') : '';
  if (r.custom) {
    put('pkg', r.reason === 'app' ? 'Custom web app' : `Bigger than the ${r.largest.name}`);
    put('price', r.reason === 'app' ? 'By scope' : `From ${money(r.largest.price)}`);
    put('days', 'After a call');
    $('[data-r="revs"]', root).parentElement.hidden = true;
    if (r.reason === 'app') {
      $('[data-msg]', root).innerHTML = '<b>Let’s plan it on a call</b><span>Custom apps depend on the features you need, so I give you a written plan and a fixed price before any work starts.</span>';
      $('[data-incl]', root).innerHTML = [li('good', 'Yes', 'A written plan and a fixed price before work starts'), li('good', 'Yes', 'Progress updates and a staging link you can click through'), li('good', 'Yes', 'Built with React and Next.js, or what fits your project best')].join('') + r.picks.map((p) => li('note', 'You need', p)).join('');
      fiverr.hidden = true;
    } else {
      $('[data-msg]', root).innerHTML = `<b>That’s bigger than my largest package</b><span>The ${r.largest.name} covers up to ${r.largest.max} ${r.d.unit[1]}. Book a call and I’ll send a fixed quote for ${plural(+size.value, r.d.unit)}.</span>`;
      $('[data-incl]', root).innerHTML = r.largest.incl.map((x) => li('good', 'Yes', x)).join('') + li('note', 'Plus', `Room for ${plural(+size.value, r.d.unit)}, quoted after a call`);
      fiverr.hidden = false; fiverr.href = r.d.fiverr;
    }
    $('[data-why-wrap]', root).hidden = true;
    board = [{ label: 'PACKAGE', text: r.reason === 'app' ? 'CUSTOM APP' : 'BIGGER', color: '#8ea2ff' }, { label: 'PRICE', text: r.reason === 'app' ? 'BY SCOPE' : `FROM ${money(r.largest.price)}`, color: '#3ddc97' }, { label: 'DELIVERY', text: 'AFTER A CALL', color: '#ffb01f' }];
  } else {
    put('pkg', r.t.name);
    put('price', money(r.t.price) + (r.extras.length ? '+' : ''));
    put('days', `${r.t.days} days`);
    $('[data-r="revs"]', root).parentElement.hidden = !r.t.revs;
    put('revs', r.t.revs);
    const detail = (plat !== 'aifix' ? (job === 'redesign' ? 'redesign, ' : 'new build, ') : '') + plural(r.n, r.d.unit);
    let msg = `<b>${money(r.t.price)} for the ${r.t.name} package</b><span>Your ${r.d.noun} (${detail}) fits this package, delivered in about ${r.t.days} days.`;
    if (r.extras.length) msg += ` Extras I quote on a call: ${r.extras.join(', ').toLowerCase()}.`;
    if (job === 'redesign' && plat !== 'aifix') msg += ' Redesigns use the same packages, and I keep your content and SEO in place.';
    $('[data-msg]', root).innerHTML = `${msg}</span>`;
    $('[data-incl]', root).innerHTML = r.t.incl.map((x) => li('good', 'Yes', x)).join('') + r.extras.map((x) => li('note', 'Quote', x)).join('');
    $('[data-why-wrap]', root).hidden = false;
    $('[data-why]', root).innerHTML = r.why.map((x) => li('note', 'Why', x)).join('');
    fiverr.hidden = false; fiverr.href = r.d.fiverr;
    board = [{ label: 'PACKAGE', text: r.t.name.toUpperCase(), color: '#8ea2ff' }, { label: 'PRICE', text: money(r.t.price) + (r.extras.length ? '+' : ''), color: '#3ddc97' }, { label: 'DELIVERY', text: `${r.t.days} DAYS`, color: '#ffb01f' }];
    if (r.t.revs) board.push({ label: 'REVISIONS', text: r.t.revs.toUpperCase(), color: '#f4f2ee' });
  }
  if (scene) scene.set(board, `<b>${$('[data-r="pkg"]', root).textContent}</b><span>${$('[data-r="price"]', root).textContent} · ${$('[data-r="days"]', root).textContent}</span>`);
}
function summary() {
  const r = estimate();
  const lines = ['Website estimate from https://asrafulhoque25.github.io/tools/website-cost-calculator/'];
  if (r.custom && r.reason === 'app') {
    lines.push('Project: Custom web app');
    if (r.picks.length) lines.push(`Needs: ${r.picks.join(', ')}`);
    lines.push('Price: by scope, after a 30-minute call');
  } else if (r.custom) {
    lines.push(`Project: ${r.d.label}, ${plural(+size.value, r.d.unit)}`);
    lines.push(`Price: from ${money(r.largest.price)} (bigger than the ${r.largest.name}), quoted after a call`);
  } else {
    lines.push(`Project: ${r.d.label}${plat !== 'aifix' ? ` (${job === 'redesign' ? 'redesign' : 'new build'})` : ''}, ${plural(r.n, r.d.unit)}`);
    if (r.feats.length) lines.push(`Features: ${r.feats.map((f) => FEAT[f]).join(', ')}`);
    lines.push(`Package: ${r.t.name}, ${money(r.t.price)}, about ${r.t.days} days${r.t.revs ? `, ${r.t.revs.toLowerCase()} revisions` : ''}`);
    if (r.extras.length) lines.push(`Extras to quote: ${r.extras.join(', ')}`);
  }
  lines.push('Book a call: https://cal.com/asrafulhoque/intro');
  return lines.join('\n');
}
$$('[data-plat]', root).forEach((b) => b.addEventListener('click', () => setPlat(b.dataset.plat)));
$$('[data-job]', root).forEach((b) => b.addEventListener('click', () => { job = b.dataset.job; $$('[data-job]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); run(); }));
$('[data-copy]', root).addEventListener('click', (e) => copyText(summary(), e.currentTarget));
root.addEventListener('input', run);
root.addEventListener('change', run);
setPlat('shopify');
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; run(); });
reveals();
