// Shared bits for the 3D tool pages: number parsing and formatting, copy buttons,
// scroll reveals, the link-with-values, lazy loading of the 3D scene, and a
// two-box converter that most unit tools are built on.
// (No three.js here: the page works before, and without, the 3D scene.)
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
}

// Show a short note instead of a blank box when there is no 3D
export function noWebGL(canvas, text) {
  const box = canvas.parentElement;
  box.classList.add('is-flat');
  const p = document.createElement('p');
  p.className = 't3-stage__flat';
  p.textContent = text || 'Your browser has 3D turned off, so the model is hidden. The tool works as normal.';
  box.appendChild(p);
  canvas.remove();
}

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- numbers ---------- */

// Accepts "1,234.5", "1 1/2", "3/4" and "1e3"; returns NaN for anything else
export function parseNum(raw) {
  const s = String(raw).trim().replace(/,/g, '').replace(/\s+/g, ' ');
  if (!s) return NaN;
  const mixed = s.match(/^(-?\d+(?:\.\d+)?) (\d+)\/(\d+)$/);
  if (mixed) return Math.sign(+mixed[1] || 1) * (Math.abs(+mixed[1]) + +mixed[2] / +mixed[3]);
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) return +frac[1] / +frac[2];
  return /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s) ? parseFloat(s) : NaN;
}

// Up to `dp` decimals, trailing zeros dropped, thousands grouped
export function fmt(n, dp = 2) {
  if (!Number.isFinite(n)) return '';
  const a = Math.abs(n);
  const d = a !== 0 && a < 0.01 ? Math.max(dp, 4) : dp;
  return n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 });
}

// The same, but without grouping, for input boxes
export function raw(n, dp = 4) {
  if (!Number.isFinite(n)) return '';
  return String(+n.toFixed(dp));
}

/* ---------- small helpers ---------- */

export async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const t = document.createElement('textarea');
    t.value = text;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.appendChild(t);
    t.select();
    document.execCommand('copy');
    t.remove();
  }
  if (btn) {
    const was = btn.dataset.label || btn.textContent;
    btn.dataset.label = was;
    btn.textContent = 'Copied';
    btn.classList.add('is-done');
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = was; btn.classList.remove('is-done'); }, 1400);
  }
}

export function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function bytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

export function toast(msg) {
  let el = $('.t3-toast');
  if (!el) {
    el = document.createElement('p');
    el.className = 't3-toast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('is-on');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('is-on'), 2200);
}

// Keep a few values in the address bar, so a result can be shared as a link
export const link = {
  get(key) { return new URLSearchParams(location.search).get(key); },
  set(values) {
    const p = new URLSearchParams(location.search);
    Object.entries(values).forEach(([k, v]) => (v === null || v === '' ? p.delete(k) : p.set(k, v)));
    const q = p.toString();
    history.replaceState(null, '', location.pathname + (q ? `?${q}` : '') + location.hash);
  },
};

/* ---------- scroll reveals ---------- */

export function reveals() {
  window.__t3 = true;
  const els = $$('[data-r]');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.remove('t3-anim');
    els.forEach((e) => e.classList.add('is-in'));
    return;
  }
  document.documentElement.classList.add('t3-anim');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}

/* ---------- the 3D scene loads once the stage is near the screen ---------- */

// Each time the value tag changes, pop the tag and flash the model area
function bumpOnChange(stageEl) {
  const tag = stageEl.querySelector('.t3-stage__tag');
  if (!tag || stageEl.hasAttribute('data-quiet')) return;
  let timer = 0;
  let last = tag.textContent;
  new MutationObserver(() => {
    if (tag.textContent === last) return;
    last = tag.textContent;
    [tag, stageEl].forEach((el) => { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); });
    clearTimeout(timer);
    timer = setTimeout(() => [tag, stageEl].forEach((el) => el.classList.remove('is-bump')), 950);
  }).observe(tag, { childList: true, characterData: true, subtree: true });
}

export function mountScene(canvas, load, onReady) {
  if (!canvas) return;
  if (!hasWebGL()) { noWebGL(canvas); return; }
  let started = false;
  const go = () => {
    if (started) return;
    started = true;
    canvas.parentElement.classList.add('is-loading');
    load().then((mod) => {
      const scene = mod.default(canvas);
      canvas.parentElement.classList.remove('is-loading');
      canvas.parentElement.classList.add('is-ready');
      onReady(scene);
      bumpOnChange(canvas.parentElement);
    }).catch((err) => {
      console.error(err);
      noWebGL(canvas, 'The 3D model could not load here. The tool works as normal.');
    });
  };
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { go(); io.disconnect(); } }, { rootMargin: '300px' });
  io.observe(canvas);
}

/* ---------- a two-box converter ---------- */
// cfg: { a: 'fl oz', b: 'ml', toB(x), toA(y), dp, start, presets: [], key: 'oz',
//        answer(a, b, dir), also(a) => [[text], ...], onChange(a, b) }
export function converter(cfg) {
  const root = $('[data-converter]');
  const ia = $('#t3-a', root);
  const ib = $('#t3-b', root);
  const answer = $('[data-answer]', root);
  const also = $('[data-also]', root);
  const presets = $('[data-presets]', root);
  const swap = $('[data-swap]', root);
  let dir = 'ab'; // which box the person typed in last
  let dp = cfg.dp ?? 2;
  const state = { a: cfg.start, b: cfg.toB(cfg.start) };

  function paint(from) {
    if (from !== 'a') ia.value = Number.isFinite(state.a) ? raw(state.a, 6) : '';
    if (from !== 'b') ib.value = Number.isFinite(state.b) ? raw(state.b, Math.max(dp, 2)) : '';
    const ok = Number.isFinite(state.a) && Number.isFinite(state.b);
    root.classList.toggle('is-empty', !ok);
    answer.textContent = ok ? cfg.answer(state.a, state.b, dir, dp) : 'Type a number in either box';
    if (also) also.innerHTML = ok ? cfg.also(state.a, state.b).map(([v, u]) => `<li><b>${v}</b> ${u}</li>`).join('') : '';
    if (presets) $$('button', presets).forEach((btn) => btn.classList.toggle('is-on', ok && Math.abs(parseFloat(btn.dataset.v) - (dir === 'ab' ? state.a : state.b)) < 1e-9));
    if (ok) link.set({ [cfg.key]: raw(dir === 'ab' ? state.a : state.b, 6), from: dir === 'ab' ? null : cfg.keyB || 'b' });
    cfg.onChange && cfg.onChange(state.a, state.b, dir);
  }

  function fromA(v) { dir = 'ab'; state.a = v; state.b = Number.isFinite(v) ? cfg.toB(v) : NaN; }
  function fromB(v) { dir = 'ba'; state.b = v; state.a = Number.isFinite(v) ? cfg.toA(v) : NaN; }

  ia.addEventListener('input', () => { fromA(parseNum(ia.value)); paint('a'); });
  ib.addEventListener('input', () => { fromB(parseNum(ib.value)); paint('b'); });
  [ia, ib].forEach((el) => el.addEventListener('keydown', (e) => {
    // Arrow keys step the number up and down
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const v = parseNum(el.value) || 0;
    const step = e.shiftKey ? 10 : 1;
    const next = Math.round((v + (e.key === 'ArrowUp' ? step : -step)) * 1e6) / 1e6;
    if (el === ia) fromA(next); else fromB(next);
    paint();
  }));
  swap && swap.addEventListener('click', () => {
    root.classList.toggle('is-swapped');
    const pair = $('.t3-pair', root);
    pair.classList.toggle('is-swapped');
    (dir === 'ab' ? ib : ia).focus();
  });
  presets && presets.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const v = parseFloat(btn.dataset.v);
    if (btn.dataset.side === 'b') fromB(v); else fromA(v);
    paint();
  });
  $('[data-copy]', root)?.addEventListener('click', (e) => copyText(answer.textContent, e.currentTarget));
  $('[data-share]', root)?.addEventListener('click', (e) => copyText(location.href, e.currentTarget));
  $('[data-dp]', root)?.addEventListener('change', (e) => { dp = +e.target.value; paint(); });

  // Rows in any table marked data-pick set the value
  $$('[data-pick]').forEach((row) => row.addEventListener('click', () => {
    const v = parseFloat(row.dataset.pick);
    if (row.dataset.side === 'b') fromB(v); else fromA(v);
    paint();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  // A value in the link wins over the default
  const fromLink = parseNum(link.get(cfg.key) || '');
  if (Number.isFinite(fromLink)) {
    if (link.get('from') === (cfg.keyB || 'b')) fromB(fromLink); else fromA(fromLink);
  }
  paint();

  // Paste a list: one value per line (or comma separated), converted in one go
  const batch = $('[data-batch]');
  if (batch) {
    const ta = $('textarea', batch);
    const out = $('[data-batch-out]', batch);
    const bdir = $('[data-batch-dir]', batch);
    const run = () => {
      const rows = ta.value.split(/[\n;]+|,(?=\s*\d)/).map((s) => s.trim()).filter(Boolean);
      const toB = !bdir || bdir.value === 'ab';
      const res = rows.map((r) => {
        const v = parseNum(r.replace(/[^\d.,\/\s-]/g, ''));
        return [r, Number.isFinite(v) ? (toB ? cfg.toB(v) : cfg.toA(v)) : NaN];
      });
      out.innerHTML = res.length ? res.map(([r, v]) => `<tr><td>${r.replace(/</g, '&lt;')}</td><td>${Number.isFinite(v) ? fmt(v, dp) : '<em>not a number</em>'}</td></tr>`).join('') : '';
      batch._rows = res;
      batch.classList.toggle('has-rows', res.length > 0);
    };
    ta.addEventListener('input', run);
    bdir && bdir.addEventListener('change', run);
    $('[data-batch-copy]', batch)?.addEventListener('click', (e) => copyText((batch._rows || []).map(([r, v]) => `${r}\t${fmt(v, dp)}`).join('\n'), e.currentTarget));
    $('[data-batch-csv]', batch)?.addEventListener('click', () => {
      const toB = !bdir || bdir.value === 'ab';
      const head = toB ? `${cfg.a},${cfg.b}` : `${cfg.b},${cfg.a}`;
      const csv = [head, ...(batch._rows || []).map(([r, v]) => `"${r.replace(/"/g, '""')}",${Number.isFinite(v) ? +v.toFixed(6) : ''}`)].join('\n');
      download(new Blob([csv], { type: 'text/csv' }), `${cfg.key}-conversions.csv`);
    });
    const file = $('input[type="file"]', batch);
    file && file.addEventListener('change', async () => {
      const f = file.files[0];
      if (!f) return;
      ta.value = (await f.text()).split(/\r?\n/).map((l) => l.split(/[,;\t]/)[0]).join('\n');
      run();
    });
  }

  return {
    state,
    set(v, side = 'a') { if (side === 'b') fromB(v); else fromA(v); paint(); },
    refresh() { if (dir === 'ab') fromA(state.a); else fromB(state.b); paint(); },
    get dp() { return dp; },
  };
}
