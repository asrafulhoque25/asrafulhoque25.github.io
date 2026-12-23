/* Shopify product CSV checker. Everything runs in the browser; the file is never uploaded. */
(function () {
  'use strict';

  const app = document.getElementById('csv-app');
  if (!app) return;

  const $ = (sel) => app.querySelector(sel);
  const drop = $('#csv-drop');
  const input = $('#csv-file');
  const out = $('#csv-out');
  const start = $('#csv-start') || drop;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- column knowledge ---------- */
  // Each internal key lists the header names Shopify uses: current template first, then the older export format.
  const COLS = {
    handle: { now: ['url handle'], old: ['handle'], label: 'URL handle' },
    title: { now: ['title'], old: [], label: 'Title' },
    description: { now: ['description'], old: ['body (html)'], label: 'Description' },
    vendor: { now: ['vendor'], old: [], label: 'Vendor' },
    category: { now: ['product category'], old: [], label: 'Product category' },
    type: { now: ['type'], old: [], label: 'Type' },
    tags: { now: ['tags'], old: [], label: 'Tags' },
    published: { now: ['published on online store'], old: ['published'], label: 'Published on online store' },
    status: { now: ['status'], old: [], label: 'Status' },
    sku: { now: ['sku'], old: ['variant sku'], label: 'SKU' },
    barcode: { now: ['barcode', 'variant barcodes'], old: ['variant barcode'], label: 'Barcode' },
    opt1n: { now: ['option1 name'], old: [], label: 'Option1 name' },
    opt1v: { now: ['option1 value'], old: [], label: 'Option1 value' },
    opt2n: { now: ['option2 name'], old: [], label: 'Option2 name' },
    opt2v: { now: ['option2 value'], old: [], label: 'Option2 value' },
    opt3n: { now: ['option3 name'], old: [], label: 'Option3 name' },
    opt3v: { now: ['option3 value'], old: [], label: 'Option3 value' },
    price: { now: ['price'], old: ['variant price'], label: 'Price' },
    compare: { now: ['compare-at price'], old: ['variant compare at price'], label: 'Compare-at price' },
    cost: { now: ['cost per item'], old: [], label: 'Cost per item' },
    qty: { now: ['inventory quantity'], old: ['variant inventory qty'], label: 'Inventory quantity' },
    img: { now: ['product image url'], old: ['image src'], label: 'Product image URL' },
    imgpos: { now: ['image position'], old: [], label: 'Image position' },
    imgalt: { now: ['image alt text'], old: [], label: 'Image alt text' },
    varimg: { now: ['variant image url'], old: ['variant image'], label: 'Variant image URL' },
    seotitle: { now: ['seo title'], old: [], label: 'SEO title' },
    seodesc: { now: ['seo description'], old: [], label: 'SEO description' },
    collection: { now: ['collection'], old: [], label: 'Collection' },
  };
  // Other columns Shopify exports that this checker doesn't need to inspect
  const OTHER_KNOWN = [
    'option1 linked to', 'option2 linked to', 'option3 linked to', 'charge tax', 'tax code', 'unit price total measure',
    'unit price total measure unit', 'unit price base measure', 'unit price base measure unit', 'inventory tracker',
    'continue selling when out of stock', 'weight value (grams)', 'weight unit for display', 'requires shipping',
    'fulfillment service', 'gift card', 'variant grams', 'variant inventory tracker', 'variant inventory policy',
    'variant fulfillment service', 'variant requires shipping', 'variant taxable', 'variant weight unit', 'variant tax code',
    'standardized product type', 'custom product type', 'option1 linked to', 'variant inventory adjust',
  ];
  const isMetaLike = (h) => /\((product|variant)\.metafields\./i.test(h) || /^google shopping \//i.test(h) || /\s\/\s/.test(h) || /^metafield:/i.test(h);

  const NEW_ONLY = new Set(['url handle', 'description', 'published on online store', 'sku', 'price', 'compare-at price', 'inventory quantity', 'product image url', 'variant image url']);
  const OLD_ONLY = new Set(['handle', 'body (html)', 'published', 'variant sku', 'variant price', 'variant compare at price', 'variant inventory qty', 'image src', 'variant image']);

  /* ---------- CSV parsing (RFC 4180, quoted fields, CRLF, BOM) ---------- */
  function parseCSV(text) {
    const rows = [];
    let row = [], field = '', i = 0, inQ = false, line = 1, rowLine = 1;
    const n = text.length;
    while (i < n) {
      const c = text[i];
      if (inQ) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
          inQ = false; i++; continue;
        }
        if (c === '\n') line++;
        field += c; i++; continue;
      }
      if (c === '"') { inQ = true; i++; continue; }
      if (c === ',') { row.push(field); field = ''; i++; continue; }
      if (c === '\r') { i++; continue; }
      if (c === '\n') {
        row.push(field); rows.push({ cells: row, line: rowLine });
        row = []; field = ''; i++; line++; rowLine = line; continue;
      }
      field += c; i++;
    }
    if (field !== '' || row.length) { row.push(field); rows.push({ cells: row, line: rowLine }); }
    return { rows, unclosedQuote: inQ };
  }

  /* ---------- the checks ---------- */
  function check(text, fileName) {
    const issues = [];
    const add = (sev, line, col, msg) => issues.push({ sev, line, col, msg });

    const { rows, unclosedQuote } = parseCSV(text.replace(/^\uFEFF/, ''));
    if (unclosedQuote) add('error', '-', '-', 'A quote (") is opened but never closed, so everything after it is read as one cell. Look for a stray quote mark in a description.');
    if (!rows.length || rows[0].cells.every((c) => c.trim() === '')) {
      add('error', 1, '-', 'The file is empty.');
      return { issues, stats: { rows: 0, products: 0, variants: 0, images: 0 } };
    }

    const header = rows[0].cells.map((h) => h.trim());
    if (header.length === 1 && header[0].includes(';')) {
      add('error', 1, '-', 'The columns are separated by semicolons (;). Shopify needs a comma-separated file. In Excel use "CSV UTF-8 (Comma delimited)", or download the sheet as CSV from Google Sheets.');
      return { issues, stats: { rows: rows.length - 1, products: 0, variants: 0, images: 0 } };
    }

    // map headers to keys
    const idx = {};
    const seen = {};
    const unknown = [];
    let nNew = 0, nOld = 0;
    header.forEach((h, i) => {
      const low = h.toLowerCase().replace(/\s+/g, ' ');
      if (!low) return;
      if (seen[low] !== undefined) add('error', 1, h, `The column "${h}" appears twice. Shopify will only read one of them; delete the duplicate.`);
      seen[low] = i;
      if (NEW_ONLY.has(low)) nNew++;
      if (OLD_ONLY.has(low)) nOld++;
      let matched = false;
      for (const key in COLS) {
        if (COLS[key].now.includes(low) || COLS[key].old.includes(low)) {
          if (idx[key] !== undefined) add('error', 1, h, `"${h}" and "${header[idx[key]]}" are the same field in different header formats. Keep one of them.`);
          else idx[key] = i;
          matched = true;
        }
      }
      if (!matched && !OTHER_KNOWN.includes(low) && !isMetaLike(h)) unknown.push(h);
    });

    if (nNew && nOld) add('warning', 1, '-', 'The file mixes Shopify\'s older column names (like "Handle", "Variant Price", "Image Src") with the newer ones (like "URL handle", "Price", "Product image URL"). Use one format, ideally from a fresh export of your store, so no data is skipped.');
    else if (nOld && !nNew) add('info', 1, '-', 'This file uses Shopify\'s older column names (for example "Handle" and "Variant Price"). If the import skips data, re-create the file from a fresh export or Shopify\'s current sample template.');
    if (unknown.length) add('info', 1, unknown.slice(0, 6).join(', ') + (unknown.length > 6 ? ' …' : ''), `${unknown.length} column${unknown.length > 1 ? 's are' : ' is'} not a standard Shopify product column. Shopify may ignore ${unknown.length > 1 ? 'them' : 'it'}. Check for typos against Shopify's sample template.`);
    if (idx.title === undefined) add('error', 1, 'Title', 'There is no Title column. Shopify needs a title for every new product.');
    if (idx.handle === undefined) add('warning', 1, 'URL handle', 'There is no URL handle column. Every row will become a separate product, you can\'t add variants or extra images, and you can\'t update existing products.');

    const get = (r, key) => (idx[key] === undefined ? '' : (r.cells[idx[key]] || '').trim());
    const label = (key) => (idx[key] === undefined ? COLS[key].label : header[idx[key]]);

    // per-row checks
    const groups = new Map(); // handle -> { first, rows: [], lastIdx }
    const order = [];
    const skus = new Map();
    let dataRows = 0, emptyRows = 0, images = 0;
    const NUM = /^\d+(\.\d{1,4})?$/;
    const SCI = /^\d+(\.\d+)?e\+?\d+$/i;

    for (let ri = 1; ri < rows.length; ri++) {
      const r = rows[ri];
      const ln = r.line;
      if (r.cells.every((c) => c.trim() === '')) { emptyRows++; continue; }
      dataRows++;
      if (r.cells.length > header.length && r.cells.slice(header.length).some((c) => c.trim() !== '')) {
        add('warning', ln, '-', `This row has ${r.cells.length} cells but the header has ${header.length}. Usually a comma inside a cell wasn't wrapped in quotes, so the values after it shifted into the wrong columns.`);
      }

      const handle = get(r, 'handle');
      const title = get(r, 'title');
      if (idx.handle !== undefined) {
        if (!handle) {
          if (title) add('info', ln, label('handle'), 'No URL handle, so Shopify will create one from the title. Rows for extra variants or images of this product can\'t be linked to it.');
          else add('error', ln, label('handle'), 'This row has neither a title nor a URL handle, so Shopify can\'t tell which product it belongs to.');
        } else {
          if (/\s/.test(handle)) add('warning', ln, label('handle'), `The handle <code>${esc(handle)}</code> contains spaces. Handles use lowercase letters, numbers and dashes, for example <code>${esc(handle.toLowerCase().trim().replace(/\s+/g, '-'))}</code>.`);
          else if (/[A-Z]/.test(handle)) add('info', ln, label('handle'), `The handle <code>${esc(handle)}</code> has capital letters. Shopify stores handles in lowercase, so rows that should match may not.`);
          else if (/[^a-z0-9\-_\u00C0-\uFFFF]/.test(handle)) add('warning', ln, label('handle'), `The handle <code>${esc(handle)}</code> contains characters like / ? & # or %. Use only letters, numbers and dashes.`);
        }
      }

      const key = idx.handle !== undefined && handle ? handle.toLowerCase() : `__row${ri}`;
      let g = groups.get(key);
      if (!g) {
        g = { handle, first: r, firstLine: ln, rows: [], lastRi: ri, gapWarned: false, titles: new Set() };
        groups.set(key, g); order.push(key);
      } else if (g.lastRi !== ri - 1 - countEmptyBetween(rows, g.lastRi, ri) && !g.gapWarned) {
        add('warning', ln, label('handle'), `Rows for <code>${esc(handle)}</code> aren't next to each other (it first appears on line ${g.firstLine}). Keep all rows of one product together.`);
        g.gapWarned = true;
      }
      g.rows.push(r); g.lastRi = ri;
      if (title) {
        if (g.titles.size && !g.titles.has(title)) add('warning', ln, label('title'), `Two different titles use the handle <code>${esc(handle)}</code> ("${esc([...g.titles][0])}" and "${esc(title)}"). Shopify treats them as one product, so one of them will be merged or lost.`);
        g.titles.add(title);
        if (title.length > 255) add('error', ln, label('title'), `The title is ${title.length} characters long. Shopify allows up to 255.`);
      }

      // prices
      for (const pk of ['price', 'compare', 'cost']) {
        const v = get(r, pk);
        if (!v) continue;
        if (!NUM.test(v)) {
          const hint = v.replace(/[^\d.]/g, '');
          add('error', ln, label(pk), `<code>${esc(v)}</code> isn't a plain number. Shopify expects only the number, with no currency symbol, letters or thousands separator${hint && NUM.test(hint) ? `, for example <code>${esc(hint)}</code>` : ''}.`);
        }
      }
      const price = parseFloat(get(r, 'price'));
      const compare = parseFloat(get(r, 'compare'));
      if (!isNaN(price) && !isNaN(compare) && NUM.test(get(r, 'compare')) && NUM.test(get(r, 'price')) && compare > 0 && compare <= price) {
        add('warning', ln, label('compare'), `Compare-at price (${esc(get(r, 'compare'))}) isn't higher than the price (${esc(get(r, 'price'))}), so the product won't show as on sale.`);
      }

      // codes Excel likes to break
      for (const ck of ['sku', 'barcode']) {
        const v = get(r, ck);
        if (v && SCI.test(v)) add('error', ln, label(ck), `<code>${esc(v)}</code> looks like a number Excel turned into scientific notation. The real code is lost; format the column as text and re-enter it.`);
      }
      const sku = get(r, 'sku');
      if (sku) {
        const prev = skus.get(sku.toLowerCase());
        if (prev) add('warning', ln, label('sku'), `The SKU <code>${esc(sku)}</code> is also used on line ${prev}. Duplicate SKUs make stock and order tracking unreliable.`);
        else skus.set(sku.toLowerCase(), ln);
      }

      const qty = get(r, 'qty');
      if (qty && !/^-?\d+$/.test(qty)) add('warning', ln, label('qty'), `Inventory quantity <code>${esc(qty)}</code> should be a whole number.`);

      // images
      for (const ik of ['img', 'varimg']) {
        const v = get(r, ik);
        if (!v) continue;
        if (ik === 'img') images++;
        if (!/^https?:\/\//i.test(v)) add('error', ln, label(ik), `<code>${esc(v.slice(0, 80))}</code> isn't a web link. Shopify needs a public <code>https://</code> link to the image file.`);
        else {
          if (/^http:\/\//i.test(v)) add('warning', ln, label(ik), 'The image link uses http:// instead of https://. Use the https version if the site supports it.');
          if (/drive\.google\.com|docs\.google\.com|dropbox\.com\/(s|scl)\/|1drv\.ms|onedrive\.live\.com|photos\.app\.goo\.gl|icloud\.com/i.test(v)) add('warning', ln, label(ik), 'This looks like a share-page link (Google Drive, Dropbox, OneDrive or iCloud). It opens a web page, not the image file, so Shopify usually can\'t download it. Use a direct image link.');
          if (/\s/.test(v)) add('warning', ln, label(ik), 'The image link contains spaces. Replace them with %20 or rename the file.');
        }
      }
      const pos = get(r, 'imgpos');
      if (pos && !/^[1-9]\d*$/.test(pos)) add('error', ln, label('imgpos'), `Image position <code>${esc(pos)}</code> should be a whole number starting at 1.`);
      if (pos && !get(r, 'img')) add('info', ln, label('imgpos'), 'Image position is set but there is no image link on this row.');

      // SEO lengths
      const st = get(r, 'seotitle');
      if (st.length > 70) add('warning', ln, label('seotitle'), `SEO title is ${st.length} characters. Shopify allows 70.`);
      const sd = get(r, 'seodesc');
      if (sd.length > 320) add('warning', ln, label('seodesc'), `SEO description is ${sd.length} characters. Shopify allows 320.`);
      if (/<script/i.test(get(r, 'description'))) add('warning', ln, label('description'), 'The description contains a &lt;script&gt; tag. Shopify may strip it; don\'t put code in product descriptions.');
    }

    // per-product checks
    let variants = 0;
    for (const key of order) {
      const g = groups.get(key);
      const first = g.first;
      const fl = g.firstLine;
      const name = g.handle ? `<code>${esc(g.handle)}</code>` : 'this product';

      if (idx.title !== undefined && !get(first, 'title')) {
        add('warning', fl, label('title'), `The first row of ${name} has no Title. New products need a title on their first row.`);
      }
      if (idx.status !== undefined) {
        const s = get(first, 'status');
        if (!s) add('warning', fl, label('status'), `Status is empty for ${name}. When the column is in the file it needs a value: active, draft or archived.`);
        else if (!['active', 'draft', 'archived'].includes(s.toLowerCase())) add('error', fl, label('status'), `Status <code>${esc(s)}</code> isn't valid. Use active, draft or archived.`);
      }
      if (idx.published !== undefined) {
        const p = get(first, 'published');
        if (p && !['true', 'false'].includes(p.toLowerCase())) add('error', fl, label('published'), `<code>${esc(p)}</code> isn't valid here. Use true or false.`);
      }

      // variants: rows that carry an option value, price or SKU
      const vrows = g.rows.filter((r) => get(r, 'opt1v') || get(r, 'opt2v') || get(r, 'opt3v') || get(r, 'price') || get(r, 'sku') || r === first);
      variants += vrows.length;
      if (vrows.length > 1) {
        if (!get(first, 'opt1n')) add('error', fl, label('opt1n'), `${name} has ${vrows.length} variant rows but no Option1 name on its first row (for example "Size" or "Color").`);
        const combos = new Map();
        for (const vr of vrows) {
          const combo = [get(vr, 'opt1v'), get(vr, 'opt2v'), get(vr, 'opt3v')].join(' / ');
          if (!get(vr, 'opt1v')) { add('error', vr.line, label('opt1v'), `A variant of ${name} has no Option1 value, so Shopify can't tell the variants apart.`); continue; }
          if (combos.has(combo)) add('error', vr.line, label('opt1v'), `The option combination "${esc(combo.replace(/( \/ )+$/, ''))}" is used twice in ${name} (also on line ${combos.get(combo)}). Each variant needs a unique combination.`);
          else combos.set(combo, vr.line);
        }
        if (idx.price !== undefined) {
          const noPrice = vrows.filter((vr) => !get(vr, 'price'));
          if (noPrice.length) add('warning', noPrice[0].line, label('price'), `${noPrice.length} variant${noPrice.length > 1 ? 's' : ''} of ${name} ${noPrice.length > 1 ? 'have' : 'has'} no price. Add a price for every variant.`);
        }
      } else if (idx.price !== undefined && !get(first, 'price') && get(first, 'title')) {
        add('warning', fl, label('price'), `${name} has no price.`);
      }
      for (const [n, v] of [['opt1n', 'opt1v'], ['opt2n', 'opt2v'], ['opt3n', 'opt3v']]) {
        if (get(first, n) && !get(first, v)) add('error', fl, label(v), `${esc(label(n))} is "${esc(get(first, n))}" but the first row has no value for it.`);
      }
    }

    if (emptyRows) add('info', '-', '-', `${emptyRows} empty row${emptyRows > 1 ? 's were' : ' was'} skipped.`);
    if (!dataRows) add('error', '-', '-', 'The file has a header row but no products.');

    return { issues, stats: { rows: dataRows, products: idx.handle !== undefined ? order.length : dataRows, variants, images }, fileName };
  }

  function countEmptyBetween(rows, a, b) {
    let n = 0;
    for (let i = a + 1; i < b; i++) if (rows[i].cells.every((c) => c.trim() === '')) n++;
    return n;
  }

  /* ---------- rendering ---------- */
  let current = null;
  let filter = 'all';

  function render(res) {
    current = res;
    const errs = res.issues.filter((i) => i.sev === 'error').length;
    const warns = res.issues.filter((i) => i.sev === 'warning').length;
    const infos = res.issues.filter((i) => i.sev === 'info').length;
    const v = errs
      ? { cls: 'bad', t: `${errs} problem${errs > 1 ? 's' : ''} will break or skip data`, d: 'Fix the errors below before importing. Warnings are worth a look too.' }
      : warns
        ? { cls: 'warn', t: 'No blocking errors, but check the warnings', d: 'The file should import, but some rows may not come out the way you expect.' }
        : { cls: 'ok', t: 'Looks ready to import', d: 'No problems found. Import a few products first and check them on the storefront.' };
    const icon = v.cls === 'ok' ? '<path d="M20 6 9 17l-5-5"/>' : '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>';
    out.innerHTML = `
      <div class="verdict verdict--${v.cls}" role="status"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg><p><strong>${v.t}</strong>${v.d}</p></div>
      <div class="stats">
        <div class="stat"><b>${res.stats.products}</b><span>Products</span></div>
        <div class="stat"><b>${res.stats.variants}</b><span>Variants</span></div>
        <div class="stat"><b>${res.stats.images}</b><span>Images</span></div>
        <div class="stat ${errs ? 'stat--bad' : 'stat--ok'}"><b>${errs}</b><span>Errors</span></div>
        <div class="stat ${warns ? 'stat--warn' : 'stat--ok'}"><b>${warns}</b><span>Warnings</span></div>
      </div>
      ${res.issues.length ? `
      <div class="filters seg" role="group" aria-label="Filter issues">
        <button type="button" data-f="all" aria-pressed="${filter === 'all'}">All (${res.issues.length})</button>
        <button type="button" data-f="error" aria-pressed="${filter === 'error'}">Errors (${errs})</button>
        <button type="button" data-f="warning" aria-pressed="${filter === 'warning'}">Warnings (${warns})</button>
        <button type="button" data-f="info" aria-pressed="${filter === 'info'}">Notes (${infos})</button>
      </div>
      <div class="issues-wrap"><table class="issues"><thead><tr><th>Type</th><th>Line</th><th>Column</th><th>What to fix</th></tr></thead><tbody></tbody></table></div>` : ''}
      <div class="actions" style="margin-top:16px">
        ${res.issues.length ? '<button type="button" class="tbtn" data-act="report"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14"/></svg>Download report (CSV)</button>' : ''}
        <button type="button" class="tbtn" data-act="again">Check another file</button>
      </div>`;
    fillTable();
  }

  const SEV_ORDER = { error: 0, warning: 1, info: 2 };
  function fillTable() {
    const tb = out.querySelector('tbody');
    if (!tb) return;
    const list = current.issues
      .filter((i) => filter === 'all' || i.sev === filter)
      .sort((a, b) => (SEV_ORDER[a.sev] - SEV_ORDER[b.sev]) || ((+a.line || 0) - (+b.line || 0)));
    const names = { error: 'Error', warning: 'Warning', info: 'Note' };
    tb.innerHTML = list.slice(0, 500).map((i) => `<tr><td><span class="badge badge--${i.sev}">${names[i.sev]}</span></td><td>${esc(i.line)}</td><td>${esc(i.col)}</td><td>${i.msg}</td></tr>`).join('')
      + (list.length > 500 ? `<tr><td colspan="4">Showing the first 500 of ${list.length}. Download the report to see all.</td></tr>` : '');
  }

  out.addEventListener('click', (e) => {
    const f = e.target.closest('[data-f]');
    if (f) {
      filter = f.dataset.f;
      out.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(b === f)));
      fillTable();
      return;
    }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    if (a.dataset.act === 'again') { out.innerHTML = ''; start.hidden = false; input.value = ''; drop.focus(); }
    if (a.dataset.act === 'report') downloadReport();
  });

  function downloadReport() {
    const strip = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    const q = (s) => `"${strip(s).replace(/"/g, '""')}"`;
    const lines = ['Type,Line,Column,What to fix'].concat(current.issues.map((i) => [i.sev, i.line, i.col, i.msg].map(q).join(',')));
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (current.fileName || 'products').replace(/\.csv$/i, '') + '-check-report.csv';
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  /* ---------- reading the file ---------- */
  function readFile(file) {
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) { showError('That file is larger than 20 MB. Split it into smaller files first.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const buf = new Uint8Array(reader.result);
      let text, notUtf8 = false;
      try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); }
      catch (err) { notUtf8 = true; text = new TextDecoder('windows-1252').decode(buf); }
      const res = check(text, file.name);
      if (notUtf8) res.issues.unshift({ sev: 'error', line: '-', col: '-', msg: 'The file isn\'t saved as UTF-8, so accented letters and symbols (é, ü, £, ™) will import as broken characters. In Excel choose "CSV UTF-8 (Comma delimited)"; Google Sheets downloads UTF-8 by default.' });
      start.hidden = true;
      filter = 'all';
      render(res);
    };
    reader.onerror = () => showError('The file could not be read. Try saving it again.');
    reader.readAsArrayBuffer(file);
  }

  function showError(msg) {
    out.innerHTML = `<div class="verdict verdict--bad" role="alert"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg><p><strong>Couldn't check that file</strong>${esc(msg)}</p></div>`;
  }

  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => readFile(input.files[0]));
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', (e) => readFile(e.dataTransfer.files[0]));

  // A small sample with typical mistakes, so people can see what the checker does
  const SAMPLE = [
    'Title,URL handle,Description,Vendor,Type,Tags,Published on online store,Status,Option1 name,Option1 value,SKU,Price,Compare-at price,Inventory quantity,Product image URL,Image position,Image alt text',
    'Linen Shirt,linen-shirt,<p>Breathable linen shirt.</p>,Acme,Shirts,"shirts, linen",true,active,Size,S,LS-S,29.00,39.00,12,https://cdn.example.com/linen-front.jpg,1,Linen shirt front',
    ',linen-shirt,,,,,,,,M,LS-M,$29,,8,https://drive.google.com/file/d/1AbC/view,2,Linen shirt back',
    ',linen-shirt,,,,,,,,M,LS-L,29.00,,5,,,',
    'Canvas Tote,Canvas Tote,<p>Heavy canvas tote bag.</p>,Acme,Bags,bags,true,Live,,,8.90123E+12,18.00,15.00,30,https://cdn.example.com/tote.jpg,1,Canvas tote bag',
    'Wool Beanie,wool-beanie,<p>Warm wool beanie.</p>,Acme,Hats,hats,true,draft,Color,Black,LS-S,22.00,,20,cdn.example.com/beanie.jpg,1,Black wool beanie',
  ].join('\r\n');
  const sampleBtn = $('#csv-sample');
  if (sampleBtn) sampleBtn.addEventListener('click', () => { start.hidden = true; filter = 'all'; render(check(SAMPLE, 'sample-products.csv')); out.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
})();
