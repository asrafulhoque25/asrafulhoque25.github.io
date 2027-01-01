// Time zone helpers built on Intl: parts of a moment in a zone, the zone's UTC
// offset at that moment, and the moment for a wall-clock time in a zone.
const cache = new Map();
function fmtFor(tz) {
  if (!cache.has(tz)) {
    cache.set(tz, new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' }));
  }
  return cache.get(tz);
}
export function partsIn(ms, tz) {
  const o = {};
  fmtFor(tz).formatToParts(new Date(ms)).forEach((p) => { o[p.type] = p.value; });
  return { y: +o.year, mo: +o.month - 1, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, wd: o.weekday };
}
// Minutes east of UTC
export function offsetAt(ms, tz) {
  const p = partsIn(ms, tz);
  const asUtc = Date.UTC(p.y, p.mo, p.d, p.h, p.mi, p.s);
  return Math.round((asUtc - Math.floor(ms / 1000) * 1000) / 60000);
}
export function zonedToMs(y, mo, d, h, mi, tz) {
  let guess = Date.UTC(y, mo, d, h, mi);
  for (let i = 0; i < 3; i++) guess = Date.UTC(y, mo, d, h, mi) - offsetAt(guess, tz) * 60000;
  return guess;
}
export const offsetText = (min) => `UTC${min >= 0 ? '+' : '−'}${String(Math.floor(Math.abs(min) / 60)).padStart(2, '0')}:${String(Math.abs(min) % 60).padStart(2, '0')}`;
export const cityOf = (tz) => tz.split('/').pop().replace(/_/g, ' ');
