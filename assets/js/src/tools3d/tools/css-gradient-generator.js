// CSS gradient generator: linear, radial or conic, 2 to 5 colour stops, an
// angle, presets and random; copy the CSS. The 3D card is painted with it.
import { $, $$, copyText, reveals, mountScene, link } from '../core/ui.js';

const root = $('[data-grad]');
const stopsBox = $('[data-stops]', root);
const preview = $('[data-preview]', root);
let scene = null;
let type = 'linear';
let angle = 135;
let stops = [['#4d6bff', 0], ['#a35bff', 55], ['#ff4f7b', 100]];
const PRESETS = [
  [['#4d6bff', 0], ['#a35bff', 55], ['#ff4f7b', 100]], [['#ff9a6b', 0], ['#ffd29a', 100]], [['#17c3a2', 0], ['#2f5bff', 100]],
  [['#0f2027', 0], ['#203a43', 50], ['#2c5364', 100]], [['#f4f2ee', 0], ['#d9d6cf', 100]], [['#ff512f', 0], ['#dd2476', 100]],
  [['#006a4e', 0], ['#006a4e', 60], ['#f42a41', 60], ['#f42a41', 100]], [['#fceabb', 0], ['#f8b500', 100]],
];

const css = () => {
  const list = stops.map(([c, p]) => `${c} ${p}%`).join(', ');
  if (type === 'radial') return `radial-gradient(circle, ${list})`;
  if (type === 'conic') return `conic-gradient(from ${angle}deg, ${list})`;
  return `linear-gradient(${angle}deg, ${list})`;
};
function drawFace(x, w, h) {
  let g;
  if (type === 'radial') g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2);
  else if (type === 'conic') g = x.createConicGradient(((angle - 90) * Math.PI) / 180, w / 2, h / 2);
  else {
    // CSS angles: 0deg points up, 90deg to the right; the line spans the box corners
    const a = ((angle - 90) * Math.PI) / 180;
    const len = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a));
    const dx = (Math.cos(a) * len) / 2;
    const dy = (Math.sin(a) * len) / 2;
    g = x.createLinearGradient(w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy);
  }
  stops.forEach(([c, p]) => g.addColorStop(Math.max(0, Math.min(1, p / 100)), c));
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
}
function renderStops() {
  stopsBox.innerHTML = stops.map(([c, p], i) => `<div class="t3-stop"><input type="color" value="${c}" data-c="${i}" aria-label="Colour ${i + 1}"><input type="range" min="0" max="100" value="${p}" data-p="${i}" aria-label="Position of colour ${i + 1}"><output>${p}%</output>${stops.length > 2 ? `<button type="button" class="t3-icon-btn" data-rm="${i}" aria-label="Remove colour ${i + 1}">×</button>` : ''}</div>`).join('');
}
function paint() {
  const c = css();
  preview.style.background = c;
  $('[data-css]', root).value = `background: ${stops[0][0]};\nbackground: ${c};`;
  $('[data-angle-out]', root).textContent = `${angle}°`;
  root.classList.toggle('is-radial', type === 'radial');
  link.set({ g: btoa(JSON.stringify([type, angle, stops])) });
  if (scene) scene.set({ draw: drawFace, shadow: { x: 0, y: 14, blur: 36, spread: 0, color: `${stops[stops.length - 1][0]}88` }, text: `<b>${type} ${type === 'radial' ? '' : `${angle}°`}</b><span>${stops.length} colours</span>` });
}
stopsBox.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.c) stops[+t.dataset.c][0] = t.value;
  if (t.dataset.p) { stops[+t.dataset.p][1] = +t.value; t.nextElementSibling.textContent = `${t.value}%`; }
  paint();
});
stopsBox.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { stops.splice(+b.dataset.rm, 1); renderStops(); paint(); } });
$('[data-add]', root).addEventListener('click', () => { if (stops.length < 5) { stops.push(['#ffffff', 100]); stops.sort((a, b) => a[1] - b[1]); renderStops(); paint(); } });
$$('[data-type]', root).forEach((b) => b.addEventListener('click', () => { type = b.dataset.type; $$('[data-type]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); paint(); }));
$('[data-angle]', root).addEventListener('input', (e) => { angle = +e.target.value; paint(); });
$('[data-presets]', root).innerHTML = PRESETS.map((p, i) => `<button type="button" data-pre="${i}" aria-label="Preset ${i + 1}" style="background:linear-gradient(135deg, ${p.map(([c, q]) => `${c} ${q}%`).join(', ')})"></button>`).join('');
$('[data-presets]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-pre]'); if (b) { stops = PRESETS[+b.dataset.pre].map((s) => [...s]); renderStops(); paint(); } });
$('[data-random]', root).addEventListener('click', () => {
  const rnd = () => `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0')}`;
  stops = [[rnd(), 0], [rnd(), 100]];
  angle = Math.floor(Math.random() * 8) * 45;
  $('[data-angle]', root).value = angle;
  renderStops();
  paint();
});
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-css]', root).value, e.currentTarget));
try { const g = link.get('g'); if (g) { const [t, a, s] = JSON.parse(atob(g)); type = t; angle = a; stops = s; $('[data-angle]', root).value = a; } } catch (e) { /* keep the default */ }
$$('[data-type]', root).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.type === type)));
renderStops();
paint();
mountScene($('[data-stage]'), () => import('../scenes/card.js'), (s) => { scene = s; paint(); });
reveals();
