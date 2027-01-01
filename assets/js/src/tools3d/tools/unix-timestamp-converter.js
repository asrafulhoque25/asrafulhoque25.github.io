// Unix timestamp converter: the live time, timestamp to date in any time zone,
// and date to timestamp, with a 3D clock and calendar
import { $, $$, copyText, reveals, mountScene, link, parseNum } from '../core/ui.js';

const root = $('[data-ts]');
const input = $('#ts-in', root);
const unitEl = $('[data-unit]', root);
const out = $('[data-out]', root);
const nowEl = $('[data-now]', root);
const tzSel = $('[data-tz]', root);
const dtIn = $('[data-dt]', root);
const dtTz = $('[data-dt-tz]', root);
const dtOut = $('[data-dt-out]', root);
const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
let mode = 'auto'; // auto, s, ms
let scene = null;
let live = true;
let current = Date.now();

// Time zones: every zone the browser knows, local first
const zones = (Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : ['UTC', 'Europe/London', 'Europe/Berlin', 'Asia/Dhaka', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Tokyo', 'Australia/Sydney', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles']);
const opts = [`<option value="${localZone}">Your time zone (${localZone})</option>`, '<option value="UTC">UTC</option>', ...zones.filter((z) => z !== 'UTC' && z !== localZone).map((z) => `<option value="${z}">${z.replace(/_/g, ' ')}</option>`)].join('');
tzSel.innerHTML = opts;
dtTz.innerHTML = opts;

// Parts of an instant as seen in a time zone
function partsIn(ms, tz) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' });
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
  return { y: +p.year, mo: +p.month - 1, d: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second, ms: ((ms % 1000) + 1000) % 1000, wd };
}
// How far a zone is from UTC at an instant, in ms
function offsetAt(ms, tz) {
  const p = partsIn(ms, tz);
  return Date.UTC(p.y, p.mo, p.d, p.h, p.mi, p.s) - (ms - p.ms);
}
const pad = (n, l = 2) => String(n).padStart(l, '0');
function offsetText(off) {
  const m = Math.round(off / 60000);
  const sign = m < 0 ? '−' : '+';
  return `UTC${sign}${pad(Math.floor(Math.abs(m) / 60))}:${pad(Math.abs(m) % 60)}`;
}
function relative(ms) {
  const diff = ms - Date.now();
  const a = Math.abs(diff);
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const units = [['year', 31536e6], ['month', 2592e6], ['week', 6048e5], ['day', 864e5], ['hour', 36e5], ['minute', 6e4], ['second', 1e3]];
  for (const [u, size] of units) if (a >= size || u === 'second') return rtf.format(Math.round(diff / size), u);
  return '';
}
function weekNumber(p) {
  // ISO week: the week with the year's first Thursday is week 1
  const d = new Date(Date.UTC(p.y, p.mo, p.d));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - y0) / 864e5 + 1) / 7);
}

function readInput() {
  const raw = input.value.trim();
  const v = parseNum(raw);
  if (!Number.isFinite(v)) return NaN;
  let unit = mode;
  if (mode === 'auto') unit = Math.abs(v) >= 1e11 ? 'ms' : 's';
  unitEl.textContent = unit === 'ms' ? 'milliseconds' : 'seconds';
  return unit === 'ms' ? v : v * 1000;
}

function show(ms) {
  if (!Number.isFinite(ms) || Math.abs(ms) > 8.64e15) {
    out.innerHTML = '<li class="is-bad"><span>That is not a timestamp a date can show.</span></li>';
    return;
  }
  const tz = tzSel.value;
  const p = partsIn(ms, tz);
  const d = new Date(ms);
  const off = offsetAt(ms, tz);
  const iso = `${p.y}-${pad(p.mo + 1)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}:${pad(p.s)}${off === 0 ? 'Z' : offsetText(off).replace('UTC', '').replace('−', '-')}`;
  const long = new Intl.DateTimeFormat('en-GB', { timeZone: tz, dateStyle: 'full', timeStyle: 'long' }).format(d);
  const rows = [
    ['In the chosen zone', long],
    ['UTC', d.toUTCString()],
    ['ISO 8601', iso],
    ['Relative', relative(ms)],
    ['Seconds', String(Math.floor(ms / 1000))],
    ['Milliseconds', String(Math.round(ms))],
    ['Day of the year', `Day ${Math.floor((Date.UTC(p.y, p.mo, p.d) - Date.UTC(p.y, 0, 1)) / 864e5) + 1}, week ${weekNumber(p)}`],
    ['Offset', offsetText(off)],
  ];
  out.innerHTML = rows.map(([k, v], i) => `<li><span>${k}</span><b>${v}</b><button type="button" class="t3-icon-btn" data-copy-row="${i}" aria-label="Copy ${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg></button></li>`).join('');
  out._rows = rows;
  if (scene) scene.set(p, `<b>${pad(p.h)}:${pad(p.mi)}:${pad(p.s)}</b><span>${p.d} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][p.mo]} ${p.y}</span>`);
}

function fromInput() {
  live = false;
  $('[data-live]', root).setAttribute('aria-pressed', 'false');
  current = readInput();
  show(current);
  link.set({ t: input.value.trim() || null });
}

input.addEventListener('input', fromInput);
tzSel.addEventListener('change', () => show(current));
out.addEventListener('click', (e) => {
  const b = e.target.closest('[data-copy-row]');
  if (b) copyText(out._rows[+b.dataset.copyRow][1], b);
});
$$('[data-mode]', root).forEach((b) => b.addEventListener('click', () => {
  mode = b.dataset.mode;
  $$('[data-mode]', root).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  if (!live) fromInput();
}));
$('[data-live]', root).addEventListener('click', (e) => {
  live = !live;
  e.currentTarget.setAttribute('aria-pressed', String(live));
  if (live) link.set({ t: null });
});
$('[data-copy-now]', root).addEventListener('click', (e) => copyText(String(Math.floor(Date.now() / 1000)), e.currentTarget));
$('[data-use-now]', root).addEventListener('click', () => { input.value = String(Math.floor(Date.now() / 1000)); fromInput(); });

// Date and time to timestamp, read in the chosen zone
function fromDate() {
  if (!dtIn.value) { dtOut.textContent = 'Pick a date and time'; return; }
  const [date, time = '00:00'] = dtIn.value.split('T');
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi, s = 0] = time.split(':').map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi, s);
  let ms = guess - offsetAt(guess, dtTz.value);
  ms = guess - offsetAt(ms, dtTz.value); // second pass for daylight saving edges
  dtOut.textContent = `${Math.floor(ms / 1000)}`;
  dtOut.dataset.ms = String(ms);
}
dtIn.addEventListener('input', fromDate);
dtTz.addEventListener('change', fromDate);
$('[data-copy-dt]', root).addEventListener('click', (e) => copyText(dtOut.textContent, e.currentTarget));
$('[data-show-dt]', root).addEventListener('click', () => { if (dtOut.dataset.ms) { input.value = String(Math.floor(+dtOut.dataset.ms / 1000)); fromInput(); } });
{
  const p = partsIn(Date.now(), localZone);
  dtIn.value = `${p.y}-${pad(p.mo + 1)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}`;
  fromDate();
}

// The live clock ticks every second until someone types a timestamp
function tick() {
  const n = Date.now();
  nowEl.textContent = String(Math.floor(n / 1000));
  if (live) {
    current = n;
    if (document.activeElement !== input) input.value = String(Math.floor(n / 1000));
    show(n);
  }
}
const fromLink = link.get('t');
if (fromLink) { input.value = fromLink; fromInput(); }
tick();
setInterval(tick, 1000);

mountScene($('[data-stage]'), () => import('../scenes/clock.js'), (s) => { scene = s; show(current); });
reveals();
