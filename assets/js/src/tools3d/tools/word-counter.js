// Word counter: words, characters, sentences, paragraphs, reading and speaking
// time, Flesch readability, top keywords and length limits for SEO and posts.
// In 3D a split-flap board flips to the new counts as you type.
import { $, $$, reveals, mountScene } from '../core/ui.js';

const root = $('[data-wc]');
const ta = $('#wc-text', root);
let scene = null;
const STOP = new Set('a an and are as at be been but by can could did do does for from had has have he her his i if in into is it its just me more most my no not of on or our out so than that the their them then there these they this to too up us was we were what when which who will with would you your about after all also any because before being both each few how only other over own same she should some such through under until very while why'.split(' '));
const LIMITS = [['Meta title', 60], ['Meta description', 160], ['X post', 280], ['LinkedIn post', 3000], ['Instagram caption', 2200]];

function syllables(w) {
  w = w.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}
const time = (min) => {
  const s = Math.round(min * 60);
  return s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} sec` : ''}`;
};
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function run() {
  const t = ta.value;
  const words = t.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’-]*/gu) || [];
  const chars = [...t].length;
  const noSpace = [...t.replace(/\s/g, '')].length;
  const sentences = (t.match(/[^.!?।\n]+[.!?।]+|[^.!?।\n]+$/gm) || []).filter((s) => s.trim()).length;
  const paras = t.split(/\n\s*\n/).filter((p) => p.trim()).length;
  const put = (k, v) => { $(`[data-s="${k}"]`, root).textContent = v; };
  put('words', words.length.toLocaleString('en-US'));
  put('chars', chars.toLocaleString('en-US'));
  put('nospace', noSpace.toLocaleString('en-US'));
  put('sent', sentences.toLocaleString('en-US'));
  put('para', paras.toLocaleString('en-US'));
  put('read', words.length ? time(words.length / 225) : '0 sec');
  put('speak', words.length ? time(words.length / 140) : '0 sec');
  put('avg', sentences ? (words.length / sentences).toFixed(1) : '0');

  // Flesch reading ease (English only)
  const latin = words.filter((w) => /^[a-z'’-]+$/i.test(w));
  const ease = $('[data-s="ease"]', root);
  let easeText = '';
  if (latin.length >= 30 && latin.length / words.length > 0.8 && sentences) {
    const syl = latin.reduce((a, w) => a + syllables(w), 0);
    const s = Math.max(0, Math.min(100, 206.835 - 1.015 * (latin.length / sentences) - 84.6 * (syl / latin.length)));
    const label = s >= 80 ? 'Very easy' : s >= 60 ? 'Plain English' : s >= 50 ? 'Fairly hard' : s >= 30 ? 'Hard' : 'Very hard';
    ease.textContent = `${s.toFixed(0)} · ${label}`;
    easeText = `${s.toFixed(0)} ${label.toUpperCase()}`;
  } else ease.textContent = 'Needs 30+ English words';

  // Keyword density
  const counts = new Map();
  for (const w of words) {
    const k = w.toLowerCase().replace(/[’']s$/, '');
    if (k.length < 3 || STOP.has(k) || /^\d+$/.test(k)) continue;
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  const max = top.length ? top[0][1] : 1;
  $('[data-kw]', root).innerHTML = top.length
    ? top.map(([k, n]) => `<li><span>${esc(k)}</span><i style="--w:${(n / max) * 100}%"></i><b>${n} · ${((n / words.length) * 100).toFixed(1)}%</b></li>`).join('')
    : '<li class="is-empty">Your most-used words appear here as you type.</li>';

  // Length limits
  $('[data-limits]', root).innerHTML = LIMITS.map(([n, lim]) => {
    const over = chars > lim;
    return `<li class="${over ? 'is-over' : ''}"><span>${n}</span><i style="--w:${Math.min(100, (chars / lim) * 100)}%"></i><b>${chars.toLocaleString('en-US')} / ${lim.toLocaleString('en-US')}</b></li>`;
  }).join('');

  // Goal
  const goal = Math.max(0, +$('[data-goal]', root).value || 0);
  const g = $('[data-goal-out]', root);
  g.textContent = goal ? (words.length >= goal ? `Goal reached (+${(words.length - goal).toLocaleString('en-US')})` : `${(goal - words.length).toLocaleString('en-US')} words to go`) : '';

  if (scene) {
    scene.set([
      { label: 'WORDS', text: words.length.toLocaleString('en-US'), color: '#8ea2ff' },
      { label: 'CHARACTERS', text: chars.toLocaleString('en-US'), color: '#f4f2ee' },
      { label: 'READING TIME', text: (words.length ? time(words.length / 225) : '0 sec').toUpperCase(), color: '#3ddc97' },
      { label: easeText ? 'READABILITY' : 'TOP WORD', text: easeText || (top[0] ? top[0][0].toUpperCase() : '—'), color: '#ffb01f' },
    ], `<b>${words.length.toLocaleString('en-US')} words</b><span>${chars.toLocaleString('en-US')} characters · ${sentences} sentences</span>`);
  }
}
ta.addEventListener('input', run);
$('[data-goal]', root).addEventListener('input', run);
$('[data-clear]', root).addEventListener('click', () => { ta.value = ''; run(); ta.focus(); });
$$('[data-sample]', root).forEach((b) => b.addEventListener('click', () => { ta.value = b.dataset.sample.replace(/\\n/g, '\n'); run(); }));
run();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; run(); });
reveals();
