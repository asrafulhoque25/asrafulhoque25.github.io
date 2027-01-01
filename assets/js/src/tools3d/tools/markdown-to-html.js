// Markdown to HTML: headings, bold, italic, code, links, images, lists, quotes,
// tables and rules, with a live preview. Raw HTML in the input is escaped.
import { $, copyText, reveals, mountScene, download } from '../core/ui.js';

const root = $('[data-md]');
const src = $('#md-in', root);
const out = $('#md-out', root);
const preview = $('[data-preview]', root);
let scene = null;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const safeUrl = (u) => (/^(https?:|mailto:|\/|#|\.)/i.test(u.trim()) ? u.trim() : '#');
function inline(t) {
  const codes = [];
  let s = esc(t).replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, a, u) => `<img src="${safeUrl(u)}" alt="${a}">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => `<a href="${safeUrl(u)}">${a}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>').replace(/(^|\W)_([^_]+)_(?=\W|$)/g, '$1<em>$2</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>');
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[+i]}</code>`);
}
function md(text) {
  const lines = text.replace(/\r/g, '').split('\n');
  const html = [];
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const lang = l.slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      html.push(`<pre><code${lang ? ` class="language-${esc(lang)}"` : ''}>${esc(buf.join('\n'))}</code></pre>`);
      blocks.push(['code', buf[0] || 'code']);
      continue;
    }
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*)/))) { html.push(`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`); blocks.push(['head', m[2]]); i++; continue; }
    if (/^(\*\s*){3,}$|^(-\s*){3,}$/.test(l.trim())) { html.push('<hr>'); blocks.push(['keep', '———']); i++; continue; }
    if (/^>\s?/.test(l)) { const buf = []; while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, '')); html.push(`<blockquote><p>${inline(buf.join(' '))}</p></blockquote>`); blocks.push(['keep', `“${buf.join(' ')}”`]); continue; }
    if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) {
      const ordered = /^\s*\d/.test(l);
      const buf = [];
      while (i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) buf.push(lines[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, ''));
      html.push(`<${ordered ? 'ol' : 'ul'}>${buf.map((b) => `<li>${inline(b.replace(/^\[( |x)\]\s*/i, (mm, x) => (x.trim() ? '☑ ' : '☐ ')))}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`);
      buf.forEach((b) => blocks.push(['add', `• ${b}`]));
      continue;
    }
    if (/\|/.test(l) && lines[i + 1] && /^\s*\|?\s*:?-+/.test(lines[i + 1])) {
      const row = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = row(l);
      i += 2;
      const body = [];
      while (i < lines.length && /\|/.test(lines[i])) body.push(row(lines[i++]));
      html.push(`<table><thead><tr>${head.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      blocks.push(['dup', `table: ${head.join(' | ')}`]);
      continue;
    }
    if (!l.trim()) { i++; continue; }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|>|\s*([-*+]|\d+[.)])\s)/.test(lines[i])) buf.push(lines[i++]);
    html.push(`<p>${inline(buf.join(' '))}</p>`);
    blocks.push(['keep', buf.join(' ')]);
  }
  return { html: html.join('\n'), blocks };
}
function run() {
  const { html, blocks } = md(src.value);
  out.value = html;
  preview.innerHTML = html;
  $('[data-stats]', root).textContent = `${src.value.split(/\s+/).filter(Boolean).length} words · ${blocks.length} blocks`;
  if (scene) scene.set(blocks.slice(0, 12).map(([st, t], k) => ({ key: `${k}:${st}:${t}`, text: t, state: st })), `<b>${blocks.length} blocks</b><span>${(html.match(/<h\d/g) || []).length} headings</span>`);
}
src.addEventListener('input', run);
$('[data-copy]', root).addEventListener('click', (e) => copyText(out.value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([`<!DOCTYPE html>\n<meta charset="utf-8">\n${out.value}\n`], { type: 'text/html' }), 'page.html'));
run();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; run(); });
reveals();
