from content._art import step_pair, step_table, tile, icon_svg


def panel(t):
    return '''
        <div class="t3-calc" data-tz>
          <div class="t3-tz-row">
            <label class="t3-opt">From<select class="t3-input" data-from aria-label="From time zone"></select></label>
            <button type="button" class="t3-swap" data-swap aria-label="Swap the two time zones"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"/><path d="M3 8h13a4 4 0 0 1 4 4"/><path d="m17 20 4-4-4-4"/><path d="M21 16H8a4 4 0 0 1-4-4"/></svg></button>
            <label class="t3-opt">To<select class="t3-input" data-to aria-label="To time zone"></select></label>
          </div>
          <label class="t3-opt" style="margin-top:14px">Date and time in the first city<input type="datetime-local" id="tz-dt" class="t3-input"></label>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--ghost" data-now>Now</button><button type="button" class="t3-btn t3-btn--ghost" data-plus="-1">−1 hour</button><button type="button" class="t3-btn t3-btn--ghost" data-plus="1">+1 hour</button></div>
          <div class="t3-now t3-tz-big"><span>Time there</span><b data-big>—</b><p data-big-date></p></div>
          <p class="t3-formula" data-diff></p>
          <div class="t3-answer"><p data-answer aria-live="polite"></p><button type="button" class="t3-btn" data-copy>Copy</button></div>
          <p class="t3-sub">Working hours that overlap</p>
          <div class="t3-hours" data-rows></div>
          <p class="t3-hint" data-both></p>
          <p class="t3-sub">The same moment in other cities</p>
          <ul class="t3-units t3-units--tz" data-others></ul>
        </div>'''


TOOL = {
    'slug': 'time-zone-converter',
    'name': 'Time Zone Converter',
    'title': 'Time Zone Converter: Bangladesh Time to New York, London, Dubai and More',
    'desc': 'Convert a time between any two time zones, with daylight saving handled. See the hour difference, shared working hours for meetings and the time in other big cities. Two 3D clocks show both times.',
    'eyebrow': 'Converter · Time · Daylight saving included',
    'h1': ('TIME', 'ZONES'),
    'lead': 'Pick two cities and a time. See the time in the other city, how many hours apart they are, and which working hours you share. Two clocks show both, dark at night.',
    'badges': ['Every time zone', 'Meeting overlap', 'Daylight saving'],
    'hero_icon': '<span class="t3-conv"><b>DAC</b><i>→</i><b class="is-on">NYC</b></span>',
    'glow': 'rgba(77, 107, 255, .3)',
    'quiet': False,
    'stage_label': 'Two 3D wall clocks side by side, one for each city. Each face is light in the daytime and dark at night, with the city name under it.',
    'icon': icon_svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>'),
    'card': 'Convert times between cities, find shared working hours, and see two 3D clocks.',
    'tag': 'Converter',
    'panel': panel,
    'steps': [
        ('<div class="m-input"><span>From</span><b>Dhaka</b><span class="m-caret"></span></div>', 'Pick the city you are in and the city you want to know about.'),
        (step_pair('9:00 PM', 'Dhaka', '10:00 AM', 'New York'), 'Set a date and time. The other city’s time appears at once.'),
        (step_table([('Difference', '11 hours'), ('Shared hours', '0'), ('London', '3:00 PM')]), 'Check shared working hours and other cities.'),
    ],
    'uses': [
        ('“The client in New York wants a call at 10 am their time.”', tile('10 AM NY', '9 PM Dhaka', '#2f5bff'), 'Calls with clients abroad', 'In winter New York is 11 hours behind Dhaka, so 10 am there is 9 pm in Dhaka. In summer the gap is 10 hours.'),
        ('“When can the whole team meet?”', tile('9–6', 'overlap', '#17c3a2'), 'Team meetings', 'The working-hours bars show which hours are between 9 am and 6 pm in both cities.'),
        ('“The webinar starts at 3 pm London time.”', tile('3 PM UK', '9 PM Dhaka', '#ff4f7b'), 'Online events', 'London is 6 hours behind Dhaka in winter and 5 hours in summer. The tool picks the right one for the date.'),
    ],
    'table': {
        'title': 'Bangladesh time (UTC+6) and other cities',
        'cols': ['City', 'UTC offset', 'Difference from Dhaka'],
        'rows': [
            ('Kolkata, Delhi', 'UTC+5:30', '30 minutes behind'),
            ('Dubai', 'UTC+4', '2 hours behind'),
            ('Riyadh', 'UTC+3', '3 hours behind'),
            ('London', 'UTC+0 (UTC+1 in summer)', '6 hours behind (5 in summer)'),
            ('New York', 'UTC−5 (UTC−4 in summer)', '11 hours behind (10 in summer)'),
            ('Los Angeles', 'UTC−8 (UTC−7 in summer)', '14 hours behind (13 in summer)'),
            ('Kuala Lumpur, Singapore', 'UTC+8', '2 hours ahead'),
            ('Tokyo', 'UTC+9', '3 hours ahead'),
            ('Sydney', 'UTC+10 (UTC+11 in summer)', '4 hours ahead (5 in their summer)'),
        ],
        'note': 'Bangladesh does not use daylight saving time. The UK, the US and Australia change their clocks, so the gap changes during the year.',
    },
    'example': {
        'title': 'Planning a call with New York',
        'paras': [
            'You are in Dhaka (UTC+6). It is January, so New York is on UTC−5. The gap is 6 − (−5) = 11 hours.',
            'A 9 am call in New York is 9 + 11 = 20:00, 8 pm in Dhaka. In July New York moves to UTC−4, the gap becomes 10 hours, and the same call is at 7 pm.',
        ],
        'math': '<p><span>UTC+6 minus UTC−5</span><b>11 hours</b></p><p><span>9 am + 11 h</span><b>8 pm in Dhaka</b></p>',
    },
    'mistakes': [
        ('Forgetting daylight saving', 'The US, UK, Europe and Australia move their clocks by an hour for part of the year. Pick the date, not just the time.'),
        ('Mixing up the day', 'A Monday evening call from Dhaka can be Monday morning in New York, but a late-night one can fall on the day before there.'),
        ('Writing EST all year', 'EST is winter time only. In summer New York is on EDT. Writing “New York time” avoids the mistake.'),
    ],
    'faq': [
        ('What is the time difference between Bangladesh and the USA?', 'It depends on the city. New York is 11 hours behind Dhaka in winter and 10 in summer. Los Angeles is 14 hours behind in winter and 13 in summer.'),
        ('What is Bangladesh’s time zone?', 'Bangladesh Standard Time, UTC+6, with no daylight saving.'),
        ('Does this handle daylight saving time?', 'Yes. It uses your browser’s up-to-date time zone data, so the right offset is used for the date you pick.'),
        ('How do I find a good meeting time?', 'Look at the working-hours bars. Hours marked in both rows are between 9 am and 6 pm in both cities.'),
        ('Can I share the result?', 'Yes. The two cities are saved in the page link, so you can copy the address and send it.'),
        ('Is anything sent anywhere?', 'No. It all runs in your browser.'),
    ],
    'related': ['unix-timestamp-converter', 'miles-to-km', 'land-area-converter', 'kmh-to-mph'],
}
