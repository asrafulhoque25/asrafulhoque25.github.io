// CSS box-shadow generator: offset, blur, spread, colour, opacity and inset,
// with presets and a live preview. The 3D card lifts and casts the shadow.
import { $, $$, copyText, reveals, mountScene } from '../core/ui.js';

const root = $('[data-shadow]');
const box = $('[data-box]', root);
let scene = null;
const v = { x: 0, y: 12, blur: 32, spread: -6, color: '#0b1a4a', alpha: 35, inset: false, radius: 18 };
const PRESETS = {
  soft: { x: 0, y: 12, blur: 32, spread: -6, alpha: 35 }, medium: { x: 0, y: 8, blur: 20, spread: 0, alpha: 30 },
  hard: { x: 8, y: 8, blur: 0, spread: 0, alpha: 100 }, lifted: { x: 0, y: 30, blur: 60, spread: -12, alpha: 45 }, glow: { x: 0, y: 0, blur: 40, spread: 4, alpha: 60, color: '#4d6bff' },
};
const rgba = () => {
  const n = parseInt(v.color.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${(v.alpha / 100).toFixed(2)})`;
};
const css = () => `${v.inset ? 'inset ' : ''}${v.x}px ${v.y}px ${v.blur}px ${v.spread}px ${rgba()}`;
function paint() {
  const c = css();
  box.style.boxShadow = c;
  box.style.borderRadius = `${v.radius}px`;
  $('[data-css]', root).value = `box-shadow: ${c};\nborder-radius: ${v.radius}px;`;
  $('[data-tw]', root).value = `shadow-[${c.replace(/, /g, ',').replace(/ /g, '_')}]`;
  $$('[data-k]', root).forEach((inp) => { const o = inp.parentElement.querySelector('output'); if (o) o.textContent = `${v[inp.dataset.k]}${inp.dataset.k === 'alpha' ? '%' : 'px'}`; });
  if (scene) {
    scene.set({
      draw: (x, w, h) => { x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, w, h); x.fillStyle = '#15171f'; x.font = '800 64px Inter, system-ui, sans-serif'; x.fillText('Card', 70, 140); x.fillStyle = '#c9ccd6'; [230, 300, 370].forEach((y, i) => x.fillRect(70, y, w - 140 - i * 160, 28)); x.fillStyle = '#4d6bff'; x.fillRect(70, h - 160, 260, 80); },
      shadow: v.inset ? { x: 0, y: 2, blur: 6, spread: 0, color: 'rgba(0,0,0,.2)' } : { x: v.x, y: v.y, blur: v.blur, spread: v.spread, color: rgba() },
      text: `<b>${v.x}, ${v.y}, ${v.blur}px</b><span>${v.inset ? 'inset · ' : ''}${v.alpha}% opacity</span>`,
    });
  }
}
$$('[data-k]', root).forEach((inp) => {
  inp.value = v[inp.dataset.k];
  inp.addEventListener('input', () => { v[inp.dataset.k] = inp.type === 'color' ? inp.value : +inp.value; paint(); });
});
$('[data-inset]', root).addEventListener('change', (e) => { v.inset = e.target.checked; paint(); });
$$('[data-pre]', root).forEach((b) => b.addEventListener('click', () => {
  Object.assign(v, { color: '#0b1a4a' }, PRESETS[b.dataset.pre]);
  $$('[data-k]', root).forEach((inp) => { inp.value = v[inp.dataset.k]; });
  paint();
}));
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-css]', root).value, e.currentTarget));
$('[data-copy-tw]', root).addEventListener('click', (e) => copyText($('[data-tw]', root).value, e.currentTarget));
paint();
mountScene($('[data-stage]'), () => import('../scenes/card.js'), (s) => { scene = s; paint(); });
reveals();
