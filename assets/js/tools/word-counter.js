/* Word counter with reading time, readability and keyword density. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('wc-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const ta = $('wc-text');
  const STOP = new Set('a an and are as at be been but by can could did do does for from had has have he her his i if in into is it its just me more most my no not of on or our out so than that the their them then there these they this to too up us was we were what when which who will with would you your about after all also any because before being both each few how only other over own same she should some such through under until very while why'.split(' '));

  function syllables(w) {
    w = w.toLowerCase().replace(/[^a-z]/g, '');
    if (!w) return 0;
    if (w.length <= 3) return 1;
    w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const m = w.match(/[aeiouy]{1,2}/g);
    return Math.max(1, m ? m.length : 1);
  }
  const fmtTime = (min) => { const s = Math.round(min * 60); return s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60 ? (s % 60) + ' sec' : ''}`.trim(); };

  function run() {
    const t = ta.value;
    const words = t.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’-]*/gu) || [];
    const chars = [...t].length;
    const noSpace = [...t.replace(/\s/g, '')].length;
    const sentences = (t.match(/[^.!?।\n]+[.!?।]+|[^.!?।\n]+$/gm) || []).filter((s) => s.trim()).length;
    const paras = t.split(/\n\s*\n/).filter((p) => p.trim()).length;
    const set = (id, v) => { $(id).textContent = v; };
    set('wc-words', words.length.toLocaleString());
    set('wc-chars', chars.toLocaleString());
    set('wc-nospace', noSpace.toLocaleString());
    set('wc-sent', sentences.toLocaleString());
    set('wc-para', paras.toLocaleString());
    set('wc-read', words.length ? fmtTime(words.length / 225) : '0 sec');
    set('wc-speak', words.length ? fmtTime(words.length / 140) : '0 sec');

    // Flesch reading ease works for English only
    const latin = words.filter((w) => /^[a-z'’-]+$/i.test(w));
    const re = $('wc-ease');
    if (latin.length >= 30 && latin.length / words.length > 0.8 && sentences) {
      const syl = latin.reduce((a, w) => a + syllables(w), 0);
      const score = 206.835 - 1.015 * (latin.length / sentences) - 84.6 * (syl / latin.length);
      const s = Math.max(0, Math.min(100, score));
      const label = s >= 80 ? 'Very easy' : s >= 60 ? 'Plain English' : s >= 50 ? 'Fairly difficult' : s >= 30 ? 'Difficult' : 'Very difficult';
      re.innerHTML = `<b>${s.toFixed(0)}</b> · ${label}`;
    } else re.textContent = 'Add at least 30 English words';

    // keyword density
    const counts = new Map();
    for (const w of words) {
      const k = w.toLowerCase().replace(/[’']s$/, '');
      if (k.length < 3 || STOP.has(k) || /^\d+$/.test(k)) continue;
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    $('wc-kw').innerHTML = top.length
      ? top.map(([k, n]) => `<li><span>${k.replace(/[&<>]/g, '')}</span><b>${n} · ${(n / words.length * 100).toFixed(1)}%</b></li>`).join('')
      : '<li><span>Keywords appear here as you type.</span></li>';

    // limits that matter for SEO and social posts
    const lim = $('wc-limits');
    const checks = [['Meta title', 60], ['Meta description', 160], ['X post', 280], ['Instagram caption', 2200]];
    lim.innerHTML = checks.map(([n, max]) => `<li><span>${n}</span><b class="${chars > max ? 'is-over' : ''}">${chars}/${max}</b></li>`).join('');
  }

  ta.addEventListener('input', run);
  $('wc-clear').addEventListener('click', () => { ta.value = ''; run(); ta.focus(); });
  run();
})();
