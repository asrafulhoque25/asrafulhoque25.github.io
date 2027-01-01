// Cron expression generator and explainer: build a schedule or paste one, read
// it in plain English and see the next run times. The 3D clock and calendar
// show the next run.
import { $, $$, copyText, reveals, mountScene, link } from '../core/ui.js';

const root = $('[data-cron]');
const input = $('#cr-in', root);
let scene = null;
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DOW = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MACROS = { '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *', '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *' };

// One field into a sorted list of allowed values
function field(text, min, max, names) {
  const out = new Set();
  for (const part of text.toUpperCase().split(',')) {
    let [range, step] = part.split('/');
    step = step === undefined ? 1 : +step;
    if (!step || step < 1) throw new Error(`bad step in “${part}”`);
    let a = min; let b = max;
    const val = (v) => { const i = names ? names.indexOf(v) : -1; const n = i >= 0 ? i + (min === 1 ? 1 : 0) : +v; if (!Number.isInteger(n) || n < min || n > max + (names === DOW ? 1 : 0)) throw new Error(`“${v}” is out of range`); return n; };
    if (range !== '*' && range !== '?') { const [x, y] = range.split('-'); a = val(x); b = y === undefined ? (step > 1 ? max : a) : val(y); }
    for (let v = a; v <= b; v += step) out.add(names === DOW && v === 7 ? 0 : v);
  }
  return [...out].sort((p, q) => p - q);
}
function parse(expr) {
  const e = MACROS[expr.trim().toLowerCase()] || expr.trim();
  const f = e.split(/\s+/);
  if (f.length !== 5) throw new Error('A cron expression has five parts: minute, hour, day of month, month, day of week.');
  return { raw: f, min: field(f[0], 0, 59), hour: field(f[1], 0, 23), dom: field(f[2], 1, 31), mon: field(f[3], 1, 12, MON), dow: field(f[4], 0, 6, DOW) };
}
const list = (arr, fmt) => (arr.length <= 1 ? fmt(arr[0]) : `${arr.slice(0, -1).map(fmt).join(', ')} and ${fmt(arr[arr.length - 1])}`);
const pad = (n) => String(n).padStart(2, '0');
function explain(c) {
  const [fm, fh, fd, fmo, fw] = c.raw;
  let time;
  if (fm === '*' && fh === '*') time = 'Every minute';
  else if (fh === '*' && /^\*\/\d+$/.test(fm)) time = `Every ${fm.split('/')[1]} minutes`;
  else if (fh === '*') time = `At minute ${list(c.min, String)} of every hour`;
  else if (/^\*\/\d+$/.test(fh) && c.min.length === 1) time = `At minute ${c.min[0]} of every ${fh.split('/')[1]} hours`;
  else if (c.min.length === 1 && c.hour.length <= 6) time = `At ${list(c.hour, (h) => `${pad(h)}:${pad(c.min[0])}`)}`;
  else time = `At minute ${list(c.min, String)} past hour ${list(c.hour, String)}`;
  const parts = [time];
  if (fd !== '*' && fd !== '?') parts.push(`on day ${list(c.dom, String)} of the month`);
  if (fw !== '*' && fw !== '?') parts.push(`${fd !== '*' && fd !== '?' ? 'or ' : ''}on ${list(c.dow, (d) => DAYN[d])}`);
  if (fmo !== '*') parts.push(`in ${list(c.mon, (m) => MONN[m - 1])}`);
  return `${parts.join(', ')}.`;
}
// Next run times, checking minute by minute but skipping whole days and hours
function next(c, from, n) {
  const out = [];
  const d = new Date(from.getTime());
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() + 1);
  const domAll = c.raw[2] === '*' || c.raw[2] === '?';
  const dowAll = c.raw[4] === '*' || c.raw[4] === '?';
  const dayOk = (x) => { const a = c.dom.includes(x.getDate()); const b = c.dow.includes(x.getDay()); return domAll && dowAll ? true : domAll ? b : dowAll ? a : a || b; };
  for (let guard = 0; out.length < n && guard < 200000; guard++) {
    if (!c.mon.includes(d.getMonth() + 1)) { d.setMonth(d.getMonth() + 1, 1); d.setHours(0, 0); continue; }
    if (!dayOk(d)) { d.setDate(d.getDate() + 1); d.setHours(0, 0); continue; }
    if (!c.hour.includes(d.getHours())) { d.setHours(d.getHours() + 1, 0); continue; }
    if (!c.min.includes(d.getMinutes())) { d.setMinutes(d.getMinutes() + 1); continue; }
    out.push(new Date(d.getTime()));
    d.setMinutes(d.getMinutes() + 1);
  }
  return out;
}
function run() {
  const err = $('[data-err]', root);
  try {
    const c = parse(input.value);
    err.hidden = true;
    $('[data-say]', root).textContent = explain(c);
    const runs = next(c, new Date(), 6);
    $('[data-next]', root).innerHTML = runs.map((r) => `<li><b>${r.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</b><span>${pad(r.getHours())}:${pad(r.getMinutes())}</span></li>`).join('') || '<li>No run in the next few years.</li>';
    link.set({ c: input.value });
    if (scene && runs[0]) { const r = runs[0]; scene.set({ y: r.getFullYear(), mo: r.getMonth(), d: r.getDate(), wd: r.getDay(), h: r.getHours(), mi: r.getMinutes(), s: 0, ms: r.getTime() }, `<b>Next: ${pad(r.getHours())}:${pad(r.getMinutes())}</b><span>${r.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</span>`); }
  } catch (e) {
    err.hidden = false;
    err.textContent = e.message;
  }
  const f = input.value.trim().split(/\s+/);
  $$('[data-part]', root).forEach((inp, i) => { if (document.activeElement !== inp) inp.value = f[i] ?? ''; });
}
input.addEventListener('input', run);
$$('[data-part]', root).forEach((inp) => inp.addEventListener('input', () => { input.value = $$('[data-part]', root).map((x) => x.value.trim() || '*').join(' '); run(); }));
$$('[data-ex]', root).forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.ex; run(); }));
$('[data-copy]', root).addEventListener('click', (e) => copyText(input.value, e.currentTarget));
if (link.get('c')) input.value = link.get('c');
run();
mountScene($('[data-stage]'), () => import('../scenes/clock.js'), (s) => { scene = s; run(); });
reveals();
