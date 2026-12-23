/* Shopify / e-commerce profit margin calculator. Runs in the browser. */
(function () {
  'use strict';
  const app = document.getElementById('profit-app');
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const ids = ['p-price', 'p-cost', 'p-ship', 'p-pct', 'p-fixed', 'p-app', 'p-ads', 'p-other', 'p-units', 'p-target'];
  const num = (id) => { const v = parseFloat(String($(id).value).replace(/,/g, '')); return isFinite(v) ? v : 0; };

  function fmt(n) {
    const cur = $('p-cur').value;
    const sign = n < 0 ? '−' : '';
    const v = Math.abs(n);
    return sign + cur + v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  const pct = (n) => (isFinite(n) ? (n * 100).toFixed(1) + '%' : '—');

  function calc() {
    const price = num('p-price');
    const cost = num('p-cost'), ship = num('p-ship'), feePct = num('p-pct') / 100, feeFixed = num('p-fixed');
    const appPct = num('p-app') / 100, ads = num('p-ads'), other = num('p-other');
    const units = Math.max(0, Math.round(num('p-units')));
    const target = num('p-target') / 100;

    const fees = price * (feePct + appPct) + feeFixed;
    const beforeAds = price - cost - ship - fees - other;      // what an order leaves before advertising
    const profit = beforeAds - ads;
    const margin = price > 0 ? profit / price : NaN;
    const markup = cost > 0 ? (price - cost) / cost : NaN;
    const roas = beforeAds > 0 ? price / beforeAds : NaN;      // ad spend can't exceed beforeAds
    const denom = 1 - feePct - appPct - target;
    const priceForTarget = denom > 0 ? (cost + ship + feeFixed + other + ads) / denom : NaN;

    const set = (id, txt, cls) => { const el = $(id); el.textContent = txt; el.parentElement.className = 'stat' + (cls ? ' stat--' + cls : ''); };
    set('r-profit', fmt(profit), profit > 0 ? 'ok' : profit < 0 ? 'bad' : '');
    set('r-margin', pct(margin), !isFinite(margin) ? '' : margin >= 0.2 ? 'ok' : margin > 0 ? 'warn' : 'bad');
    set('r-markup', pct(markup));
    set('r-month', fmt(profit * units), profit > 0 ? 'ok' : profit < 0 ? 'bad' : '');

    const lines = [];
    lines.push(`<li><span>Payment and app fees</span><b>${fmt(fees)}</b></li>`);
    lines.push(`<li><span>Left per order before ads</span><b>${fmt(beforeAds)}</b></li>`);
    lines.push(`<li><span>Break-even ad cost per order</span><b>${beforeAds > 0 ? fmt(beforeAds) : '—'}</b></li>`);
    lines.push(`<li><span>Break-even ROAS</span><b>${isFinite(roas) ? roas.toFixed(2) + '×' : '—'}</b></li>`);
    lines.push(`<li><span>Price for a ${(target * 100).toFixed(0)}% margin</span><b>${isFinite(priceForTarget) && priceForTarget > 0 ? fmt(priceForTarget) : '—'}</b></li>`);
    $('p-breakdown').innerHTML = lines.join('');

    let msg;
    if (!price) msg = 'Enter a selling price to start.';
    else if (beforeAds <= 0) msg = 'This product loses money on every order even before advertising. Raise the price or lower the costs.';
    else if (profit < 0) msg = `Advertising costs more than the order earns. Keep ad cost under ${fmt(beforeAds)} per order (a ROAS above ${roas.toFixed(2)}×).`;
    else if (margin < 0.1) msg = 'Profitable, but the margin is thin. One discount or a refund can wipe it out.';
    else msg = `Each order makes ${fmt(profit)}. Your ads stay profitable while ROAS is above ${roas.toFixed(2)}×.`;
    $('p-msg').textContent = msg;
  }

  ids.forEach((id) => $(id).addEventListener('input', calc));
  $('p-cur').addEventListener('change', calc);
  calc();
})();
