// JWT decoder: split a JSON Web Token into its header, payload and signature,
// show the JSON, turn exp / iat / nbf into dates, and check an HS256 signature
// with a secret if you have it. Nothing leaves the browser.
import { $, copyText, reveals, mountScene } from '../core/ui.js';

const root = $('[data-jwt]');
const input = $('#jw-in', root);
let scene = null;
let parts = null;

const b64url = (s) => {
  let t = s.replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  const bin = atob(t);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const when = (sec) => new Date(sec * 1000).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'medium' });
function ago(sec) {
  const d = sec * 1000 - Date.now();
  const a = Math.abs(d) / 1000;
  const t = a < 90 ? `${Math.round(a)} seconds` : a < 5400 ? `${Math.round(a / 60)} minutes` : a < 172800 ? `${Math.round(a / 3600)} hours` : `${Math.round(a / 86400)} days`;
  return d >= 0 ? `in ${t}` : `${t} ago`;
}
const CLAIMS = { iss: 'Issuer', sub: 'Subject', aud: 'Audience', exp: 'Expires', nbf: 'Not before', iat: 'Issued at', jti: 'Token ID', name: 'Name', email: 'Email', role: 'Role', scope: 'Scope' };

function run() {
  const t = input.value.trim().replace(/^Bearer\s+/i, '');
  const err = $('[data-err]', root);
  const seg = t.split('.');
  parts = null;
  if (!t) { err.hidden = true; paint(null); return; }
  if (seg.length !== 3) { err.hidden = false; err.textContent = 'A JWT has three parts separated by dots: header.payload.signature.'; paint(null); return; }
  try {
    parts = { h: JSON.parse(b64url(seg[0])), p: JSON.parse(b64url(seg[1])), sig: seg[2], raw: seg };
    err.hidden = true;
  } catch (e) {
    err.hidden = false;
    err.textContent = 'The header or payload is not valid Base64URL JSON. Check that the whole token was copied.';
  }
  paint(parts);
  verify();
}
function paint(p) {
  $('[data-head]', root).textContent = p ? JSON.stringify(p.h, null, 2) : '';
  $('[data-body]', root).textContent = p ? JSON.stringify(p.p, null, 2) : '';
  const rows = p ? Object.entries(p.p).map(([k, v]) => {
    const time = ['exp', 'iat', 'nbf', 'auth_time'].includes(k) && typeof v === 'number';
    return `<tr><th>${esc(CLAIMS[k] || k)}<small>${esc(k)}</small></th><td>${time ? `${esc(when(v))} <em>(${ago(v)})</em>` : esc(typeof v === 'object' ? JSON.stringify(v) : v)}</td></tr>`;
  }).join('') : '';
  $('[data-claims]', root).innerHTML = rows ? `<table class="t3-kvtable"><tbody>${rows}</tbody></table>` : '';
  const status = $('[data-status]', root);
  let state = 'No token yet';
  let cls = '';
  if (p) {
    const now = Date.now() / 1000;
    if (typeof p.p.exp === 'number' && p.p.exp < now) { state = `Expired ${ago(p.p.exp)}`; cls = 'is-bad'; } else if (typeof p.p.nbf === 'number' && p.p.nbf > now) { state = `Not valid yet (starts ${ago(p.p.nbf)})`; cls = 'is-warn'; } else if (typeof p.p.exp === 'number') { state = `Valid for now · expires ${ago(p.p.exp)}`; cls = 'is-good'; } else { state = 'No expiry time (exp) in this token'; cls = 'is-warn'; }
  }
  status.textContent = state;
  status.className = `t3-status ${cls}`;
  if (scene) {
    scene.set(p ? [{ label: 'HEADER', text: `${p.h.alg || '?'} ${p.h.typ || ''}`.trim(), color: '#ff4f7b' }, { label: 'PAYLOAD', text: String(p.p.sub ?? p.p.name ?? p.p.email ?? Object.keys(p.p).join(' ')), color: '#a35bff' }, { label: 'SIGNATURE', text: p.sig, color: '#17c3a2' }]
      : [{ label: 'HEADER', text: '', color: '#ff4f7b' }, { label: 'PAYLOAD', text: '', color: '#a35bff' }, { label: 'SIGNATURE', text: '', color: '#17c3a2' }], `<b>${p ? esc(p.h.alg || 'JWT') : 'JWT'}</b><span>${esc(state)}</span>`);
  }
}
// HS256 check with a shared secret (other algorithms need a public key)
async function verify() {
  const out = $('[data-verify]', root);
  const secret = $('#jw-secret', root).value;
  if (!parts || !secret) { out.textContent = ''; return; }
  const alg = parts.h.alg;
  const map = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' };
  if (!map[alg]) { out.className = 't3-hint'; out.textContent = `This token uses ${alg}, which needs a public key, not a secret. Only HS256, HS384 and HS512 can be checked here.`; return; }
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: map[alg] }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`${parts.raw[0]}.${parts.raw[1]}`)));
  const b64 = btoa(String.fromCharCode(...sig)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const ok = b64 === parts.sig;
  out.className = ok ? 't3-ok' : 't3-err';
  out.textContent = ok ? 'Signature verified with this secret.' : 'Signature does not match this secret.';
}
input.addEventListener('input', run);
$('#jw-secret', root).addEventListener('input', verify);
$('[data-copy-body]', root).addEventListener('click', (e) => copyText($('[data-body]', root).textContent, e.currentTarget));
run();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; paint(parts); });
reveals();
