// UTM link builder for Google Analytics 4: source, medium, campaign, term and
// content, with channel presets, checks and a set of links for several channels
// at once. The split-flap board flips to the tags as you type.
import { $, $$, reveals, mountScene, copyText, download } from '../core/ui.js';

const root = $('[data-utm]');
let scene = null;
const F = ['source', 'medium', 'campaign', 'term', 'content'];
const PRESETS = {
  facebook: ['facebook', 'paid_social'], instagram: ['instagram', 'social'], google: ['google', 'cpc'], newsletter: ['newsletter', 'email'],
  whatsapp: ['whatsapp', 'messaging'], linkedin: ['linkedin', 'social'], tiktok: ['tiktok', 'social'], youtube: ['youtube', 'video'],
};
const val = (k) => $(`[data-f="${k}"]`, root).value.trim();
function build(base, tags) {
  let url;
  try { url = new URL(/^[a-z]+:\/\//i.test(base) ? base : `https://${base}`); } catch (e) { return null; }
  F.forEach((k) => { url.searchParams.delete(`utm_${k}`); if (tags[k]) url.searchParams.set(`utm_${k}`, tags[k]); });
  return url.toString();
}
function run() {
  if ($('[data-lower]', root).checked) F.forEach((k) => { const el = $(`[data-f="${k}"]`, root); const v = el.value.toLowerCase().replace(/\s+/g, '_'); if (v !== el.value) el.value = v; });
  const base = $('[data-url]', root).value.trim();
  const tags = Object.fromEntries(F.map((k) => [k, val(k)]));
  const link = base ? build(base, tags) : null;
  const out = $('[data-out]', root);
  const notes = [];
  if (!link) {
    out.textContent = base ? 'That page address does not look right.' : 'Type your page address to build the link.';
  } else {
    out.textContent = link;
    if (!tags.source || !tags.medium || !tags.campaign) notes.push(['check', 'Fill in source, medium and campaign. GA4 needs all three to put the visit in the right channel.']);
    if (F.some((k) => /[A-Z]/.test(tags[k]))) notes.push(['note', 'UTM values are case-sensitive: “Facebook” and “facebook” show as two sources. Lower case is safest.']);
    if (F.some((k) => /\s/.test(tags[k]))) notes.push(['note', 'Spaces become %20 in the link. Use dashes or underscores.']);
    if (/(^|\.)(bit\.ly|tinyurl\.com|t\.co)$/i.test(new URL(link).hostname)) notes.push(['check', 'Add tags to your real page address, then shorten the result. Tags on a short link are lost.']);
  }
  $('[data-notes]', root).innerHTML = link ? (notes.length ? notes : [['good', 'Ready to use in your ad, post or email.']]).map(([s, t]) => `<li class="is-${s}"><b>${s === 'good' ? 'Good' : s === 'note' ? 'Note' : 'Check'}</b><span>${t}</span></li>`).join('') : '';
  // Links for several channels at once
  const chosen = $$('[data-ch]:checked', root).map((c) => c.value);
  const rows = link ? chosen.map((ch) => [ch, build(base, { ...tags, source: PRESETS[ch][0], medium: PRESETS[ch][1] })]) : [];
  $('[data-multi]', root).innerHTML = rows.map(([ch, l]) => `<tr><th>${ch}</th><td><code>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code></td><td><button type="button" class="t3-link" data-cp="${encodeURIComponent(l)}">Copy</button></td></tr>`).join('');
  $('[data-multi-wrap]', root).hidden = !rows.length;
  if (scene) {
    scene.set([
      { label: 'UTM_SOURCE', text: tags.source || '—', color: '#8ea2ff' },
      { label: 'UTM_MEDIUM', text: tags.medium || '—', color: '#3ddc97' },
      { label: 'UTM_CAMPAIGN', text: tags.campaign || '—', color: '#ffb01f' },
      { label: tags.content ? 'UTM_CONTENT' : 'UTM_TERM', text: tags.content || tags.term || '—', color: '#f4f2ee' },
    ], link ? `<b>${tags.source || '?'} / ${tags.medium || '?'}</b><span>${tags.campaign || 'no campaign yet'}</span>` : '<b>UTM</b><span>type a page address</span>');
  }
  return rows;
}
$$('[data-pre]', root).forEach((b) => b.addEventListener('click', () => {
  const [s, m] = PRESETS[b.dataset.pre];
  $('[data-f="source"]', root).value = s; $('[data-f="medium"]', root).value = m;
  run();
}));
$$('input', root).forEach((el) => el.addEventListener('input', run));
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-out]', root).textContent, e.currentTarget));
$('[data-multi]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-cp]'); if (b) copyText(decodeURIComponent(b.dataset.cp), b); });
$('[data-csv]', root).addEventListener('click', () => {
  const rows = run();
  download(new Blob([`channel,link\n${rows.map(([c, l]) => `${c},"${l}"`).join('\n')}\n`], { type: 'text/csv' }), 'utm-links.csv');
});
run();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; run(); });
reveals();
