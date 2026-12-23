/* =========================================================
   Card hover: a web is spun in the card's top-right corner and the black widow
   walks in. One shared scene (one WebGL renderer) moves from card to card, so
   hovering many cards costs no more than hovering one. Desktop pointers only.
   ========================================================= */
import { createSpiderHero } from './spider.js';

const HOSTS = '.tool-card, .post-card, .svc, .plan, .fcard__media, .tk__card';
const MODEL = '/assets/models/black-widow.glb?v=1';

export function initCardSpider() {
  let inst = null, overlay = null, host = null, leaveT = 0, enterT = 0;

  function ensure() {
    if (inst) return true;
    overlay = document.createElement('div');
    overlay.className = 'cspider';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
    try {
      inst = createSpiderHero(overlay, {
        model: MODEL, spiderBefore: null,
        hub: [0.9, 0.08], radials: 30, reach: 0.8, size: 0.4,
        region: [0.45, 0.9, 0.14, 0.62], silk: 'rgba(176, 190, 255, 0.26)', drops: 14,
      });
      return true;
    } catch (e) { overlay.remove(); overlay = null; return false; }
  }

  function enter(card) {
    clearTimeout(leaveT);
    if (host === card) return;
    if (!ensure()) return;
    host = card;
    card.appendChild(overlay);
    overlay.classList.remove('sw-in');
    inst.resize();
    inst.enter();
    // next frame, so the fade and drop transitions run from the start
    cancelAnimationFrame(enterT);
    enterT = requestAnimationFrame(() => { if (host === card) inst.show(); });
  }

  function leave(card) {
    if (host !== card) return;
    inst.hide();
    leaveT = setTimeout(() => {
      // park it off-screen so its render loop stops
      if (host === card) { document.body.appendChild(overlay); host = null; }
    }, 450);
  }

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const c = e.target.closest && e.target.closest(HOSTS);
    if (c) enter(c);
  }, { passive: true });
  document.addEventListener('pointerout', (e) => {
    const c = e.target.closest && e.target.closest(HOSTS);
    if (!c || (e.relatedTarget && c.contains(e.relatedTarget))) return;
    leave(c);
  }, { passive: true });

  // warm the browser cache with the model while the page is idle, so the first hover is instant
  const warm = () => { try { fetch(MODEL, { priority: 'low' }).catch(() => {}); } catch (e) { /* ignore */ } };
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 2500));
  if (document.readyState === 'complete') idle(warm); else window.addEventListener('load', () => idle(warm), { once: true });
}
