/* Meta tag and Google preview tool. Runs entirely in the browser. */
(function () {
  'use strict';

  const app = document.getElementById('meta-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const f = { title: $('m-title'), desc: $('m-desc'), url: $('m-url'), site: $('m-site'), img: $('m-img') };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Google shows roughly 600px of a desktop title (20px Arial) and about 155-160 characters of description
  const TITLE_PX = 600;
  const DESC_CHARS = 158;
  const ctx = document.createElement('canvas').getContext('2d');
  const px = (text, font) => { ctx.font = font; return ctx.measureText(text).width; };

  function cutToPx(text, max, font) {
    if (px(text, font) <= max) return text;
    let lo = 0, hi = text.length;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (px(text.slice(0, mid) + ' ...', font) <= max) lo = mid; else hi = mid - 1; }
    return text.slice(0, lo).replace(/\s+\S*$/, '') + ' ...';
  }
  function cutToChars(text, max) {
    if (text.length <= max) return text;
    return text.slice(0, max).replace(/\s+\S*$/, '') + ' ...';
  }

  function parseUrl(u) {
    try { const x = new URL(u); if (!/^https?:$/.test(x.protocol)) return null; return x; } catch (e) { return null; }
  }

  let imgState = { src: '', ok: false, w: 0, h: 0, loading: false };
  function loadImage(src) {
    if (src === imgState.src) return;
    imgState = { src, ok: false, w: 0, h: 0, loading: !!src };
    if (!src) { update(); return; }
    const im = new Image();
    im.onload = () => { if (imgState.src !== src) return; imgState = { src, ok: true, w: im.naturalWidth, h: im.naturalHeight, loading: false }; update(); };
    im.onerror = () => { if (imgState.src !== src) return; imgState = { src, ok: false, w: 0, h: 0, loading: false }; update(); };
    im.src = src;
  }

  function setCount(el, n, ok, warnTxt) {
    el.textContent = warnTxt ? `${n} · ${warnTxt}` : String(n);
    el.className = 'fcount ' + (ok === true ? 'is-ok' : ok === 'warn' ? 'is-warn' : ok === false ? 'is-bad' : '');
  }

  function update() {
    const title = f.title.value.trim();
    const desc = f.desc.value.trim().replace(/\s+/g, ' ');
    const urlRaw = f.url.value.trim();
    const site = f.site.value.trim();
    const img = f.img.value.trim();
    const u = parseUrl(urlRaw);
    const host = u ? u.hostname.replace(/^www\./, '') : 'example.com';
    const crumbs = u ? [u.protocol + '//' + u.hostname].concat(u.pathname.split('/').filter(Boolean)).join(' › ') : 'https://example.com';
    const titleFont = '20px Arial';
    const tpx = Math.round(px(title, titleFont));

    // counters
    setCount($('c-title'), title.length, !title ? false : (tpx > TITLE_PX || title.length < 30) ? 'warn' : true, `${tpx}px`);
    setCount($('c-desc'), desc.length, !desc ? 'warn' : (desc.length < 70 || desc.length > 160) ? 'warn' : true);

    // Google previews
    const shownTitle = title ? cutToPx(title, TITLE_PX, titleFont) : 'Your page title appears here';
    const shownDesc = desc ? cutToChars(desc, DESC_CHARS) : 'Add a meta description. Without one, Google picks a snippet from the page text.';
    const siteName = site || (host.split('.')[0].replace(/^./, (c) => c.toUpperCase()));
    const letter = esc((siteName[0] || 'S').toUpperCase());
    const serp = (cls) => `<div class="serp ${cls}"><div class="serp__site"><span class="serp__fav" aria-hidden="true"><b style="font:700 13px Arial;color:#5f6368">${letter}</b></span><span><span class="serp__name">${esc(siteName)}</span><br><span class="serp__url">${esc(crumbs)}</span></span></div><div class="serp__title">${esc(shownTitle)}</div><div class="serp__desc">${esc(shownDesc)}</div></div>`;
    $('pv-desktop').innerHTML = serp('serp--desktop');
    fitDesktop();
    $('pv-mobile').innerHTML = serp('serp--mobile');

    // social card
    const imgBox = imgState.ok ? `<div class="social__img" style="background-image:url('${esc(img).replace(/'/g, '%27')}')" role="img" aria-label="Share image"></div>`
      : `<div class="social__img">${img ? (imgState.loading ? 'Loading image…' : 'Image couldn\'t be loaded') : 'No share image (og:image)'}</div>`;
    $('pv-social').innerHTML = `<div class="social">${imgBox}<div class="social__body"><div class="social__domain">${esc(host)}</div><div class="social__title">${esc(title || 'Your page title')}</div><div class="social__desc">${esc(desc || 'Your description')}</div></div></div>`;

    // checks
    const checks = [];
    const add = (sev, txt) => checks.push(`<li><span class="badge badge--${sev}">${{ ok: 'Good', warning: 'Check', error: 'Fix' }[sev]}</span><span>${txt}</span></li>`);
    if (!title) add('error', 'Add a title. It is the blue headline in Google and the most important line for clicks.');
    else if (tpx > TITLE_PX) add('warning', `The title is about ${tpx}px wide, so Google will likely cut it after about ${TITLE_PX}px. Put the key words first.`);
    else if (title.length < 30) add('warning', 'The title is short. You have room to add the main keyword or your brand name.');
    else add('ok', 'Title length is good for Google.');
    if (!desc) add('warning', 'No description. Google will choose a snippet from your page instead.');
    else if (desc.length > 160) add('warning', `The description is ${desc.length} characters. Google usually shows about 155–160, so the end will be cut.`);
    else if (desc.length < 70) add('warning', 'The description is short. Use the space to say what the page offers and why to click.');
    else add('ok', 'Description length is good.');
    if (!urlRaw) add('warning', 'Add the page URL so the canonical and share tags point to the right page.');
    else if (!u) add('error', 'The URL should start with https://');
    else add('ok', 'URL looks valid.');
    if (!img) add('warning', 'No share image. Links shared on Facebook, LinkedIn, WhatsApp or X will show without a picture.');
    else if (imgState.loading) add('ok', 'Checking the image…');
    else if (!imgState.ok) add('error', 'The share image couldn\'t be loaded. Check that the link is public and points to the image file.');
    else if (imgState.w < 1200 || imgState.h < 600) add('warning', `The image is ${imgState.w}×${imgState.h}px. Use at least 1200×630px so it looks sharp in large previews.`);
    else if (Math.abs(imgState.w / imgState.h - 1.91) > 0.15) add('warning', `The image is ${imgState.w}×${imgState.h}px. A 1.91:1 ratio (like 1200×630) avoids cropping.`);
    else add('ok', `Share image is ${imgState.w}×${imgState.h}px, a good size.`);
    $('m-checks').innerHTML = checks.join('');

    // code
    const a = (s) => esc(s);
    const lines = [];
    if (title) lines.push(`<title>${a(title)}</title>`);
    if (desc) lines.push(`<meta name="description" content="${a(desc)}">`);
    if (u) lines.push(`<link rel="canonical" href="${a(u.href)}">`);
    lines.push('');
    lines.push('<!-- Open Graph (Facebook, LinkedIn, WhatsApp) -->');
    lines.push('<meta property="og:type" content="website">');
    if (site) lines.push(`<meta property="og:site_name" content="${a(site)}">`);
    if (title) lines.push(`<meta property="og:title" content="${a(title)}">`);
    if (desc) lines.push(`<meta property="og:description" content="${a(desc)}">`);
    if (u) lines.push(`<meta property="og:url" content="${a(u.href)}">`);
    if (img) lines.push(`<meta property="og:image" content="${a(img)}">`);
    if (imgState.ok) { lines.push(`<meta property="og:image:width" content="${imgState.w}">`); lines.push(`<meta property="og:image:height" content="${imgState.h}">`); }
    lines.push('');
    lines.push('<!-- X (Twitter) -->');
    lines.push(`<meta name="twitter:card" content="${img ? 'summary_large_image' : 'summary'}">`);
    if (title) lines.push(`<meta name="twitter:title" content="${a(title)}">`);
    if (desc) lines.push(`<meta name="twitter:description" content="${a(desc)}">`);
    if (img) lines.push(`<meta name="twitter:image" content="${a(img)}">`);
    $('m-code').textContent = lines.join('\n');
  }

  // Google's desktop results column is about 600px wide: draw it at that size and scale it down to fit
  function fitDesktop() {
    const box = $('pv-desktop');
    const card = box.firstElementChild;
    if (!card) return;
    const k = Math.min(1, box.clientWidth / card.offsetWidth);
    card.style.transform = k < 1 ? `scale(${k})` : '';
    box.style.height = k < 1 ? `${card.offsetHeight * k}px` : '';
  }
  window.addEventListener('resize', fitDesktop);

  let t;
  Object.values(f).forEach((el) => el.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(() => { if (el === f.img) loadImage(f.img.value.trim()); update(); }, 120);
  }));

  $('m-copy').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const text = $('m-code').textContent;
    try { await navigator.clipboard.writeText(text); }
    catch (err) {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e2) { /* ignore */ } ta.remove();
    }
    const old = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = old; }, 1600);
  });

  $('m-clear').addEventListener('click', () => { Object.values(f).forEach((el) => { el.value = ''; }); loadImage(''); update(); f.title.focus(); });

  loadImage(f.img.value.trim());
  update();
})();
