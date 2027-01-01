// Lorem ipsum generator: paragraphs, sentences or words of placeholder text in
// Latin, Bangla or plain English-looking words, as text, HTML or a list.
import { $, $$, copyText, reveals, mountScene, download } from '../core/ui.js';

const root = $('[data-lorem]');
const out = $('#lo-out', root);
let scene = null;
const WORDS = {
  latin: 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt lacus nulla gravida orci a odio nullam varius turpis facilisis'.split(' '),
  bangla: 'আমার সোনার বাংলা নদী আকাশ সবুজ মাঠ গ্রাম শহর মানুষ কাজ সকাল বিকেল রাত আলো বাতাস পথ ঘর বই গান কথা ভাষা স্বপ্ন সময় দিন বছর মন হাসি বৃষ্টি মেঘ ফুল পাখি গাছ পাতা জল মাটি দেশ প্রিয় নতুন সুন্দর ছোট বড় আজ কাল এখানে সেখানে সবাই একসাথে চলো দেখি লিখি পড়ি শিখি ভাবি'.split(' '),
  english: 'the quick project plan simple clear team design idea work page user client brand story value build launch start small fast better growth market product service customer website content layout colour section feature detail simple honest friendly modern'.split(' '),
};
const LEAD = { latin: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit', bangla: 'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি', english: 'The quick brown fox jumps over the lazy dog' };
let base = 7;
let seed = base;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const pick = (list) => list[Math.floor(rand() * list.length)];

function sentence(lang) {
  const n = 6 + Math.floor(rand() * 10);
  const w = Array.from({ length: n }, () => pick(WORDS[lang]));
  if (lang !== 'bangla') w[0] = w[0][0].toUpperCase() + w[0].slice(1);
  if (n > 9 && lang !== 'bangla') w[Math.floor(n / 2)] += ',';
  return w.join(' ') + (lang === 'bangla' ? '।' : '.');
}
function make() {
  seed = base; // same text until you ask for new text
  const lang = $('[data-lang]', root).value;
  const unit = $('[data-unit]', root).value;
  const n = Math.max(1, Math.min(200, +$('[data-n]', root).value || 1));
  const lead = $('[data-lead]', root).checked;
  const fmtSel = $('[data-fmt]', root).value;
  let blocks = [];
  if (unit === 'words') {
    const w = Array.from({ length: n }, () => pick(WORDS[lang]));
    if (lead) { const l = LEAD[lang].replace(/[,।.]/g, '').split(' '); w.splice(0, Math.min(l.length, n), ...l.slice(0, n)); }
    blocks = [w.join(' ')];
  } else if (unit === 'sentences') {
    const s = Array.from({ length: n }, () => sentence(lang));
    if (lead) s[0] = `${LEAD[lang]}${lang === 'bangla' ? '।' : '.'}`;
    blocks = [s.join(' ')];
  } else {
    blocks = Array.from({ length: n }, () => Array.from({ length: 4 + Math.floor(rand() * 4) }, () => sentence(lang)).join(' '));
    if (lead) blocks[0] = `${LEAD[lang]}${lang === 'bangla' ? '।' : '.'} ${blocks[0]}`;
  }
  out.value = fmtSel === 'html' ? blocks.map((b) => `<p>${b}</p>`).join('\n') : fmtSel === 'list' ? `<ul>\n${blocks.flatMap((b) => b.split(/(?<=[.।])\s+/)).map((s) => `  <li>${s}</li>`).join('\n')}\n</ul>` : blocks.join('\n\n');
  const text = blocks.join(' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  $('[data-count]', root).textContent = `${words} words · ${[...text].length} characters · ${blocks.length} block${blocks.length > 1 ? 's' : ''}`;
  if (scene) {
    const sentences = text.split(/(?<=[.।])\s+/).filter(Boolean);
    scene.set(sentences.slice(0, 12).map((s, i) => ({ key: `${base}-${i}`, text: s, state: i === 0 && lead ? 'head' : 'keep' })), `<b>${words} words</b><span>${blocks.length} ${unit === 'paragraphs' ? 'paragraph' : 'block'}${blocks.length > 1 ? 's' : ''}</span>`);
  }
}
$$('select, input', root).forEach((el) => el.addEventListener(el.type === 'number' ? 'input' : 'change', make));
$('[data-new]', root).addEventListener('click', () => { base = Math.floor(Math.random() * 1e9) + 1; make(); });
$('[data-copy]', root).addEventListener('click', (e) => copyText(out.value, e.currentTarget));
$('[data-save]', root).addEventListener('click', () => download(new Blob([out.value], { type: 'text/plain;charset=utf-8' }), 'lorem-ipsum.txt'));
make();
mountScene($('[data-stage]'), () => import('../scenes/lines.js'), (s) => { scene = s; make(); });
reveals();
