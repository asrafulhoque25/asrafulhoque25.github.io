// Time zone converter: a time in one city shown in another, the difference in
// hours, the working hours both share, and the time in other big cities.
// Two 3D wall clocks show both times, light by day and dark at night.
import { $, $$, reveals, mountScene, copyText, link } from '../core/ui.js';
import { partsIn, offsetAt, zonedToMs, offsetText, cityOf } from '../core/tz.js';

const root = $('[data-tz]');
const dt = $('#tz-dt', root);
const fromSel = $('[data-from]', root);
const toSel = $('[data-to]', root);
const here = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const POPULAR = ['Asia/Dhaka', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Riyadh', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Chicago',
  'America/Los_Angeles', 'America/Toronto', 'Australia/Sydney', 'Asia/Tokyo', 'Asia/Singapore', 'Asia/Kuala_Lumpur', 'Asia/Karachi', 'UTC'];
let zones = [];
try { zones = Intl.supportedValuesOf('timeZone'); } catch (e) { zones = POPULAR; }
if (!zones.includes('UTC')) zones = ['UTC', ...zones];
if (!zones.includes(here)) zones.unshift(here);
const opts = `<optgroup label="Popular">${POPULAR.map((z) => `<option value="${z}">${cityOf(z)}</option>`).join('')}</optgroup><optgroup label="All time zones">${zones.map((z) => `<option value="${z}">${z.replace(/_/g, ' ')}</option>`).join('')}</optgroup>`;
fromSel.innerHTML = opts;
toSel.innerHTML = opts;
fromSel.value = link.get('from') || here;
toSel.value = link.get('to') || (here === 'America/New_York' ? 'Asia/Dhaka' : 'America/New_York');
let scene = null;
let ms = Date.now();

const pad = (n) => String(n).padStart(2, '0');
const clock = (p) => { const h12 = p.h % 12 || 12; return `${h12}:${pad(p.mi)} ${p.h < 12 ? 'AM' : 'PM'}`; };
const dateText = (p) => new Date(Date.UTC(p.y, p.mo, p.d)).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const isNight = (p) => p.h < 6 || p.h >= 18;

function setInputToMs() {
  const p = partsIn(ms, fromSel.value);
  dt.value = `${p.y}-${pad(p.mo + 1)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}`;
}
function readInput() {
  const m = dt.value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (m) ms = zonedToMs(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], fromSel.value);
}

function paint() {
  const a = partsIn(ms, fromSel.value);
  const b = partsIn(ms, toSel.value);
  const oa = offsetAt(ms, fromSel.value);
  const ob = offsetAt(ms, toSel.value);
  const diff = (ob - oa) / 60;
  const ca = cityOf(fromSel.value);
  const cb = cityOf(toSel.value);
  const dayShift = Date.UTC(b.y, b.mo, b.d) - Date.UTC(a.y, a.mo, a.d);
  $('[data-big]', root).textContent = clock(b);
  $('[data-big-date]', root).textContent = `${dateText(b)} in ${cb}${dayShift > 0 ? ' (next day)' : dayShift < 0 ? ' (day before)' : ''}`;
  const hrs = Math.abs(diff);
  const hText = `${Number.isInteger(hrs) ? hrs : hrs.toFixed(2).replace(/0$/, '')} hour${hrs === 1 ? '' : 's'}`;
  $('[data-diff]', root).textContent = diff === 0 ? `${cb} and ${ca} are on the same time right now.` : `${cb} is ${hText} ${diff > 0 ? 'ahead of' : 'behind'} ${ca} (${offsetText(ob)} vs ${offsetText(oa)}).`;
  $('[data-answer]', root).textContent = `${clock(a)} ${dateText(a)} in ${ca} = ${clock(b)} ${dateText(b)} in ${cb}`;
  overlap(oa, ob, ca, cb);
  others();
  link.set({ from: fromSel.value, to: toSel.value });
  if (scene) {
    scene.set([
      { h: a.h, mi: a.mi, s: a.s, city: ca, line: `${a.wd} ${a.d} · ${offsetText(oa)}`, night: isNight(a) },
      { h: b.h, mi: b.mi, s: b.s, city: cb, line: `${b.wd} ${b.d} · ${offsetText(ob)}`, night: isNight(b) },
    ], `<b>${clock(b)}</b><span>in ${cb}</span>`);
  }
}

// 24 hour blocks for each city, with 9 am to 6 pm marked, and the shared hours
function overlap(oa, ob, ca, cb) {
  const diff = (ob - oa) / 60;
  const rowA = [];
  const rowB = [];
  const both = [];
  for (let h = 0; h < 24; h++) {
    const hb = (((h + diff) % 24) + 24) % 24;
    const wa = h >= 9 && h < 18;
    const wb = hb >= 9 && hb < 18;
    rowA.push(`<i class="${wa ? 'is-work' : ''}${wa && wb ? ' is-both' : ''}" title="${pad(h)}:00">${h % 3 === 0 ? h : ''}</i>`);
    rowB.push(`<i class="${wb ? 'is-work' : ''}${wa && wb ? ' is-both' : ''}" title="${pad(Math.floor(hb))}:${pad(Math.round((hb % 1) * 60))}">${h % 3 === 0 ? Math.floor(hb) : ''}</i>`);
    if (wa && wb) both.push(h);
  }
  $('[data-rows]', root).innerHTML = `<div><span>${ca}</span><p>${rowA.join('')}</p></div><div><span>${cb}</span><p>${rowB.join('')}</p></div>`;
  $('[data-both]', root).textContent = both.length
    ? `Both are in working hours (9 am to 6 pm) for ${both.length} hour${both.length > 1 ? 's' : ''}: ${pad(both[0])}:00 to ${pad(both[both.length - 1] + 1)}:00 in ${ca}.`
    : `No working hours in common. Try early morning in one city and evening in the other.`;
}

function others() {
  const picks = POPULAR.filter((z) => z !== fromSel.value && z !== toSel.value).slice(0, 8);
  $('[data-others]', root).innerHTML = picks.map((z) => {
    const p = partsIn(ms, z);
    return `<li><button type="button" data-pick="${z}"><b>${clock(p)}</b><span>${cityOf(z)} · ${p.wd}</span></button></li>`;
  }).join('');
}

dt.addEventListener('input', () => { readInput(); paint(); });
fromSel.addEventListener('change', () => { setInputToMs(); paint(); });
toSel.addEventListener('change', paint);
$('[data-now]', root).addEventListener('click', () => { ms = Date.now(); setInputToMs(); paint(); });
$('[data-swap]', root).addEventListener('click', () => { const f = fromSel.value; fromSel.value = toSel.value; toSel.value = f; setInputToMs(); paint(); });
$('[data-others]', root).addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) { toSel.value = b.dataset.pick; paint(); } });
$('[data-copy]', root).addEventListener('click', (e) => copyText($('[data-answer]', root).textContent, e.currentTarget));
$$('[data-plus]', root).forEach((b) => b.addEventListener('click', () => { ms += +b.dataset.plus * 3600000; setInputToMs(); paint(); }));
setInputToMs();
paint();
mountScene($('[data-stage]'), () => import('../scenes/worldclock.js'), (s) => { scene = s; paint(); });
reveals();
