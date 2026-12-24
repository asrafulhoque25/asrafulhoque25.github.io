/* Every "Let's talk" button marked data-cal-open (hero, navbar on all pages,
   About "Book a call") opens the Cal.com booking popup: a 30-minute intro call on
   Google Meet (cal.com/asrafulhoque/intro). Cal.com emails both sides and adds the
   event to the Google Calendar of asrafulhoqueemon25@gmail.com.
   The Cal.com script is only fetched when someone points at, focuses or clicks the
   button, so it adds nothing to the first page load. Without JavaScript, or if
   Cal.com can't be reached, the link opens the booking page itself. */
(function () {
  'use strict';

  var CAL_LINK = 'asrafulhoque/intro';
  var PAGE = 'https://cal.com/' + CAL_LINK;
  var EMBED = 'https://app.cal.com/embed/embed.js';
  var NS = 'intro';
  var CONFIG = { layout: 'month_view', theme: 'dark' };
  var UI = {
    theme: 'dark',
    layout: 'month_view',
    hideEventTypeDetails: false,
    cssVarsPerTheme: {
      dark: { 'cal-brand': '#8ea2ff', 'cal-brand-text': '#0a0a0a', 'cal-brand-emphasis': '#a9b8ff' },
      light: { 'cal-brand': '#4d6bff', 'cal-brand-text': '#ffffff' }
    }
  };

  var state = 'idle';      // idle -> loading -> ready | failed
  var pending = false;     // a click is waiting for the script

  function load() {
    if (state !== 'idle') return;
    state = 'loading';

    // Cal.com's own loader: queues every Cal() call until embed.js has arrived.
    (function (C, A, L) {
      var p = function (a, ar) { a.q.push(ar); };
      var d = C.document;
      C.Cal = C.Cal || function () {
        var cal = C.Cal; var ar = arguments;
        if (!cal.loaded) {
          cal.ns = {}; cal.q = cal.q || [];
          var s = d.head.appendChild(d.createElement('script'));
          s.src = A; s.async = true;
          s.onload = function () { state = 'ready'; };
          s.onerror = function () { state = 'failed'; if (pending) location.assign(PAGE); };
          cal.loaded = true;
        }
        if (ar[0] === L) {
          var api = function () { p(api, arguments); };
          var namespace = ar[1];
          api.q = api.q || [];
          if (typeof namespace === 'string') {
            cal.ns[namespace] = cal.ns[namespace] || api;
            p(cal.ns[namespace], ar);
            p(cal, ['initNamespace', namespace]);
          } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, EMBED, 'init');

    window.Cal('init', NS, { origin: 'https://app.cal.com' });
    window.Cal.ns[NS]('ui', UI);
  }

  /* Keep the page still behind the popup: smooth scroll (Lenis) is paused while
     the Cal.com modal is visible and resumed as soon as it closes. */
  function popupVisible() {
    return Array.prototype.some.call(document.querySelectorAll('cal-modal-box'), function (box) {
      var root = box.shadowRoot && box.shadowRoot.querySelector('div');
      if (!root) return false;
      var cs = getComputedStyle(root);
      return cs.visibility !== 'hidden' && cs.display !== 'none';
    });
  }

  var watching = 0;
  function holdScroll() {
    var lenis = window.__lenis;
    if (!lenis || watching) return;
    lenis.stop();
    var seen = false, started = Date.now();
    watching = setInterval(function () {
      var open = popupVisible();
      if (open) seen = true;
      // closed again, or it never appeared within 15 s
      if ((seen && !open) || (!seen && Date.now() - started > 15000)) {
        clearInterval(watching); watching = 0;
        lenis.start();
      }
    }, 300);
  }

  function open(e) {
    // let "open in new tab" clicks through
    if (e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (state === 'failed') return; // follow the link to the booking page
    e.preventDefault();
    load();
    pending = state !== 'ready';
    window.Cal.ns[NS]('modal', { calLink: CAL_LINK, config: CONFIG });
    holdScroll();
    // still nothing after 10 s (blocked or very slow): go to the booking page
    if (pending) setTimeout(function () { if (state !== 'ready') location.assign(PAGE); }, 10000);
  }

  function warm() { load(); }

  Array.prototype.forEach.call(document.querySelectorAll('[data-cal-open]'), function (el) {
    el.addEventListener('click', open);
    el.addEventListener('pointerenter', warm, { once: true });
    el.addEventListener('focus', warm, { once: true });
    el.addEventListener('touchstart', warm, { once: true, passive: true });
  });
})();
