// Merge PDF: join PDFs (and images as pages) in the order you set, pick pages
// from each file, and download one PDF. Built with pdf-lib (MIT license), which
// is only loaded once you add a file. Nothing is uploaded.
import { $, $$, reveals, mountScene, download, bytes, toast } from '../core/ui.js';
import { dropZone, loadImage, encode } from '../core/files.js';

const root = $('[data-mp]');
const list = $('[data-list]', root);
const goBtn = $('[data-merge]', root);
const nameIn = $('[data-name]', root);
const sizeSel = $('[data-imgsize]', root);
const summary = $('[data-summary]', root);
const result = $('[data-result]', root);
let items = [];
let scene = null;
let lib = null;
let lastBlob = null;
let uid = 0;
const getLib = () => (lib ||= import('pdf-lib'));

const icon = {
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  grip: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
};

// "1-3, 5, 8-" → [0, 1, 2, 4, 7, 8, …] (pages start at 1 for people, 0 for pdf-lib)
function parseRange(text, count) {
  const t = text.trim();
  if (!t || /^all$/i.test(t)) return [...Array(count).keys()];
  const out = [];
  for (const part of t.split(/[,;\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*[-–]\s*(\d*)$/);
    if (m) {
      const a = m[1] ? +m[1] : 1;
      const b = m[2] ? +m[2] : count;
      if (a < 1 || b > count || a > b) return null;
      for (let i = a; i <= b; i++) out.push(i - 1);
    } else if (/^\d+$/.test(part)) {
      const n = +part;
      if (n < 1 || n > count) return null;
      out.push(n - 1);
    } else return null;
  }
  return out.length ? out : null;
}

const kindLabel = (it) => (it.kind === 'pdf' ? 'PDF' : (it.file.type.split('/')[1] || 'IMG').replace('jpeg', 'jpg').toUpperCase());
const picked = (it) => parseRange(it.range, it.pages);

function row(it, i) {
  const bad = it.range.trim() && !picked(it);
  const sel = picked(it);
  const count = sel ? sel.length : 0;
  return `<li class="t3-file t3-mp-item" draggable="true" data-i="${i}">
    <span class="t3-grip" aria-hidden="true">${icon.grip}</span>
    <span class="t3-file__badge" data-k="${it.kind}">${kindLabel(it)}</span>
    <div class="t3-mp-main"><b>${it.file.name.replace(/</g, '&lt;')}</b><small>${it.pages} page${it.pages === 1 ? '' : 's'} · ${bytes(it.file.size)}${it.locked ? ' · <span class="is-up">password-protected</span>' : ''}</small>
      ${it.kind === 'pdf' && it.pages > 1 ? `<label class="t3-mp-range${bad ? ' is-bad' : ''}"><span>Pages</span><input value="${it.range.replace(/"/g, '')}" placeholder="All ${it.pages}" data-range="${i}" aria-label="Pages to use from ${it.file.name.replace(/"/g, '')}, for example 1-3, 5" spellcheck="false"><em>${bad ? `Use numbers from 1 to ${it.pages}, like 1-3, 5` : `${count} of ${it.pages}`}</em></label>` : ''}
    </div>
    <span class="t3-file__acts"><button type="button" class="t3-icon-btn" data-mv="${i}" data-d="-1" aria-label="Move up" title="Move up"${i === 0 ? ' disabled' : ''}>${icon.up}</button><button type="button" class="t3-icon-btn" data-mv="${i}" data-d="1" aria-label="Move down" title="Move down"${i === items.length - 1 ? ' disabled' : ''}>${icon.down}</button><button type="button" class="t3-icon-btn" data-rm="${i}" aria-label="Remove" title="Remove">${icon.x}</button></span>
  </li>`;
}

function total() {
  return items.reduce((s, it) => s + (picked(it) || []).length, 0);
}

function render(keepFocus) {
  const focus = keepFocus && document.activeElement && document.activeElement.dataset.range;
  const caret = focus ? document.activeElement.selectionStart : 0;
  list.innerHTML = items.map(row).join('');
  if (focus) { const inp = $(`[data-range="${focus}"]`, list); if (inp) { inp.focus(); inp.setSelectionRange(caret, caret); } }
  const bad = items.some((it) => it.range.trim() && !picked(it));
  const n = total();
  goBtn.disabled = !items.length || bad || !n;
  goBtn.textContent = items.length ? `Merge ${items.length} file${items.length > 1 ? 's' : ''} into one PDF` : 'Merge PDF';
  summary.innerHTML = items.length
    ? `<b>${n} page${n === 1 ? '' : 's'}</b> from ${items.length} file${items.length > 1 ? 's' : ''} · ${bytes(items.reduce((s, it) => s + it.file.size, 0))}`
    : 'Add two or more PDFs. Images become pages too.';
  root.classList.toggle('has-files', items.length > 0);
  root.classList.toggle('has-images', items.some((it) => it.kind === 'image'));
  // Update the 3D stacks only when the files or page counts change
  const files = items.map((it) => ({ name: it.file.name, pages: (picked(it) || []).length || it.pages, image: it.kind === 'image' }));
  const sig = JSON.stringify(files);
  if (scene && sig !== lastSig) {
    lastSig = sig;
    clearTimeout(sceneTimer);
    sceneTimer = setTimeout(() => scene.set(files), 160);
  }
}
let lastSig = '';
let sceneTimer = 0;

async function add(files) {
  result.hidden = true;
  const { PDFDocument } = await getLib();
  for (const f of files) {
    const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    const isImg = /^image\/(jpeg|png|webp|gif|bmp)$/.test(f.type);
    if (!isPdf && !isImg) { toast(`${f.name} was skipped. Add PDF, JPG, PNG or WebP files.`); continue; }
    const buf = await f.arrayBuffer();
    if (isPdf) {
      try {
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false });
        items.push({ id: ++uid, file: f, kind: 'pdf', buf, pages: doc.getPageCount(), range: '', locked: doc.isEncrypted });
        if (doc.isEncrypted) toast(`${f.name} is password-protected. Its pages may come out blank. Unlock it first, then add it again.`);
      } catch (e) {
        toast(`${f.name} could not be read. It may be damaged.`);
      }
    } else {
      items.push({ id: ++uid, file: f, kind: 'image', buf, pages: 1, range: '' });
    }
  }
  render();
}

dropZone($('.t3-drop', root), $('[data-file]', root), add);

list.addEventListener('click', (e) => {
  const mv = e.target.closest('[data-mv]');
  const rm = e.target.closest('[data-rm]');
  if (mv) {
    const i = +mv.dataset.mv;
    const j = i + +mv.dataset.d;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]];
    render();
    const again = $(`[data-mv="${j}"][data-d="${mv.dataset.d}"]`, list) || $(`[data-mv="${j}"]`, list);
    if (again && !again.disabled) again.focus();
  }
  if (rm) { items.splice(+rm.dataset.rm, 1); result.hidden = true; render(); }
});
list.addEventListener('input', (e) => {
  const r = e.target.closest('[data-range]');
  if (!r) return;
  items[+r.dataset.range].range = r.value;
  render(true);
});

// Drag a row to move it
let dragFrom = -1;
list.addEventListener('dragstart', (e) => {
  const li = e.target.closest('.t3-mp-item');
  if (!li || e.target.closest('input')) { e.preventDefault(); return; }
  dragFrom = +li.dataset.i;
  li.classList.add('is-dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', String(dragFrom));
});
list.addEventListener('dragover', (e) => {
  if (dragFrom < 0) return;
  e.preventDefault();
  const li = e.target.closest('.t3-mp-item');
  $$('.is-drop-before, .is-drop-after', list).forEach((n) => n.classList.remove('is-drop-before', 'is-drop-after'));
  if (li) {
    const r = li.getBoundingClientRect();
    li.classList.add(e.clientY < r.top + r.height / 2 ? 'is-drop-before' : 'is-drop-after');
  }
});
list.addEventListener('drop', (e) => {
  if (dragFrom < 0) return;
  e.preventDefault();
  e.stopPropagation();
  const li = e.target.closest('.t3-mp-item');
  if (li) {
    let to = +li.dataset.i;
    if (li.classList.contains('is-drop-after')) to += 1;
    const [moved] = items.splice(dragFrom, 1);
    if (to > dragFrom) to -= 1;
    items.splice(to, 0, moved);
  }
  dragFrom = -1;
  render();
});
list.addEventListener('dragend', () => { dragFrom = -1; $$('.is-dragging, .is-drop-before, .is-drop-after', list).forEach((n) => n.classList.remove('is-dragging', 'is-drop-before', 'is-drop-after')); });

$('[data-sort]', root).addEventListener('click', () => { items.sort((a, b) => a.file.name.localeCompare(b.file.name, undefined, { numeric: true })); render(); });
$('[data-reverse]', root).addEventListener('click', () => { items.reverse(); render(); });
$('[data-clear]', root).addEventListener('click', () => { items = []; result.hidden = true; render(); });

// Images as PDF pages: on an A4 page with a margin, or the page the size of the image
async function imageBytes(it) {
  if (it.file.type === 'image/jpeg') return { data: it.buf, jpg: true };
  if (it.file.type === 'image/png') return { data: it.buf, jpg: false };
  const { img, w, h } = await loadImage(it.file);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(img, 0, 0);
  return { data: await (await encode(c, 'image/png')).arrayBuffer(), jpg: false };
}

goBtn.addEventListener('click', async () => {
  goBtn.disabled = true;
  result.hidden = true;
  try {
    const { PDFDocument } = await getLib();
    const out = await PDFDocument.create();
    let i = 0;
    for (const it of items) {
      i += 1;
      goBtn.textContent = `Adding file ${i} of ${items.length}…`;
      if (it.kind === 'pdf') {
        const src = await PDFDocument.load(it.buf, { ignoreEncryption: true });
        const pages = await out.copyPages(src, picked(it));
        pages.forEach((p) => out.addPage(p));
      } else {
        const { data, jpg } = await imageBytes(it);
        const pic = jpg ? await out.embedJpg(data) : await out.embedPng(data);
        if (sizeSel.value === 'image') {
          const w = pic.width * 0.75;
          const h = pic.height * 0.75;
          out.addPage([w, h]).drawImage(pic, { x: 0, y: 0, width: w, height: h });
        } else {
          const land = pic.width > pic.height;
          const [pw, ph] = land ? [841.89, 595.28] : [595.28, 841.89];
          const m = 28;
          const s = Math.min((pw - m * 2) / pic.width, (ph - m * 2) / pic.height, 1.5);
          const w = pic.width * s;
          const h = pic.height * s;
          out.addPage([pw, ph]).drawImage(pic, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
      }
    }
    const name = (nameIn.value.trim() || 'merged').replace(/\.pdf$/i, '').replace(/[\\/:*?"<>|]+/g, '-');
    out.setTitle(name);
    out.setCreator('Merge PDF, a free tool by Md Asraful Hoque');
    goBtn.textContent = 'Saving…';
    const saved = await out.save();
    lastBlob = new Blob([saved], { type: 'application/pdf' });
    download(lastBlob, `${name}.pdf`);
    const n = out.getPageCount();
    $('[data-result-text]', root).innerHTML = `<b>${name}.pdf</b> · ${n} page${n === 1 ? '' : 's'} · ${bytes(lastBlob.size)}`;
    result.hidden = false;
    if (scene) scene.done(n);
  } catch (e) {
    toast('The merge stopped. One of the files may be damaged or locked. Remove it and try again.');
  }
  render();
});
$('[data-again]', root).addEventListener('click', () => {
  if (!lastBlob) return;
  const name = (nameIn.value.trim() || 'merged').replace(/\.pdf$/i, '');
  download(lastBlob, `${name}.pdf`);
});

render();
mountScene($('[data-stage]'), () => import('../scenes/stack.js'), (s) => { scene = s; render(); });
reveals();
