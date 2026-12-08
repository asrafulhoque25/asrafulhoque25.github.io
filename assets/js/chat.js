/* =========================================================
   Chat assistant with a WhatsApp hand-off
   A small chat window that answers common questions on the
   spot (services, pricing, timelines, past work) and walks a
   visitor through a short project brief. Everything they say
   is then handed to WhatsApp as a ready-to-send message, so
   the real conversation continues with Asraful directly.
   No backend and no third-party widget: plain JS, works on
   every page of the static site.
   ========================================================= */
(function () {
  'use strict';

  var WA_NUMBER = '8801303119622';
  var EMAIL = 'asrafulhoqueemon25@gmail.com';
  var FIVERR = 'https://www.fiverr.com/asrafulpro';
  var AVATAR = '/assets/images/asraful-face.webp';
  var SITE = 'asrafulhoque25.github.io';
  var CV = '/assets/files/Md-Asraful-Hoque-Full-Stack-Developer-CV.pdf';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  /* ---------- small helpers ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 120) : ms); }); }

  var ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>'
  };

  /* ---------- what the assistant knows (taken from the site itself) ---------- */
  var ANSWERS = {
    shopify: 'Yes, I build and customise Shopify stores: theme development and edits in Liquid, Figma to Shopify, product and collection setup, apps, speed and SEO.',
    ai: 'Yes. I add AI chatbots and assistants trained on your content, AI-powered search and product recommendations, and automations, using APIs such as OpenAI, Claude and Gemini.',
    stack: 'WordPress fits content-heavy sites you want to edit easily. Webflow fits design-led marketing sites. Next.js fits web apps and sites that need custom features or top speed. I\'ll recommend the right one for your project.',
    figma: 'Yes. Send the Figma, XD or PSD file and I\'ll build it pixel-perfect and responsive in the stack that fits your project.',
    seo: 'Every build uses semantic HTML, compressed images, clean meta tags and schema markup, so it loads fast and is ready for Google and AI search.',
    backend: 'Yes. I set up the CMS, forms, API integrations and the data layer behind the site, then deploy it. One developer for the whole build.',
    aifix: 'Yes. If your site or app was built with Lovable, Bolt, Cursor, Replit, v0 or Claude Code and it is stuck, I fix the bugs, make it mobile friendly, connect Supabase, login, forms or Stripe, and launch it on your own domain. Fixes start at $80.',
    remote: 'Yes. I work remotely with clients in the US, UK, Europe and the UAE, either directly or through Fiverr.'
  };
  var WORK = [
    { name: 'Pixxen', type: 'UI/UX design agency', url: 'https://pixxen.com/' },
    { name: 'Pexnet', type: 'Local SEO agency', url: 'https://pexnet.com/' },
    { name: 'Wadi Al Bada', type: 'Digital agency, Dubai', url: 'https://wadialbadaitsolutions.ae/' }
  ];

  /* ---------- availability, by the time in Dhaka ---------- */
  function dhakaHour() {
    try {
      return parseInt(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Dhaka' }).format(new Date()), 10);
    } catch (e) { return new Date().getUTCHours() + 6; }
  }
  function online() { var h = dhakaHour() % 24; return h >= 9 && h < 23; }

  /* ---------- build the launcher now, the window on first open ---------- */
  var root = el('div', 'chat');
  root.setAttribute('data-open', 'false');
  var launch = el('button', 'chat__launch',
    '<img src="' + AVATAR + '" alt="" width="56" height="56" decoding="async">' +
    '<span class="chat__icon chat__icon--chat">' + ICON.chat + '</span>' +
    '<span class="chat__icon chat__icon--close">' + ICON.close + '</span>' +
    '<span class="chat__dot" aria-hidden="true"></span>');
  launch.type = 'button';
  launch.setAttribute('aria-label', 'Chat with Asraful');
  launch.setAttribute('aria-expanded', 'false');
  launch.setAttribute('aria-controls', 'chat-panel');
  root.appendChild(launch);

  var nudge = el('div', 'chat__nudge',
    '<button type="button" class="chat__nudge-x" aria-label="Hide message">' + ICON.close + '</button>' +
    '<p><strong>Hi there 👋</strong> <span class="chat__nudge-long">Have a project in mind? Ask me anything, I reply on WhatsApp.</span><span class="chat__nudge-short">Got a question? Ask me</span></p>');
  nudge.setAttribute('role', 'status');
  root.appendChild(nudge);

  var panel, log, chipsBox, form, input, built = false;
  var brief = {};
  var expecting = null;        // what the next typed message answers: 'name', 'notes', 'message' or null
  var busy = Promise.resolve();

  function build() {
    if (built) return;
    built = true;
    var on = online();
    panel = el('section', 'chat__panel');
    panel.id = 'chat-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Chat with Md Asraful Hoque');
    panel.setAttribute('data-lenis-prevent', '');
    panel.innerHTML =
      '<header class="chat__head">' +
        '<span class="chat__avatar"><img src="' + AVATAR + '" alt="" width="40" height="40"><i class="' + (on ? 'is-on' : '') + '"></i></span>' +
        '<span class="chat__who"><strong>Md Asraful Hoque</strong>' +
          '<span class="chat__status">' + (on ? 'Online · replies within an hour' : 'Away · replies by morning (Dhaka)') + '</span></span>' +
        '<a class="chat__wa" href="https://wa.me/' + WA_NUMBER + '" target="_blank" rel="noopener" aria-label="Open WhatsApp">' + ICON.phone + '<span>WhatsApp</span></a>' +
        '<button type="button" class="chat__x" aria-label="Close chat">' + ICON.close + '</button>' +
      '</header>' +
      '<div class="chat__log" role="log" aria-live="polite"></div>' +
      '<div class="chat__chips"></div>' +
      '<form class="chat__form" autocomplete="off">' +
        '<input type="text" name="m" maxlength="400" placeholder="Type a message…" aria-label="Message">' +
        '<button type="submit" aria-label="Send">' + ICON.send + '</button>' +
      '</form>' +
      '<p class="chat__foot">Chats continue on WhatsApp · <a href="mailto:' + EMAIL + '">Email instead</a></p>';
    root.appendChild(panel);
    log = panel.querySelector('.chat__log');
    chipsBox = panel.querySelector('.chat__chips');
    form = panel.querySelector('.chat__form');
    input = form.querySelector('input');
    panel.querySelector('.chat__x').addEventListener('click', close);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return;
      input.value = '';
      typed(v);
    });
    start();
  }

  /* ---------- messages ---------- */
  function scrollDown() { log.scrollTop = log.scrollHeight; }
  function bubble(who, html) {
    var row = el('div', 'chat__msg chat__msg--' + who);
    row.appendChild(el('div', 'chat__bubble', html));
    log.appendChild(row);
    scrollDown();
    return row;
  }
  // the assistant "types" for a moment, longer for longer messages
  function say(html, extra) {
    busy = busy.then(function () {
      var dots = el('div', 'chat__msg chat__msg--bot chat__msg--typing', '<div class="chat__bubble"><i></i><i></i><i></i></div>');
      log.appendChild(dots); scrollDown();
      var len = html.replace(/<[^>]+>/g, '').length;
      return wait(Math.min(1300, 380 + len * 9)).then(function () {
        dots.remove();
        var row = bubble('bot', html);
        if (extra) row.appendChild(extra);
        scrollDown();
      });
    });
    return busy;
  }
  function me(text) { bubble('me', esc(text)); }
  function chips(list) {
    busy = busy.then(function () {
      chipsBox.innerHTML = '';
      list.forEach(function (c, i) {
        var b = el('button', 'chat__chip' + (c.primary ? ' chat__chip--primary' : ''), esc(c.label));
        b.type = 'button';
        b.style.setProperty('--i', i);
        b.addEventListener('click', function () {
          chipsBox.innerHTML = '';
          if (!c.silent) me(c.label);
          c.go();
        });
        chipsBox.appendChild(b);
      });
      scrollDown();
    });
  }
  function ask(kind, placeholder) {
    expecting = kind;
    busy.then(function () {
      input.placeholder = placeholder;
      if (!touch) input.focus();
    });
  }

  /* ---------- the hand-off ---------- */
  function message() {
    var lines = ['Hi Asraful! I found you on your website.'];
    var rows = [['Project', brief.type], ['Design', brief.design], ['Budget', brief.budget], ['Timeline', brief.time], ['Name', brief.name], ['Details', brief.notes], ['Message', brief.message]];
    var body = rows.filter(function (r) { return r[1]; }).map(function (r) { return r[0] + ': ' + r[1]; });
    if (body.length) lines.push('', body.join('\n'));
    lines.push('', '(Sent from ' + SITE + ')');
    return lines.join('\n');
  }
  function handoff(intro) {
    var text = message();
    var wa = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
    var mail = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Project enquiry' + (brief.type ? ': ' + brief.type : '')) + '&body=' + encodeURIComponent(text);
    var card = el('div', 'chat__card',
      '<pre class="chat__preview">' + esc(text) + '</pre>' +
      '<a class="chat__go" href="' + wa + '" target="_blank" rel="noopener">' + ICON.phone + '<span>Send on WhatsApp</span></a>' +
      '<a class="chat__alt" href="' + mail + '">' + ICON.mail + '<span>Email it instead</span></a>');
    say(intro || 'Here\'s your message. Tap the button and WhatsApp opens with it ready to send.', card);
    chips([{ label: 'Start over', go: restart }, { label: 'Ask something else', go: menu }]);
  }

  /* ---------- the conversation ---------- */
  function start() {
    say('Hi 👋 I\'m Asraful, a full-stack web developer in Dhaka.');
    say('I build websites, web apps and Shopify stores, and add AI features. What can I help you with?');
    menu(true);
  }
  function menu(first) {
    expecting = null;
    if (input) input.placeholder = 'Type a message…';
    if (!first) say('What else would you like to know?');
    chips([
      { label: '🚀 Start a project', go: project },
      { label: '💰 Pricing', go: pricing },
      { label: '⏱ How long does it take?', go: timeline },
      { label: '🗂 See my work', go: work },
      { label: '💬 Talk to Asraful', go: talk },
      { label: '📄 Download CV', go: cv }
    ]);
  }
  function restart() { brief = {}; say('Sure, let\'s start again.'); menu(true); }

  function pick(key, list, next) {
    chips(list.map(function (v) { return { label: v, go: function () { brief[key] = v; next(); } }; }));
  }
  function project() {
    brief = {};
    say('Great, let\'s plan it. What are you building?');
    pick('type', ['Business website', 'Shopify store', 'Landing page', 'Web app', 'Website redesign', 'Fix an AI-built site', 'AI chatbot or feature'], design);
  }
  function design() {
    say('Do you already have a design?');
    pick('design', ['Yes, in Figma', 'I have reference sites', 'No, I need design too'], budget);
  }
  function budget() {
    say('What budget do you have in mind? A rough range is fine.');
    pick('budget', ['Under $100', '$100 – $500', '$500 – $1,500', '$1,500+', 'Not sure yet'], time);
  }
  function time() {
    say('And when would you like it live?');
    pick('time', ['As soon as possible', 'In 2–4 weeks', 'In 1–2 months', 'I\'m flexible'], name);
  }
  function name() {
    say('Nice. What\'s your name?');
    ask('name', 'Your name…');
  }
  function notes() {
    say('Thanks, ' + esc(brief.name) + '! Anything else I should know? Pages, features or a link to your current site.');
    ask('notes', 'Pages, features, links…');
    chips([{ label: 'Skip', go: function () { expecting = null; finish(); } }]);
  }
  function finish() {
    expecting = null;
    input.placeholder = 'Type a message…';
    handoff('All set! Here\'s your brief. Send it on WhatsApp and I\'ll get back to you with next steps and a quote.');
  }

  function pricing() {
    var card = el('div', 'chat__plans',
      '<div><b>Webflow website · from $80</b><span>1 page to a full CMS site · 2 to 6 days</span></div>' +
      '<div class="is-hot"><b>Shopify store · from $80</b><span>Store setup to a full brand store · 4 to 10 days</span></div>' +
      '<div><b>WordPress website · from $80</b><span>3 pages to a full site or shop · 3 to 10 days</span></div>' +
      '<div><b>AI-built site fix · from $80</b><span>Lovable, Bolt or Cursor projects fixed and launched · 2 to 7 days</span></div>');
    say('Every service starts at $80, the same as my Fiverr gigs:', card);
    say('Web apps and AI features are quoted per project. You can order the packages on <a href="' + FIVERR + '" target="_blank" rel="noopener">Fiverr</a>.');
    chips([{ label: 'Get a quote', go: project, primary: true }, { label: 'Talk to Asraful', go: talk }, { label: 'Back', go: function () { menu(); } }]);
  }
  function timeline() {
    say('A one-page site takes 2 to 4 days, a business website about a week, and a full website, shop or Shopify store about 10 days. Fixing an AI-built site takes 2 to 7 days.');
    say('Web apps and AI features depend on the scope. I confirm a clear deadline before we start, and you get a staging link and progress updates along the way.');
    chips([{ label: 'Start a project', go: project, primary: true }, { label: 'Pricing', go: pricing }, { label: 'Back', go: function () { menu(); } }]);
  }
  function work() {
    var list = el('div', 'chat__work', WORK.map(function (w) {
      return '<a href="' + w.url + '" target="_blank" rel="noopener"><b>' + esc(w.name) + '</b><span>' + esc(w.type) + '</span>' + ICON.arrow + '</a>';
    }).join(''));
    say('A few recent builds:', list);
    var onHome = !!document.getElementById('index');
    say('There are 19 projects in my <a href="' + (onHome ? '#index' : '/#index') + '" class="chat__all">project index</a>.');
    chips([{ label: 'Start a project', go: project, primary: true }, { label: 'Back', go: function () { menu(); } }]);
  }
  function cv() {
    var card = el('div', 'chat__card',
      '<a class="chat__go chat__go--cv" href="' + CV + '" download type="application/pdf">' + ICON.download + '<span>Download CV (PDF)</span></a>');
    say('Here\'s my CV: experience, skills and selected projects, 2 pages.', card);
    chips([{ label: 'Start a project', go: project, primary: true }, { label: 'Back', go: function () { menu(); } }]);
  }
  function talk() {
    say('Sure! Tell me in a line what you need, and I\'ll open WhatsApp with your message.');
    ask('message', 'What do you need?');
  }

  // typed messages: answer the open question, or match a known topic
  function typed(v) {
    me(v);
    chipsBox.innerHTML = '';
    if (expecting === 'name') { brief.name = v.slice(0, 60); expecting = null; notes(); return; }
    if (expecting === 'notes') { brief.notes = v; finish(); return; }
    if (expecting === 'message') { brief.message = v; expecting = null; handoff(); return; }
    var t = v.toLowerCase();
    if (/\b(hi|hello|hey|salam|assalam|hola)\b/.test(t) && t.length < 25) { say('Hello! 👋 How can I help?'); menu(true); return; }
    if (/price|pricing|cost|budget|how much|rate|charge|\$/.test(t)) return pricing();
    if (/how long|time|deadline|deliver|days|weeks?\b|fast can/.test(t)) return timeline();
    if (/shopify|e-?commerce|store|shop\b/.test(t)) return topic('shopify');
    if (/lovable|\bbolt\b|cursor|replit|\bv0\b|base44|vibe ?cod|ai[- ]built|built with ai/.test(t)) return topic('aifix');
    if (/\bai\b|chat ?bot|gpt|openai|claude|gemini|automation/.test(t)) return topic('ai');
    if (/wordpress|webflow|next|react|platform|stack|cms/.test(t)) return topic('stack');
    if (/figma|\bxd\b|psd|sketch|design/.test(t)) return topic('figma');
    if (/seo|speed|google|rank/.test(t)) return topic('seo');
    if (/backend|api|database|server|deploy/.test(t)) return topic('backend');
    if (/abroad|outside|usa|uk|europe|uae|remote|international/.test(t)) return topic('remote');
    if (/\bcv\b|resume|résumé/.test(t)) return cv();
    if (/portfolio|work|projects?|example|sample/.test(t)) return work();
    if (/whatsapp|call|talk|contact|phone|number|hire/.test(t)) { brief.message = v; return handoff(); }
    brief.message = v;
    handoff('Good question! I\'ll answer this one myself. Send it on WhatsApp:');
  }
  function topic(k) {
    say(ANSWERS[k]);
    chips([{ label: 'Start a project', go: project, primary: true }, { label: 'Talk to Asraful', go: talk }, { label: 'Back', go: function () { menu(); } }]);
  }

  /* ---------- open / close ---------- */
  function open() {
    build();
    hideNudge();
    store.set('ah-chat-seen', '1');
    root.setAttribute('data-open', 'true');
    launch.setAttribute('aria-expanded', 'true');
    launch.setAttribute('aria-label', 'Close chat');
    if (window.innerWidth <= 560) {
      document.documentElement.classList.add('chat-lock');
      if (window.__lenis) window.__lenis.stop();
    }
    busy.then(function () { if (!touch) input.focus(); });
  }
  function close() {
    root.setAttribute('data-open', 'false');
    launch.setAttribute('aria-expanded', 'false');
    launch.setAttribute('aria-label', 'Chat with Asraful');
    document.documentElement.classList.remove('chat-lock');
    if (window.__lenis) window.__lenis.start();
    launch.focus({ preventScroll: true });
  }
  launch.addEventListener('click', function () { root.getAttribute('data-open') === 'true' ? close() : open(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.getAttribute('data-open') === 'true') close(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.chat__all');
    if (a && a.getAttribute('href') === '#index') {
      e.preventDefault(); close();
      var t = document.getElementById('index');
      if (window.__lenis) window.__lenis.scrollTo(t, { offset: -40 }); else t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }
  });

  /* ---------- a short greeting bubble, once per visit ---------- */
  function hideNudge() { nudge.classList.remove('is-in'); }
  nudge.querySelector('.chat__nudge-x').addEventListener('click', function () { hideNudge(); store.set('ah-chat-seen', '1'); });
  nudge.addEventListener('click', function (e) { if (!e.target.closest('.chat__nudge-x')) open(); });

  function mount() {
    document.body.appendChild(root);
    // show the launcher once the boot screen is gone
    var ready = function () { return !document.body.classList.contains('is-loading'); };
    var reveal = function () {
      root.classList.add('is-ready');
      if (!store.get('ah-chat-seen')) {
        setTimeout(function () {
          if (root.getAttribute('data-open') !== 'true' && !store.get('ah-chat-seen')) {
            nudge.classList.add('is-in');
            // on phones the bubble covers content: hide it after a few seconds or on the first scroll
            if (window.matchMedia('(max-width: 900px)').matches) {
              setTimeout(hideNudge, 6000);
              window.addEventListener('scroll', hideNudge, { passive: true, once: true });
            }
          }
        }, 9000);
      }
    };
    if (ready()) reveal();
    else {
      var mo = new MutationObserver(function () { if (ready()) { mo.disconnect(); reveal(); } });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
