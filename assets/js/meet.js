/* "Schedule a meeting" card, opened from the hero "Let's talk" button.
   Visitors pick a 30-minute slot in their own time zone; the request is emailed
   through FormSubmit (the same inbox as the contact form) and confirmed by email
   with a Google Meet link. Without JavaScript the button still goes to #contact. */
(function () {
  'use strict';

  /* ---------- availability (Dhaka time, UTC+6, no daylight saving) ---------- */
  var CFG = {
    startHour: 10,      // first slot starts 10:00 Dhaka time
    endHour: 23,        // last slot ends 23:00 Dhaka time
    offDays: [5],       // 5 = Friday (0 = Sunday)
    step: 30,           // minutes between slots
    length: 30,         // meeting length in minutes
    noticeHours: 3,     // earliest slot is at least this far ahead
    days: 14,           // number of bookable days shown
    inbox: 'asrafulhoqueemon25@gmail.com',
    whatsapp: '8801303119622',
    timeout: 20,        // seconds to wait for the mail service before offering WhatsApp / email
    host: 'Md Asraful Hoque'
  };
  var DHAKA = 'Asia/Dhaka';

  var dlg = null, els = {}, slots = [], lastFocus = null;

  /* ---------- small helpers ---------- */
  function h(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var fmtCache = {};
  function fmt(tz, opts, locale) {
    var key = tz + JSON.stringify(opts) + (locale || '');
    return fmtCache[key] || (fmtCache[key] = new Intl.DateTimeFormat(locale || 'en-GB', Object.assign({ timeZone: tz }, opts)));
  }
  function dayKey(t, tz) { return fmt(tz, { year: 'numeric', month: '2-digit', day: '2-digit' }, 'en-CA').format(t); }
  function dayLabel(t, tz) { return fmt(tz, { weekday: 'short', day: 'numeric', month: 'short' }).format(t); }
  function timeLabel(t, tz) { return fmt(tz, { hour: 'numeric', minute: '2-digit', hour12: true }, 'en-US').format(t); }
  function fullLabel(t, tz) { return dayLabel(t, tz) + ', ' + timeLabel(t, tz); }
  function localTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || DHAKA; } catch (e) { return DHAKA; } }

  // "(GMT+6:00) Asia/Dhaka" and the offset in minutes, for sorting
  function tzInfo(tz) {
    var name = 'GMT';
    try { name = fmt(tz, { timeZoneName: 'longOffset' }, 'en-US').formatToParts(new Date()).filter(function (p) { return p.type === 'timeZoneName'; })[0].value; }
    catch (e) { try { name = fmt(tz, { timeZoneName: 'short' }, 'en-US').formatToParts(new Date()).filter(function (p) { return p.type === 'timeZoneName'; })[0].value; } catch (e2) { /* keep GMT */ } }
    var m = name.match(/GMT([+-])(\d{1,2})(?::?(\d{2}))?/);
    var mins = m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +(m[3] || 0)) : 0;
    var abs = Math.abs(mins);
    var label = '(GMT' + (mins < 0 ? '-' : '+') + Math.floor(abs / 60) + ':' + String(abs % 60).padStart(2, '0') + ') ' + tz.replace(/_/g, ' ');
    return { tz: tz, mins: mins, label: label };
  }
  function zoneList() {
    var list = [];
    try { list = Intl.supportedValuesOf('timeZone'); } catch (e) { /* older browsers */ }
    if (!list.length) list = ['Pacific/Honolulu', 'America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York', 'America/Toronto', 'America/Sao_Paulo', 'Europe/London', 'Europe/Berlin', 'Europe/Paris', 'Africa/Cairo', 'Europe/Istanbul', 'Asia/Riyadh', 'Asia/Dubai', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Dhaka', 'Asia/Bangkok', 'Asia/Singapore', 'Asia/Tokyo', 'Australia/Sydney', 'Pacific/Auckland'];
    var mine = localTz();
    if (list.indexOf(mine) < 0) list.push(mine);
    if (list.indexOf(DHAKA) < 0) list.push(DHAKA);
    return list.map(tzInfo).sort(function (a, b) { return a.mins - b.mins || a.tz.localeCompare(b.tz); });
  }

  // every free slot as a UTC timestamp, built from Dhaka working hours
  function buildSlots() {
    var out = [], now = Date.now(), earliest = now + CFG.noticeHours * 36e5;
    var d = new Date(now + 6 * 36e5); // "now" on a Dhaka wall clock
    var y = d.getUTCFullYear(), mo = d.getUTCMonth(), day = d.getUTCDate();
    var daysWithSlots = 0;
    for (var i = 0; i < 40 && daysWithSlots < CFG.days; i++) {
      var dhakaDay = new Date(Date.UTC(y, mo, day + i));
      if (CFG.offDays.indexOf(dhakaDay.getUTCDay()) >= 0) continue;
      var any = false;
      for (var m = CFG.startHour * 60; m + CFG.length <= CFG.endHour * 60; m += CFG.step) {
        var t = Date.UTC(y, mo, day + i, 0, m) - 6 * 36e5;
        if (t >= earliest) { out.push(t); any = true; }
      }
      if (any) daysWithSlots++;
    }
    return out;
  }

  /* ---------- markup ---------- */
  var I = {
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 3v4M16 3v4M12 10.5v3.2l2.2 1.6"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.8 5.7 3.8 9s-1.2 6.3-3.8 9c-2.6-2.7-3.8-5.7-3.8-9S9.4 5.7 12 3Z"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13.5 2.5 4.5 13.5h7l-1 8 9-11h-7l1-8Z"/></svg>',
    headset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.6"/><rect x="17" y="13" width="4" height="6" rx="1.6"/><path d="M19 19c0 1.5-1.5 2.5-4 2.5h-2"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 2.8 2.2 1.6 2.7-.1.8 2.6 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.8 2.6-2.7-.1L12 19.4l-2.2-1.6-2.7.1-.8-2.6-2.2-1.6.9-2.6-.9-2.6 2.2-1.6.8-2.6 2.7.1Z"/><path d="m9.3 11.2 1.9 1.9 3.6-3.6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>'
  };

  function build() {
    dlg = h('dialog', { class: 'meet', 'aria-labelledby': 'meet-title', 'data-lenis-prevent': '' });
    dlg.innerHTML =
      '<div class="meet__wrap">' +
        '<form class="meet__card" novalidate>' +
          '<button class="meet__x" type="button" aria-label="Close" data-close><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
          '<span class="meet__badge" aria-hidden="true">' + I.cal + '</span>' +
          '<h2 class="meet__title" id="meet-title">Schedule a Meeting</h2>' +
          '<p class="meet__sub">Let\'s connect and discuss how I can help you.</p>' +
          '<div class="meet__panel">' +
            '<div class="meet__via"><span class="meet__cam" aria-hidden="true">' + I.cam + '</span><span><b>Google Meet</b><small>Online meeting · ' + CFG.length + ' min</small></span></div>' +
            '<div class="meet__body">' +
              '<div class="meet__fields">' +
                '<div class="meet__row"><span class="meet__ic">' + I.user + '</span><input class="meet__in" name="name" type="text" placeholder="Your name" autocomplete="name" required aria-label="Your name"></div>' +
                '<div class="meet__row"><span class="meet__ic">' + I.mail + '</span><input class="meet__in" name="email" type="email" placeholder="Your email" autocomplete="email" required aria-label="Your email"></div>' +
                '<div class="meet__row"><span class="meet__ic">' + I.clock + '</span><div class="meet__two">' +
                  '<span class="meet__sel"><select class="meet__in" name="date" required aria-label="Date"></select></span>' +
                  '<span class="meet__sel"><select class="meet__in" name="time" required aria-label="Time" disabled></select></span>' +
                '</div></div>' +
                '<div class="meet__row"><span class="meet__ic">' + I.globe + '</span><span class="meet__sel"><select class="meet__in" name="tz" aria-label="Time zone"></select></span></div>' +
                '<div class="meet__row"><span class="meet__ic">' + I.note + '</span><input class="meet__in" name="topic" type="text" placeholder="What\'s it about? (optional)" aria-label="Topic (optional)" maxlength="300"></div>' +
                '<input type="text" name="_honey" class="visually-hidden" tabindex="-1" autocomplete="off" aria-hidden="true">' +
              '</div>' +
              '<p class="meet__local" aria-live="polite"></p>' +
              '<div class="meet__foot"><button type="submit" class="meet__go"><span>Schedule Meeting</span></button></div>' +
            '</div>' +
          '</div>' +
          '<p class="meet__safe">' + I.lock + '<span>Secure &amp; Private</span></p>' +
          '<p class="meet__status" role="status" aria-live="polite"></p>' +
          '<a class="meet__alt" href="#contact" data-to-contact>Prefer to write? Send a message instead</a>' +
        '</form>' +
        '<ul class="meet__perks" aria-label="What you get">' +
          '<li>' + I.bolt + '<span>Quick Response</span></li>' +
          '<li>' + I.headset + '<span>Professional Support</span></li>' +
          '<li>' + I.award + '<span>Quality Solutions</span></li>' +
        '</ul>' +
      '</div>';
    document.body.appendChild(dlg);
    var f = dlg.querySelector('form');
    els = {
      form: f, body: dlg.querySelector('.meet__body'), date: f.elements.date, time: f.elements.time, tz: f.elements.tz,
      status: dlg.querySelector('.meet__status'), local: dlg.querySelector('.meet__local'), go: dlg.querySelector('.meet__go span')
    };

    // time zones: visitor's own zone selected
    var mine = localTz();
    els.tz.innerHTML = zoneList().map(function (z) {
      return '<option value="' + esc(z.tz) + '"' + (z.tz === mine ? ' selected' : '') + '>' + esc(z.label) + '</option>';
    }).join('');

    slots = buildSlots();
    fillDates();

    els.date.addEventListener('change', function () { fillTimes(); });
    els.time.addEventListener('change', showLocal);
    els.tz.addEventListener('change', function () {
      var keep = +els.time.value || 0;
      fillDates(keep);
    });
    f.addEventListener('submit', submit);
    dlg.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { e.preventDefault(); close(); return; }
      if (e.target.closest('[data-to-contact]')) {
        e.preventDefault();
        close();
        var c = document.getElementById('contact');
        setTimeout(function () {
          if (window.__lenis) window.__lenis.scrollTo(c, { duration: 1.2 }); else if (c) c.scrollIntoView({ behavior: 'smooth' });
        }, 260);
        return;
      }
      // a click on the dimmed area outside the card closes it
      if (e.target === dlg || e.target.classList.contains('meet__wrap')) close();
    });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  }

  function fillDates(keepTime) {
    var tz = els.tz.value, seen = {}, opts = ['<option value="" disabled selected hidden>Pick a date</option>'];
    var keepDay = keepTime ? dayKey(keepTime, tz) : '';
    slots.forEach(function (t) {
      var k = dayKey(t, tz);
      if (seen[k]) return;
      seen[k] = 1;
      opts.push('<option value="' + k + '"' + (k === keepDay ? ' selected' : '') + '>' + esc(dayLabel(t, tz)) + '</option>');
    });
    els.date.innerHTML = opts.join('');
    if (keepDay && els.date.value === keepDay) { fillTimes(keepTime); } else { fillTimes(); }
  }
  function fillTimes(keepTime) {
    var tz = els.tz.value, day = els.date.value;
    if (!day) {
      els.time.innerHTML = '<option value="" selected>Pick a time</option>';
      els.time.disabled = true;
      showLocal();
      return;
    }
    var opts = ['<option value="" disabled selected hidden>Pick a time</option>'];
    slots.forEach(function (t) {
      if (dayKey(t, tz) !== day) return;
      opts.push('<option value="' + t + '"' + (t === keepTime ? ' selected' : '') + '>' + esc(timeLabel(t, tz)) + '</option>');
    });
    els.time.innerHTML = opts.join('');
    els.time.disabled = false;
    showLocal();
  }
  // show the slot on a Dhaka clock too, so both sides read the same time
  function showLocal() {
    var t = +els.time.value, tz = els.tz.value;
    if (!t) { els.local.textContent = ''; return; }
    els.local.textContent = tz === DHAKA
      ? fullLabel(t, DHAKA) + ' in Dhaka.'
      : 'That is ' + fullLabel(t, DHAKA) + ' in Dhaka, my time.';
  }

  /* ---------- sending ---------- */
  function calDates(t) {
    var s = function (x) { return new Date(x).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    return s(t) + '/' + s(t + CFG.length * 6e4);
  }
  function ics(t, details) {
    var s = function (x) { return new Date(x).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//asrafulhoque25.github.io//meeting//EN', 'BEGIN:VEVENT',
      'UID:' + t + '-' + Math.random().toString(36).slice(2) + '@asrafulhoque25.github.io', 'DTSTAMP:' + s(Date.now()),
      'DTSTART:' + s(t), 'DTEND:' + s(t + CFG.length * 6e4), 'SUMMARY:Meeting with ' + CFG.host + ' (Google Meet)',
      'DESCRIPTION:' + details.replace(/\n/g, '\\n'), 'STATUS:TENTATIVE', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }

  function submit(e) {
    e.preventDefault();
    var f = els.form, st = els.status;
    st.className = 'meet__status';
    var name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
    var t = +els.time.value, tz = els.tz.value, topic = f.elements.topic.value.trim();
    var bad = !name ? f.elements.name : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? f.elements.email : !els.date.value ? els.date : !t ? els.time : null;
    if (bad) {
      st.classList.add('err');
      st.textContent = bad === f.elements.name ? 'Please add your name.' : bad === f.elements.email ? 'Please add a valid email so I can send the meeting link.' : bad === els.date ? 'Please pick a date.' : 'Please pick a time.';
      bad.focus();
      return;
    }
    if (f.elements._honey.value) return;
    var theirs = fullLabel(t, tz) + ' (' + tz + ')';
    var dhaka = fullLabel(t, DHAKA) + ' (Asia/Dhaka)';
    var data = new FormData();
    data.append('_subject', 'Meeting request: ' + name + ' - ' + dhaka);
    data.append('_template', 'table');
    data.append('_captcha', 'false');
    data.append('name', name);
    data.append('email', email);
    data.append('requested_time_visitor', theirs);
    data.append('requested_time_dhaka', dhaka);
    data.append('length', CFG.length + ' min, Google Meet');
    data.append('topic', topic || 'Not given');
    data.append('page', location.href);
    els.go.textContent = 'Sending...';
    var goBtn = f.querySelector('.meet__go');
    goBtn.disabled = true;
    st.className = 'meet__status meet__status--info';
    st.textContent = '';
    // the mail service is sometimes slow: say so, and give up after CFG.timeout seconds
    var ctl = window.AbortController ? new AbortController() : null;
    var slow = setTimeout(function () { st.textContent = 'Still sending, this can take a few seconds...'; }, 5000);
    var stop = setTimeout(function () { if (ctl) ctl.abort(); }, CFG.timeout * 1000);
    var msg = 'Hi Asraful, I would like a ' + CFG.length + '-minute Google Meet call.\n\nName: ' + name + '\nEmail: ' + email +
      '\nTime: ' + theirs + '\nYour time: ' + dhaka + (topic ? '\nTopic: ' + topic : '');
    fetch('https://formsubmit.co/ajax/' + CFG.inbox, { method: 'POST', headers: { Accept: 'application/json' }, body: data, signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !(res.success === true || res.success === 'true')) throw new Error((res && res.message) || 'fail');
        done(t, tz, name, topic);
      })
      .catch(function () {
        st.className = 'meet__status err';
        st.innerHTML = 'The request didn\'t go through. Send it in one tap instead:' +
          '<span class="meet__fallback">' +
            '<a class="meet__ghost" href="https://wa.me/' + CFG.whatsapp + '?text=' + encodeURIComponent(msg) + '" target="_blank" rel="noopener">Send on WhatsApp</a>' +
            '<a class="meet__ghost" href="mailto:' + CFG.inbox + '?subject=' + encodeURIComponent('Meeting request from ' + name) + '&body=' + encodeURIComponent(msg) + '">Send by email</a>' +
          '</span>';
      })
      .finally(function () {
        clearTimeout(slow); clearTimeout(stop);
        els.go.textContent = 'Schedule Meeting';
        goBtn.disabled = false;
      });
  }

  function done(t, tz, name, topic) {
    var details = 'Requested meeting with ' + CFG.host + '. The Google Meet link will come by email once the time is confirmed.' + (topic ? '\n\nTopic: ' + topic : '');
    var gcal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Meeting with ' + CFG.host + ' (Google Meet)') +
      '&dates=' + calDates(t) + '&details=' + encodeURIComponent(details);
    var icsUrl = URL.createObjectURL(new Blob([ics(t, details)], { type: 'text/calendar' }));
    els.status.textContent = '';
    els.body.innerHTML =
      '<div class="meet__done">' +
        '<span class="meet__ok" aria-hidden="true">' + I.check + '</span>' +
        '<h3>Request sent, ' + esc(name.split(' ')[0]) + '!</h3>' +
        '<p>I\'ll confirm by email with a Google Meet link, usually within a few hours.</p>' +
        '<p class="meet__when"><b>' + esc(fullLabel(t, tz)) + '</b><span>' + esc(tz.replace(/_/g, ' ')) + (tz === DHAKA ? '' : ' · ' + esc(fullLabel(t, DHAKA)) + ' in Dhaka') + '</span></p>' +
        '<div class="meet__acts">' +
          '<a class="meet__go meet__go--sm" href="' + gcal + '" target="_blank" rel="noopener"><span>Add to Google Calendar</span>' + I.arrow + '</a>' +
          '<a class="meet__ghost" href="' + icsUrl + '" download="meeting-asraful-hoque.ics">Download .ics</a>' +
        '</div>' +
        '<button type="button" class="meet__ghost meet__ghost--plain" data-close>Close</button>' +
      '</div>';
    els.body.querySelector('.meet__done h3').setAttribute('tabindex', '-1');
    els.body.querySelector('.meet__done h3').focus();
  }

  /* ---------- open and close ---------- */
  function open(e) {
    if (e) e.preventDefault();
    if (!dlg) build();
    else if (!els.body.querySelector('.meet__fields')) { dlg.remove(); dlg = null; build(); } // fresh form after a sent request
    lastFocus = document.activeElement;
    dlg.classList.remove('is-closing');
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('meet-open');
    if (window.__lenis) window.__lenis.stop();
    setTimeout(function () { var n = dlg.querySelector('input[name="name"]'); if (n && window.matchMedia('(pointer: fine)').matches) n.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    if (!dlg || !dlg.open) return;
    dlg.classList.add('is-closing');
    setTimeout(function () {
      dlg.classList.remove('is-closing');
      if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
      document.documentElement.classList.remove('meet-open');
      if (window.__lenis) window.__lenis.start();
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, 220);
  }

  // capture phase, so the page's own "#contact" smooth-scroll handler doesn't run as well
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-meet]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.stopPropagation();
    open(e);
  }, true);
})();
