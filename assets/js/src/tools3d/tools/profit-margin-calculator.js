// Profit margin calculator for Shopify and other online stores: profit per
// order, margin, markup, break-even ROAS and the price for a target margin.
// In 3D a gauge shows the margin, with red, amber and green zones.
import { $, $$, reveals, mountScene, link } from '../core/ui.js';

const root = $('[data-profit]');
let scene = null;
let first = true;
let lastColor = '';
let subText = '';
const KEYS = ['price', 'cost', 'ship', 'pct', 'fixed', 'app', 'ads', 'other', 'units', 'target'];
const num = (k) => { const v = parseFloat(String($(`[data-k="${k}"]`, root).value).replace(/,/g, '')); return Number.isFinite(v) ? v : 0; };
const cur = () => $('[data-cur]', root).value;
const money = (n) => `${n < 0 ? '−' : ''}${cur()}${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (n) => (Number.isFinite(n) ? `${(n * 100).toFixed(1)}%` : '—');

function calc() {
  const price = num('price'); const cost = num('cost'); const ship = num('ship');
  const feePct = num('pct') / 100; const feeFixed = num('fixed'); const appPct = num('app') / 100;
  const ads = num('ads'); const other = num('other');
  const units = Math.max(0, Math.round(num('units'))); const target = num('target') / 100;
  const fees = price * (feePct + appPct) + feeFixed;
  const beforeAds = price - cost - ship - fees - other; // what an order leaves before advertising
  const profit = beforeAds - ads;
  const margin = price > 0 ? profit / price : NaN;
  const markup = cost > 0 ? (price - cost) / cost : NaN;
  const roas = beforeAds > 0 ? price / beforeAds : NaN; // ad cost per order cannot pass beforeAds
  const denom = 1 - feePct - appPct - target;
  const priceFor = denom > 0 ? (cost + ship + feeFixed + other + ads) / denom : NaN;

  const put = (k, txt, cls) => { const el = $(`[data-r="${k}"]`, root); el.textContent = txt; el.parentElement.dataset.tone = cls || ''; };
  put('profit', money(profit), profit > 0 ? 'ok' : profit < 0 ? 'bad' : '');
  put('margin', pct(margin), !Number.isFinite(margin) ? '' : margin >= 0.2 ? 'ok' : margin > 0 ? 'warn' : 'bad');
  put('markup', pct(markup));
  put('month', money(profit * units), profit > 0 ? 'ok' : profit < 0 ? 'bad' : '');

  // Where each order's money goes
  const parts = [['Product', cost, '#8ea2ff'], ['Shipping', ship, '#5b74ff'], ['Fees', fees, '#a78bfa'], ['Other', other, '#c4b5fd'], ['Ads', ads, '#ffb01f'], [profit >= 0 ? 'Profit' : 'Loss', Math.abs(profit), profit >= 0 ? '#3ddc97' : '#ff4f7b']];
  const total = parts.reduce((a, p) => a + p[1], 0) || 1;
  $('[data-split]', root).innerHTML = parts.filter((p) => p[1] > 0).map(([n, v, c]) => `<span style="--w:${(v / total) * 100}%;--c:${c}" title="${n}: ${money(v)}"><b>${n}</b><small>${money(v)}</small></span>`).join('');

  $('[data-breakdown]', root).innerHTML = [
    ['Payment and app fees', money(fees)],
    ['Left per order before ads', money(beforeAds)],
    ['Most you can spend on ads per order', beforeAds > 0 ? money(beforeAds) : '—'],
    ['Break-even ROAS', Number.isFinite(roas) ? `${roas.toFixed(2)}×` : '—'],
    [`Price for a ${(target * 100).toFixed(0)}% margin`, Number.isFinite(priceFor) && priceFor > 0 ? money(priceFor) : '—'],
  ].map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('');

  let msg;
  if (!price) msg = 'Type a selling price to start.';
  else if (beforeAds <= 0) msg = 'This product loses money on every order even before ads. Raise the price or cut costs.';
  else if (profit < 0) msg = `Ads cost more than the order earns. Keep ad cost under ${money(beforeAds)} per order (ROAS above ${roas.toFixed(2)}×).`;
  else if (margin < 0.1) msg = 'Profitable, but the margin is thin. One discount or refund can wipe it out.';
  else msg = `Each order makes ${money(profit)}. Ads stay profitable while ROAS is above ${roas.toFixed(2)}×.`;
  $('[data-msg]', root).textContent = msg;

  if (scene) {
    const m = Number.isFinite(margin) ? margin * 100 : 0;
    const color = m >= 20 ? '#3ddc97' : m > 0 ? '#ffb01f' : '#ff4f7b';
    subText = `${money(profit)} per order`;
    const cfg = first || color !== lastColor ? { a: '%', b: '', k: 0, title: 'MARGIN', accent: color, ranges: [50, 100], zones: [[0, 10, '#ff4f7b'], [10, 20, '#ffb01f'], [20, 100, '#3ddc97']], sub: () => subText } : undefined;
    first = false; lastColor = color;
    scene.set(Math.max(0, m), `<b>${pct(margin)} margin</b><span>${money(profit)} per order · ${money(profit * units)} a month</span>`, cfg);
  }
  link.set(Object.fromEntries(KEYS.map((k) => [k, $(`[data-k="${k}"]`, root).value || null])));
}
$$('[data-k]', root).forEach((el) => el.addEventListener('input', calc));
$('[data-cur]', root).addEventListener('change', () => { $$('[data-cur-sym]', root).forEach((s) => { s.textContent = cur(); }); first = true; calc(); });
$$('[data-fee]', root).forEach((b) => b.addEventListener('click', () => { const [p, f] = b.dataset.fee.split(','); $('[data-k="pct"]', root).value = p; $('[data-k="fixed"]', root).value = f; calc(); }));
KEYS.forEach((k) => { const v = link.get(k); if (v !== null && v !== '') $(`[data-k="${k}"]`, root).value = v; });
calc();
mountScene($('[data-stage]'), () => import('../scenes/gauge.js'), (s) => { scene = s; first = true; calc(); });
reveals();
