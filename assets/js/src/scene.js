/* =========================================================
   Three.js scenes for asrafulhoque25.github.io
   Source for assets/js/scene.min.js. Rebuild with esbuild:
     esbuild assets/js/src/scene.js --bundle --minify --format=iife \
       --outfile=assets/js/scene.min.js
   ========================================================= */
import { createPixels, DEFAULTS } from './pixels.js';
import { createPixelsPanel } from './pixels-panel.js';
import { createMemories } from './memories.js';
import { createHeroName } from './hero-name.js';
import { createSpiderHero } from './spider.js';
import { initCardSpider } from './card-spider.js';
import { initSpiderTrail } from './spider-trail.js';

(function () {
  const doc = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = window.matchMedia('(max-width: 900px)').matches;
  const api = window.ahScene = window.ahScene || {};

  // WebGL only when a real GPU draws it. Software renderers (SwiftShader, llvmpipe) make every
  // frame cost the CPU, which freezes low-end devices and wrecks lab speed tests, so they get the
  // plain page instead.
  function hasWebGL() {
    try {
      const c = document.createElement('canvas');
      const g = window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'));
      if (!g) return false;
      const dbg = g.getExtension('WEBGL_debug_renderer_info');
      const name = String(dbg ? g.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER));
      const lose = g.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      // ?gl=force keeps the 3D on anyway (for testing)
      return /[?&]gl=force/.test(location.search) || !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
    } catch (e) { return false; }
  }
  const gl = hasWebGL();

  /* ---------- pixels behind the page ---------- */
  // Each section gets the thing it is about, built from pixels.
  // s: size, sx/sy: where it sits on screen (-0.5..0.5), rx/ry: tilt in degrees, op: brightness.
  const KEYS = [
    { el: '#home', shape: 'grid', s: 1, sx: 0, sy: 0.3, rx: -74, op: 0.6, wave: 0.3, m: { s: 0.8, sx: 0, sy: 0.34, op: 0.35 } },
    { el: '.marquee', shape: 'grid', s: 1.05, sx: 0, sy: 0.16, rx: -62, op: 0.7, wave: 0.5, m: { s: 0.8, sx: 0, sy: 0.34, op: 0.35 } },
    { el: '.isyou', shape: 'code', s: 0.9, sx: 0.3, sy: 0, ry: -18, op: 0.8 },
    { el: '#about', shape: 'design', s: 0.9, sx: 0.32, sy: 0.08, rx: 6, ry: -14, op: 0.75 },
    { el: '#services', shape: 'braces', s: 0.65, sx: 0.4, sy: -0.06, ry: -16, op: 0.45 },
    { el: '.toss', shape: 'grid', s: 1, sx: 0, sy: 0.05, rx: -58, op: 0.55, wave: 0.25 },
    { el: '#work', shape: 'devices', s: 0.7, sx: 0.34, sy: -0.27, ry: -12, op: 0.7 },
    { el: '#index', shape: 'folder', s: 0.64, sx: 0.35, sy: 0.04, ry: -14, op: 0.5, m: { s: 0.34, sx: 0.3, sy: -0.36, op: 0.3 } },
    { el: '#tools', shape: 'tools', s: 0.6, sx: 0.36, sy: -0.14, ry: -14, op: 0.6, m: { s: 0.3, sx: 0.3, sy: -0.07, op: 0.4 } },
    { el: '#process', shape: 'branch', s: 0.8, sx: 0.32, sy: -0.3, ry: -10, op: 0.9 },
    { el: '#experience', shape: 'terminal', s: 0.7, sx: 0.34, sy: -0.28, ry: -14, op: 0.5 },
    { el: '#pricing', shape: 'bag', s: 0.72, sx: 0.35, sy: -0.24, ry: -12, op: 0.8 },
    { el: '.gallery', shape: 'grid', s: 1.15, sx: 0, sy: 0.12, rx: -70, op: 0.4, wave: 0.25 },
    { el: '#faq', shape: 'question', s: 0.62, sx: -0.38, sy: 0.3, ry: 14, op: 0.6 },
    { el: '#contact', shape: 'at', s: 0.72, sx: 0.34, sy: -0.24, ry: -12, op: 0.8 },
    { el: '.footer', shape: 'rocket', s: 0.4, sx: 0.03, sy: 0.19, op: 0.95, at: '.footer__mid', m: { s: 0.3, at: '.footer__rocket', op: 0.85 } },
  ];
  // Hero look: "spider" (interactive web + 3D spider) or "pixels" (the pixel wave).
  // Switch with <html data-hero="..."> or ?hero=pixels in the address bar.
  const heroMode = new URLSearchParams(location.search).get('hero') || doc.dataset.hero || 'pixels';
  doc.dataset.hero = heroMode;
  if (heroMode === 'spider') {
    // no pixel wave behind the banner; the pixels fade in from the next section
    KEYS[0].op = 0;
    if (KEYS[0].m) KEYS[0].m.op = 0;
  }
  const canvas = document.querySelector('.pixels');
  if (gl && canvas) {
    try {
      api.pixels = createPixels(canvas, { small, reduce, keys: KEYS });
      doc.classList.add('has-pixels');
      if (!small && !reduce) createPixelsPanel(api.pixels, DEFAULTS);
      // inner pages have no boot screen, so the pixels assemble straight away
      if (!document.querySelector('.loader')) api.pixels.intro(1.8);
    } catch (e) { canvas.remove(); }
  }

  /* ---------- "Beyond the code" spiral gallery ---------- */
  const mem = document.querySelector('[data-mem]');
  if (mem) {
    const idx = mem.querySelector('.mem__i');
    const cap = mem.querySelector('.mem__cap');
    const bar = mem.querySelector('.mem__rail i');
    const glyphs = '<>/{}[]=;_#*';
    let scrT = 0;
    function scramble(el, text) {
      if (!el) return;
      cancelAnimationFrame(scrT);
      const start = performance.now(), dur = 420;
      (function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const keep = Math.floor(text.length * t);
        let out = text.slice(0, keep);
        for (let i = keep; i < text.length; i++) out += text[i] === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0];
        el.textContent = out;
        if (t < 1) scrT = requestAnimationFrame(step);
      })(start);
    }
    function goTo(i) {
      const r = mem.getBoundingClientRect();
      const y = window.scrollY + r.top + (r.height - window.innerHeight) * (i / Math.max(1, api.memories.count - 1)) + 2;
      if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.1 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    }
    if (gl && !small && !reduce) {
      try {
        api.memories = createMemories(mem, {
          goTo,
          onChange(i, alt, n) {
            if (idx) idx.textContent = String(i);
            scramble(cap, '// ' + alt);
          },
          onProgress(p) { if (bar) bar.style.transform = 'scaleY(' + p.toFixed(4) + ')'; },
        });
      } catch (e) { api.memories = null; }
    }
    mem.classList.add(api.memories ? 'mem--3d' : 'mem--flat');
  }

  /* ---------- hero: spider and web ---------- */
  const stage = document.querySelector('#home .px__stage');
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  const afterIntro = (f) => { if (window.__ahIntroDone || !document.querySelector('.loader')) f(); else window.addEventListener('ah:intro-done', f, { once: true }); };
  if (heroMode === 'spider' && stage) {
    const makeHero = () => {
      try {
        api.spider = createSpiderHero(stage, { small, reduce, noGL: !gl, model: 'assets/models/black-widow.glb?v=1' });
        afterIntro(() => api.spider.show());
      } catch (e) { api.spider = null; }
    };
    // on phones the spider (and its 0.4 MB model) waits until the page has appeared
    if (small) afterIntro(() => idle(makeHero, { timeout: 1500 }));
    else makeHero();
  }

  /* ---------- "Is this you?" card: a smaller web and spider in its corner ---------- */
  const note = document.querySelector('.note');
  const makeNote = () => {
    try {
      api.noteSpider = createSpiderHero(note, {
        small, reduce, model: 'assets/models/black-widow.glb?v=1', spiderBefore: null,
        hub: [0.87, 0.075], radials: 34, reach: small ? 0.66 : 0.56, size: small ? 0.34 : 0.44, region: [0.74, 0.96, 0.03, 0.2],
        silk: 'rgba(255, 255, 255, 0.2)', drops: 30,
      });
      api.noteSpider.show();
      note.classList.add('note--spider');
    } catch (e) { api.noteSpider = null; }
  };
  // the card sits far down the page: build its scene only when it comes near the screen
  if (note && gl) {
    const nio = new IntersectionObserver((en) => { if (en[0].isIntersecting) { nio.disconnect(); makeNote(); } }, { rootMargin: '600px 0px' });
    nio.observe(note);
  }

  /* ---------- recent projects: the black widow lays a dragline down the page ---------- */
  const zz = document.querySelector('[data-zz]');
  if (zz && !reduce) {
    // built when the section comes near, so the model is not fetched before it is needed
    const zio = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return;
      zio.disconnect();
      try { api.trail = initSpiderTrail(zz, { small, gl, model: 'assets/models/black-widow.glb?v=1' }); } catch (e) { api.trail = null; }
    }, { rootMargin: '900px 0px' });
    zio.observe(zz);
  }

  /* ---------- every card: web + spider on hover (mouse only) ---------- */
  if (gl && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    try { initCardSpider(); } catch (e) { /* cards stay plain */ }
  }

  /* ---------- hero name: grid distortion on hover ---------- */
  const h1 = document.querySelector('.px__title');
  if (gl && h1 && !reduce) {
    try {
      createHeroName(h1).then((n) => {
        if (!n) return;
        api.heroName = n;
        // take over from the HTML heading once its intro has played
        if (window.__ahIntroDone || !document.querySelector('.loader')) n.show();
        else window.addEventListener('ah:intro-done', () => n.show(), { once: true });
      }).catch(() => {});
    } catch (e) { /* the HTML heading stays */ }
  }

  api.ready = true;
  window.dispatchEvent(new Event('ah:scene-ready'));
})();
