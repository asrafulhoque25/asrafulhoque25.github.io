// robots.txt generator: presets for WordPress, Shopify-style stores and staging
// sites, folders to block or allow, AI crawlers to block, crawl delay and the
// sitemap, with warnings. In 3D each rule is a strip: Allow green, Disallow red.
import { $, $$, reveals, mountScene, copyText, download } from '../core/ui.js';

const root = $('[data-rb]');
let scene = null;
let mode = 'general';
const AI = [['GPTBot', 'OpenAI training'], ['OAI-SearchBot', 'ChatGPT search'], ['Google-Extended', 'Gemini training (not Google Search)'], ['ClaudeBot', 'Anthropic'], ['PerplexityBot', 'Perplexity'], ['CCBot', 'Common Crawl'], ['Applebot-Extended', 'Apple AI training'], ['Bytespider', 'ByteDance'], ['meta-externalagent', 'Meta AI']];
const PRESETS = {
  general: { dis: '', allow: '' },
  wordpress: { dis: '/wp-admin/\n/?s=\n/search/', allow: '/wp-admin/admin-ajax.php' },
  store: { dis: '/cart\n/checkout\n/account\n/search\n/*?*sort_by*', allow: '' },
  staging: null,
};
$('[data-ai]', root).innerHTML = AI.map(([b, who]) => `<label class="t3-check"><input type="checkbox" value="${b}"> <span><b>${b}</b> <small>${who}</small></span></label>`).join('');
const list = (k) => $(`[data-${k}]`, root).value.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => (/^https?:\/\//i.test(s) || s.startsWith('/') || s.startsWith('*') ? s : `/${s}`));

function run() {
  const out = ['# robots.txt made with asrafulhoque25.github.io/tools/robots-txt-generator/', 'User-agent: *'];
  const notes = [];
  if (mode === 'staging') {
    out.push('Disallow: /');
    notes.push(['bad', 'This blocks the whole site from every search engine. Use it only on a test or staging site.']);
  } else {
    const dis = list('dis');
    const allow = list('allow');
    allow.forEach((a) => out.push(`Allow: ${a}`));
    dis.forEach((d) => out.push(`Disallow: ${d}`));
    if (!dis.length && !allow.length) out.push('Disallow:');
    if (dis.includes('/')) notes.push(['bad', '“Disallow: /” blocks your entire site from search engines.']);
    if (dis.some((d) => /\.(css|js)$|\/(assets|static|css|js)\/?$/i.test(d))) notes.push(['check', 'Blocking CSS or JavaScript stops Google from seeing your pages properly.']);
  }
  const delay = +$('[data-delay]', root).value;
  if (delay > 0) { out.push(`Crawl-delay: ${delay}`); notes.push(['note', 'Google ignores Crawl-delay. Bing and some others follow it.']); }
  const ai = $$('[data-ai] input:checked', root).map((i) => i.value);
  ai.forEach((b) => out.push('', `User-agent: ${b}`, 'Disallow: /'));
  if (ai.includes('OAI-SearchBot') || ai.includes('PerplexityBot')) notes.push(['note', 'Blocking search bots like OAI-SearchBot or PerplexityBot means your pages will not be linked in those AI answers.']);
  const sm = $('[data-sitemap]', root).value.trim();
  if (sm) {
    if (!/^https?:\/\//i.test(sm)) notes.push(['check', 'The sitemap must be a full address starting with https://']);
    out.push('', `Sitemap: ${sm}`);
  } else notes.push(['note', 'Add your sitemap address so search engines find all your pages faster.']);
  const text = `${out.join('\n')}\n`;
  $('[data-out]', root).value = text;
  $('[data-notes]', root).innerHTML = (notes.length ? notes : [['good', 'Search engines can crawl your site.']]).map(([s, t]) => `<li class="is-${s}"><b>${{ bad: 'Careful', check: 'Check', note: 'Note', good: 'Good' }[s]}</b><span>${t}</span></li>`).join('');
  if (scene) {
    const rows = out.filter((l, i) => i > 0 && l.trim());
    const st = (l) => (/^User-agent/i.test(l) ? 'head' : /^Disallow:\s*\S/i.test(l) ? 'del' : /^(Allow|Sitemap)/i.test(l) ? 'add' : 'keep');
    const blocked = (mode === 'staging' ? 1 : list('dis').length) + ai.length;
    scene.set(rows.slice(0, 12).map((l, i) => ({ key: `${i}:${l}`, text: l, state: st(l) })), `<b>${rows.length} rules</b><span>${blocked} blocked · ${ai.length} AI bots</span>`);
  }
}
$$('[data-preset]', root).forEach((b) => b.addEventListener('click', () => {
  mode = b.dataset.preset;
  $$('[data-preset]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const p = PRESETS[mode];
  if (p) { $('[data-dis]', root).value = p.dis; $('[data-allow]', root).value = p.allow; }
  root.classList.toggle('is-staging', mode === 'staging');
  run();
}));
$('[data-allai]', root).addEventListener('click', () => { const boxes = $$('[data-ai] input', root); const on = !boxes.every((b) => b.checked); boxes.forEach((b) => { b.checked = on; }); run(); });
root.addEventListener('input', run);
root.addEventListener('change', run);
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-out]', root).value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([$('[data-out]', root).value], { type: 'text/plain' }), 'robots.txt'));
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; run(); });
reveals();
