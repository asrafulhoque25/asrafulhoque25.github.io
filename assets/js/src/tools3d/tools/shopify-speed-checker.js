// Shopify speed checker page. The checking is the tested classic script
// (/assets/js/tools/shopify-speed.js) that calls the Lab back end and fills
// #ssc-out; this module reads the result and drives the 3D gauge: the number of
// apps and outside services, green up to 8, amber to 15, red beyond.
import { $, $$, reveals, mountScene } from '../core/ui.js';

const out = $('#ssc-out');
let scene = null;
let first = true;
let lastColor = '';
let subText = '';

function read() {
  if (!scene) return;
  const stats = $$('.stat', out).map((s) => ({ n: parseFloat(s.querySelector('b')?.textContent) || 0, k: s.querySelector('span')?.textContent.trim() }));
  const host = $('.ssc-host strong', out)?.textContent.trim();
  const loading = $('.ssc-loading', out);
  const get = (k) => (stats.find((s) => s.k === k) || {}).n || 0;
  const apps = stats.length ? get('Apps and services') : 0;
  const tags = stats.length ? get('Script tags') : 0;
  const color = !stats.length ? '#8ea2ff' : apps >= 15 || tags ? '#ff4f7b' : apps >= 8 ? '#ffb01f' : '#3ddc97';
  subText = !stats.length ? (loading ? 'checking…' : 'type your store') : `${tags} script tag${tags === 1 ? '' : 's'}`;
  const cfg = first || color !== lastColor ? { a: 'apps', b: '', k: 0, title: 'APPS AND SERVICES', accent: color, ranges: [30, 60], zones: [[0, 8, '#3ddc97'], [8, 15, '#ffb01f'], [15, 60, '#ff4f7b']], sub: () => subText } : undefined;
  first = false; lastColor = color;
  const text = stats.length ? `<b>${host || 'Your store'}</b><span>${apps} apps · ${tags} script tag${tags === 1 ? '' : 's'}</span>` : loading ? '<b>Checking…</b><span>reading the home page</span>' : '<b>Shopify speed</b><span>type your store address</span>';
  scene.set(apps, text, cfg);
}
new MutationObserver(() => requestAnimationFrame(read)).observe(out, { childList: true, subtree: true });
mountScene($('[data-stage]'), () => import('../scenes/gauge.js'), (s) => { scene = s; first = true; read(); });
reveals();
