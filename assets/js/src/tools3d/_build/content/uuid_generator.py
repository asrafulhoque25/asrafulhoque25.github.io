from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn, check


def panel(t):
    return f'''
        <div class="t3-calc" data-uuid>
          <div class="t3-opts" style="margin-top:0">
            <label class="t3-opt">Version<select class="t3-input" data-ver><option value="4">Version 4 (random)</option><option value="7">Version 7 (time-ordered)</option></select></label>
            <label class="t3-opt">How many<input type="number" class="t3-input" data-n value="5" min="1" max="1000"></label>
          </div>
          <div class="t3-row">{check('data-o="upper"', 'Capitals')}{check('data-o="nohyphen"', 'No hyphens')}{check('data-o="braces"', '{{Braces}}')}{check('data-o="quotes"', 'Quotes and commas')}</div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent" data-new>Make new UUIDs</button></div>
          {area('uu-out', 'UUIDs', '', 6, link_btn('data-copy', 'Copy all') + ' · ' + link_btn('data-save', 'Download'), code=True, readonly=True)}
          <p class="t3-sub">Check a UUID</p>
          <label class="t3-field"><span class="t3-field__box" style="height:56px"><input id="uu-check" class="t3-code" placeholder="Paste a UUID to read its version" spellcheck="false" style="font-size:15px"></span></label>
          <div data-info style="margin-top:10px"></div>
        </div>'''


TOOL = {
    'slug': 'uuid-generator',
    'name': 'UUID Generator (v4 and v7)',
    'title': 'UUID Generator: Random v4 and Time-Ordered v7 UUIDs in Bulk, with a Checker',
    'desc': 'Make random version 4 or time-ordered version 7 UUIDs (GUIDs), up to 1,000 at a time, in capitals, without hyphens, in braces or quoted. Check any UUID’s version and v7 creation time.',
    'eyebrow': 'Developer · IDs · No sign-up',
    'h1': ('UUID', 'GENERATOR'),
    'lead': 'Press the button for new UUIDs, made with your browser’s secure random numbers. The split-flap board shows the parts of the first one.',
    'badges': ['v4 and v7', 'Up to 1,000', 'Secure random'],
    'hero_icon': '<span class="t3-conv"><b>ID</b><i>→</i><b class="is-on">v4</b></span>',
    'glow': 'rgba(61, 220, 151, .26)',
    'stage_label': 'A split-flap board showing the first UUID in three rows: the time or random part, the version and variant, and the last twelve digits.',
    'icon': icon_svg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10v4M11 10v4M15 10h2v4h-2z"/>'),
    'card': 'Make random v4 or time-ordered v7 UUIDs in bulk, and check a UUID’s version.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-input"><span>Version</span><b>v4</b><span class="m-caret"></span></div>', 'Pick version 4 (random) or 7 (sorted by time) and how many.'),
        ('<div class="m-text"><span>3f2a…-4c1e-…</span></div>', 'New UUIDs appear, made from secure random numbers.'),
        (step_table([('Capitals', 'on'), ('Hyphens', 'off'), ('Quotes', 'on')]), 'Change the format, then copy or download them.'),
    ],
    'uses': [
        ('“I need IDs for test records.”', tile('× 100', 'UUIDs', '#17c3a2'), 'Test data', 'Make 100 UUIDs at once with quotes and commas, ready to paste into code or SQL.'),
        ('“Which UUID should my database use?”', tile('v7', 'sorted by time', '#2f5bff'), 'Database keys', 'Version 7 starts with the time, so new rows sort together and indexes stay fast. Version 4 is fully random.'),
        ('“When was this v7 ID made?”', tile('v7', '→ date', '#ffb01f', '#1a1c24'), 'Reading IDs', 'Paste it in the checker: the first 48 bits are the creation time in milliseconds.'),
    ],
    'table': {
        'title': 'UUID versions',
        'cols': ['Version', 'Made from', 'Use it for'],
        'rows': [
            ('v1', 'Time and the computer’s MAC address', 'Old systems (it can reveal the machine)'),
            ('v4', '122 random bits', 'General IDs; the most common'),
            ('v5', 'A name hashed with SHA-1', 'The same ID for the same name every time'),
            ('v7', 'Unix time in ms, then random bits', 'Database keys that sort by time'),
            ('Nil', 'All zeros', 'Meaning “no value”'),
        ],
        'note': 'A UUID has 32 hex digits in groups of 8-4-4-4-12. The 13th digit is the version.',
    },
    'example': {
        'title': 'How unlikely is a repeated v4 UUID?',
        'paras': [
            'A v4 UUID has 122 random bits, so there are about 5.3 × 10³⁶ possible values.',
            'You would need to make about a billion UUIDs every second for around 85 years before the chance of even one repeat reached 50%.',
        ],
        'math': '<p><span>Random bits</span><b>122</b></p><p><span>Possible values</span><b>about 5.3 × 10³⁶</b></p>',
    },
    'mistakes': [
        ('Using UUIDs as secrets', 'A UUID is an ID, not a password or key. Use a proper token for security.'),
        ('Random v4 keys on big tables', 'Random keys scatter inserts across the index. v7 keeps new rows together.'),
        ('Comparing with different capitals', 'UUIDs are not case-sensitive, but some code compares them as strings. Pick one style.'),
    ],
    'faq': [
        ('What is a UUID?', 'A Universally Unique Identifier: a 128-bit number written as 32 hex digits, used as an ID that is unique without a central list.'),
        ('Is a GUID the same as a UUID?', 'Yes. GUID is Microsoft’s name for the same thing.'),
        ('Are these UUIDs secure?', 'They use your browser’s cryptographic random numbers, so they cannot be guessed. They are still IDs, not passwords.'),
        ('What is UUID v7?', 'A newer version (RFC 9562, 2024) that starts with the time in milliseconds, so IDs sort by when they were made.'),
        ('Are they made on a server?', 'No. They are made in your browser, and nothing is stored.'),
        ('Can two people get the same UUID?', 'In practice, no. The chance is far too small to matter.'),
    ],
    'related': ['hash-generator', 'password-generator', 'unix-timestamp-converter', 'jwt-decoder'],
}
