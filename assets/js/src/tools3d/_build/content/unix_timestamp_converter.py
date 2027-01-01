from content._art import step_pair, step_table, svg_box, _label


def panel(t):
    return '''
        <div class="t3-calc" data-ts>
          <div class="t3-now">
            <span>Current Unix time</span>
            <b data-now>0</b>
            <div class="t3-now__acts"><button type="button" class="t3-btn" data-copy-now>Copy</button><button type="button" class="t3-btn t3-btn--ghost" data-use-now>Use it</button></div>
          </div>
          <label class="t3-field" for="ts-in"><span class="t3-field__label">Timestamp <button type="button" class="t3-live" data-live aria-pressed="true">Live</button></span><span class="t3-field__box"><input id="ts-in" inputmode="numeric" autocomplete="off" spellcheck="false" aria-describedby="ts-unit"><b data-unit id="ts-unit">seconds</b></span></label>
          <div class="t3-seg" role="group" aria-label="Unit"><button type="button" data-mode="auto" aria-pressed="true">Auto</button><button type="button" data-mode="s" aria-pressed="false">Seconds</button><button type="button" data-mode="ms" aria-pressed="false">Milliseconds</button></div>
          <label class="t3-opt t3-opt--wide" style="margin-top:16px">Show it in <select class="t3-input" data-tz aria-label="Time zone to show"></select></label>
          <ul class="t3-kv" data-out aria-live="polite"></ul>
          <p class="t3-sub">Date and time to timestamp</p>
          <div class="t3-opts">
            <label class="t3-opt">Date and time<input type="datetime-local" step="1" class="t3-input" data-dt></label>
            <label class="t3-opt">In the time zone<select class="t3-input" data-dt-tz></select></label>
          </div>
          <div class="t3-answer"><p data-dt-out>—</p><div class="t3-now__acts"><button type="button" class="t3-btn" data-copy-dt>Copy</button><button type="button" class="t3-btn t3-btn--ghost" data-show-dt>Show on the clock</button></div></div>
        </div>'''


log = svg_box('<rect x="10" y="24" width="100" height="100" rx="10" fill="#15171f"/><g font-family="ui-monospace, monospace" font-size="9" font-weight="700"><text x="18" y="46" fill="#3ddc97">1798790400</text><text x="18" y="62" fill="#c9ccd6">ERROR db</text><text x="18" y="80" fill="#3ddc97">1798790461</text><text x="18" y="96" fill="#c9ccd6">retry ok</text></g>')
api = svg_box('<rect x="12" y="20" width="96" height="108" rx="10" fill="#f4f2ee"/><g font-family="ui-monospace, monospace" font-size="9" font-weight="700" fill="#1a1c24"><text x="20" y="42">{</text><text x="28" y="58">"expires":</text><text x="28" y="72" fill="#4d6bff">1798876800</text><text x="20" y="88">}</text></g>')
cal = svg_box('<rect x="20" y="26" width="80" height="100" rx="10" fill="#f4f2ee"/><rect x="20" y="26" width="80" height="26" rx="10" fill="#e63329"/>' + _label(60, 44, 'JAN 2038', 12, '#fff') + _label(60, 96, '19', 40) )

TOOL = {
    'slug': 'unix-timestamp-converter',
    'name': 'Unix Timestamp Converter',
    'title': 'Unix Timestamp Converter: Epoch to Date and Date to Timestamp (Any Time Zone)',
    'desc': 'Convert a Unix timestamp to a date and a date to a timestamp, in seconds or milliseconds, in any time zone. Live epoch clock, ISO 8601, UTC and a 3D clock and calendar.',
    'eyebrow': 'Developer · Time · No sign-up',
    'h1': ('UNIX', 'TIMESTAMP'),
    'lead': 'Paste a timestamp and read the date, in your time zone or any other. Or pick a date and get the timestamp. The 3D clock and calendar show the moment.',
    'badges': ['Seconds or milliseconds', 'Every time zone', 'Live epoch clock'],
    'hero_icon': '<span class="t3-conv"><b>1798…</b></span>',
    'glow': 'rgba(77, 107, 255, .3)',
    'stage_label': 'A 3D clock and a flip calendar showing the date and time of the timestamp.',
    'icon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    'card': 'Turn Unix timestamps into dates and dates into timestamps, in any time zone, with a 3D clock.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'quiet': True,  # the clock ticks every second, so no flash on each change
    'steps': [
        ('<div class="m-input"><span>Timestamp</span><b>1798761600</b><span class="m-caret"></span></div>', 'Paste a timestamp. It works out by itself whether it is in seconds or milliseconds.'),
        (step_table([('UTC', 'Fri, 01 Jan 2027'), ('ISO 8601', '2027-01-01T00:00Z'), ('Relative', 'today')]), 'Read the date in UTC, ISO 8601, your time zone, or any zone you pick.'),
        (step_pair('1 Jan 2027', '00:00 UTC', '1798761600', 'seconds'), 'Or go the other way: pick a date, time and zone to get the timestamp.'),
    ],
    'uses': [
        ('“The log says 1798790461. When did it fail?”', log, 'Reading server logs', 'Paste the number to see the exact date and time, in UTC and in your own time zone, and how long ago it was.'),
        ('“The API token expires at 1798876800.”', api, 'Checking an API response', 'That is 2 January 2027, 00:00 UTC. The relative time tells you how long the token has left.'),
        ('“When does the 2038 problem happen?”', cal, 'The year 2038 problem', 'Old systems store time in a signed 32-bit number, which runs out at 2147483647: 19 January 2038, 03:14:07 UTC.'),
    ],
    'table': {
        'title': 'Timestamps worth knowing',
        'cols': ['Moment', 'Unix time (seconds)', 'Date (UTC)'],
        'rows': [
            ('The Unix epoch', '0', '1 Jan 1970, 00:00:00'),
            ('One billion seconds', '1000000000', '9 Sep 2001, 01:46:40'),
            ('Start of 2026', '1767225600', '1 Jan 2026, 00:00:00'),
            ('Start of 2027', '1798761600', '1 Jan 2027, 00:00:00'),
            ('Two billion seconds', '2000000000', '18 May 2033, 03:33:20'),
            ('The 32-bit limit', '2147483647', '19 Jan 2038, 03:14:07'),
        ],
        'note': 'A day is 86,400 seconds, an hour is 3,600 and a week is 604,800. Unix time does not count leap seconds.',
    },
    'example': {
        'title': 'Seconds or milliseconds?',
        'paras': [
            'A JavaScript app sends 1798761600000 and a PHP app sends 1798761600. Both mean the same moment: JavaScript counts milliseconds, PHP counts seconds.',
            'The quick check is the length. Around now, a timestamp in seconds has 10 digits and one in milliseconds has 13. Divide milliseconds by 1,000 to get seconds. The converter spots this by itself on Auto.',
        ],
        'math': '<p><span>1798761600000 ms</span><b>13 digits</b></p><p><span>÷ 1,000</span><b>1798761600 s</b></p><p><span>Both are</span><b>1 Jan 2027 UTC</b></p>',
    },
    'mistakes': [
        ('Mixing seconds and milliseconds', 'Reading milliseconds as seconds puts the date tens of thousands of years in the future. Count the digits: 10 for seconds, 13 for milliseconds.'),
        ('Forgetting the time zone', 'A timestamp is always UTC. The same number is a different clock time in Dhaka and in New York, so say which zone you mean when you share a date.'),
        ('Storing time in 32 bits', 'A signed 32-bit number runs out on 19 January 2038. Use 64-bit integers or a proper date type.'),
    ],
    'faq': [
        ('What is a Unix timestamp?', 'The number of seconds since 1 January 1970, 00:00:00 UTC, called the Unix epoch. It is the same everywhere in the world at the same moment.'),
        ('How do I get the current timestamp in JavaScript?', 'Math.floor(Date.now() / 1000) gives seconds. Date.now() on its own gives milliseconds.'),
        ('How do I get it in PHP or Python?', 'PHP: time(). Python: int(time.time()) after import time.'),
        ('Does Unix time count leap seconds?', 'No. Every day is treated as exactly 86,400 seconds.'),
        ('Why is my date off by a few hours?', 'The timestamp is UTC and your date is being shown in another time zone. Pick the zone you expect in "Show it in".'),
        ('Can a timestamp be negative?', 'Yes. Negative numbers are dates before 1970. −86400 is 31 December 1969.'),
    ],
    'related': ['base64-encoder-decoder', 'color-converter', 'json-formatter', 'oz-to-ml'],
}
