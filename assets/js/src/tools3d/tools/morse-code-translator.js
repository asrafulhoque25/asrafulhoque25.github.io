// Morse code translator: text to Morse and Morse to text, with sound at the
// speed you pick and a flashing light. The board shows the letters and signals.
import { $, copyText, reveals, mountScene } from '../core/ui.js';

const root = $('[data-morse]');
const txt = $('#mo-t', root);
const code = $('#mo-c', root);
let scene = null;
const M = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.', '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-', '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', $: '...-..-', '@': '.--.-.' };
const R = Object.fromEntries(Object.entries(M).map(([k, v]) => [v, k]));
const toMorse = (t) => t.toUpperCase().split(/\s+/).filter(Boolean).map((w) => [...w].map((c) => M[c] || '').filter(Boolean).join(' ')).join(' / ');
const toText = (c) => c.trim().split(/\s*\/\s*|\s{3,}/).map((w) => w.split(/\s+/).map((s) => R[s.replace(/·/g, '.').replace(/[−–—]/g, '-')] || (s ? '?' : '')).join('')).join(' ');

function show() {
  if (scene) scene.set([{ label: 'TEXT', text: txt.value.toUpperCase(), color: '#f4f2ee' }, { label: 'MORSE', text: code.value.replace(/\./g, '·').replace(/-/g, '−'), color: '#ffb01f' }], `<b>${code.value.split(' ').filter((s) => s && s !== '/').length} letters</b><span>${(code.value.match(/[.-]/g) || []).length} signals</span>`);
}
txt.addEventListener('input', () => { code.value = toMorse(txt.value); show(); });
code.addEventListener('input', () => { txt.value = toText(code.value); show(); });

// Sound: one dot is 1.2 / wpm seconds; a dash is 3 dots; gaps of 1, 3 and 7 dots
let ctx = null;
let playing = null;
async function play() {
  if (playing) { playing.stop = true; return; }
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  const wpm = +$('[data-wpm]', root).value;
  const dot = 1.2 / wpm;
  const freq = +$('[data-hz]', root).value;
  const lamp = $('[data-lamp]', root);
  const btn = $('[data-play]', root);
  const job = { stop: false, oscs: [] };
  playing = job;
  btn.textContent = 'Stop';
  let t = ctx.currentTime + 0.1;
  const events = [];
  for (const s of code.value) {
    if (s === '.' || s === '-') {
      const len = (s === '.' ? 1 : 3) * dot;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.35, t + 0.005);
      g.gain.setValueAtTime(0.35, t + len - 0.005);
      g.gain.linearRampToValueAtTime(0, t + len);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + len);
      job.oscs.push(o);
      events.push([t, len]);
      t += len + dot;
    } else if (s === ' ') t += 2 * dot; else if (s === '/') t += 2 * dot;
  }
  const start = performance.now() - ctx.currentTime * 1000;
  const tick = () => {
    if (job.stop) { job.oscs.forEach((o) => { try { o.stop(); } catch (e) { /* already stopped */ } }); lamp.classList.remove('is-on'); btn.textContent = 'Play sound'; playing = null; return; }
    const now = (performance.now() - start) / 1000;
    lamp.classList.toggle('is-on', events.some(([s, l]) => now >= s && now < s + l));
    if (now < t) requestAnimationFrame(tick); else { lamp.classList.remove('is-on'); btn.textContent = 'Play sound'; playing = null; }
  };
  tick();
}
$('[data-play]', root).addEventListener('click', play);
$('[data-copy-t]', root).addEventListener('click', (e) => copyText(txt.value, e.currentTarget));
$('[data-copy-c]', root).addEventListener('click', (e) => copyText(code.value, e.currentTarget));
$('[data-wpm]', root).addEventListener('input', (e) => { $('[data-wpm-out]', root).textContent = `${e.target.value} wpm`; });
code.value = toMorse(txt.value);
show();
mountScene($('[data-stage]'), () => import('../scenes/flapboard.js'), (s) => { scene = s; show(); });
reveals();
