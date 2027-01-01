from content._art import tile, icon_svg, step_table
from content._dev import link_btn

TEXT = 'Call 01712-345678 or 01998-765432.\nEmail: hello@example.com, sales@shop.com.bd\nOrder #1042 shipped on 2027-01-01.'


def panel(t):
    ex = [('Emails', r'[\w.+-]+@[\w-]+(\.[\w-]+)+'), ('BD mobile', r'01[3-9]\d{2}-?\d{6}'), ('Dates', r'\d{4}-\d{2}-\d{2}'), ('Numbers', r'\d+'), ('Words', r'\b\w+\b')]
    btns = ''.join(f'<button type="button" class="t3-btn t3-btn--ghost" data-ex="{p.replace(chr(34), "&quot;")}">{n}</button>' for n, p in ex)
    flags = ''.join(f'<label class="t3-check"><input type="checkbox" data-f="{f}"{" checked" if f in "g" else ""}> {f} <small>{d}</small></label>' for f, d in [('g', 'all'), ('i', 'ignore case'), ('m', 'multi-line'), ('s', 'dot all'), ('u', 'unicode')])
    return f'''
        <div class="t3-calc" data-rx>
          <label class="t3-field"><span class="t3-field__label">Pattern {link_btn('data-copy', 'Copy')}</span><span class="t3-field__box t3-rxbox"><b>/</b><input id="rx-p" class="t3-code" value="01[3-9]\\d{{2}}-?\\d{{6}}" spellcheck="false" autocomplete="off" aria-label="Regular expression"><b>/</b></span></label>
          <div class="t3-row">{flags}</div>
          <div class="t3-row"><span class="t3-hint" style="margin:0">Examples:</span>{btns}</div>
          <p class="t3-err" data-err hidden></p>
          <div class="t3-out"><label for="rx-t">Test text <span data-count></span></label><textarea id="rx-t" class="t3-area" rows="5" spellcheck="false">{TEXT}</textarea></div>
          <div class="t3-hl" data-hl aria-live="polite"></div>
          <p class="t3-sub">Matches and groups</p>
          <div class="t3-tablewrap"><table class="t3-kvtable t3-rxtable"><thead><tr><th>#</th><th>Match</th><th>Groups</th><th>At</th></tr></thead><tbody data-list></tbody></table></div>
          <div class="t3-out"><label for="rx-r">Replace with <small>($1 for group 1)</small></label><input id="rx-r" class="t3-input t3-code" value="[phone]"></div>
          <pre class="t3-pre" data-out></pre>
        </div>'''


TOOL = {
    'slug': 'regex-tester',
    'name': 'Regex Tester',
    'title': 'Regex Tester Online: Test JavaScript Regular Expressions, Groups and Replace',
    'desc': 'Test JavaScript regular expressions live: matches highlighted in your text, every match and capture group listed, flags g i m s u, ready-made patterns for emails, Bangladeshi mobile numbers and dates, and a replace preview.',
    'eyebrow': 'Developer · Text · No sign-up',
    'h1': ('REGEX', 'TESTER'),
    'lead': 'Type a pattern and see every match light up in your text, with its groups and a replace preview. Lines that match glow green on the 3D sheet.',
    'badges': ['Live highlighting', 'Groups and replace', 'Handy examples'],
    'hero_icon': '<span class="t3-conv"><b>/\\d+/</b></span>',
    'glow': 'rgba(31, 157, 85, .26)',
    'stage_label': 'Your test text as strips on a sheet; lines with a match turn green.',
    'icon': icon_svg('<path d="M17 3v10M12.7 5.5l8.6 5M12.7 10.5l8.6-5"/><circle cx="6" cy="18" r="3"/>'),
    'card': 'Test regular expressions live, with highlighted matches, groups and replace.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>/\\d{4}-\\d{2}/</span></div>', 'Type a pattern, or pick an example.'),
        ('<div class="m-text"><span>on <mark>2027-01</mark>-01</span></div>', 'Matches light up in the test text as you type.'),
        (step_table([('Matches', '2'), ('$1', 'first group')]), 'Check the groups and try a replacement.'),
    ],
    'uses': [
        ('“Pull every phone number out of this text.”', tile('017…', 'phones', '#1f9d55'), 'Finding data', 'The BD mobile example matches numbers like 01712-345678, with or without the dash.'),
        ('“Is this form check right?”', tile('@', 'emails', '#2f5bff'), 'Form validation', 'Paste good and bad examples, one per line, and tick m to test each line with ^ and $.'),
        ('“Change every date to day/month/year.”', tile('$3/$2/$1', 'replace', '#ffb01f', '#1a1c24'), 'Search and replace', 'Use (\\d{4})-(\\d{2})-(\\d{2}) and replace with $3/$2/$1.'),
    ],
    'table': {
        'title': 'Regex basics',
        'cols': ['Pattern', 'Matches'],
        'rows': [
            ('<code>\\d</code>', 'A digit, 0–9'),
            ('<code>\\w</code>', 'A letter, digit or _'),
            ('<code>\\s</code>', 'A space, tab or line break'),
            ('<code>.</code>', 'Any character except a line break'),
            ('<code>+ * ?</code>', 'One or more, zero or more, optional'),
            ('<code>{2,4}</code>', 'Between 2 and 4 times'),
            ('<code>^ $</code>', 'Start and end (of the line with m)'),
            ('<code>( )</code>', 'A group you can reuse as $1, $2…'),
        ],
        'note': 'This tester uses JavaScript’s regex engine, the same one browsers and Node.js use.',
    },
    'example': {
        'title': 'Matching a Bangladeshi mobile number',
        'paras': [
            'Mobile numbers start 013 to 019 and have 11 digits. The pattern 01[3-9]\\d{2}-?\\d{6} reads: 01, one digit from 3 to 9, two more digits, an optional dash, then six digits.',
            'It matches 01712-345678 and 01998765432, but not 01212-345678 (012 is not a mobile prefix).',
        ],
        'math': '<p><span>01[3-9]</span><b>017</b></p><p><span>\\d{2}-?</span><b>12-</b></p><p><span>\\d{6}</span><b>345678</b></p>',
    },
    'mistakes': [
        ('Forgetting the g flag', 'Without g only the first match is found and replaced.'),
        ('Greedy .*', '.* grabs as much as it can. Use .*? to stop at the first possible end.'),
        ('Not escaping dots', 'A . matches any character. To match a real dot, write \\.'),
    ],
    'faq': [
        ('Which regex flavour is this?', 'JavaScript (ECMAScript), as used in browsers and Node.js.'),
        ('What do the flags mean?', 'g finds all matches, i ignores case, m makes ^ and $ work per line, s lets . match line breaks, u turns on full Unicode.'),
        ('How do I use groups in the replacement?', 'Write $1, $2 and so on, or $<name> for named groups.'),
        ('Why does my pattern freeze some testers?', 'Some patterns take a very long time on long text. This tester stops after 5,000 matches.'),
        ('Can I share a pattern?', 'Yes. The pattern and flags are saved in the page link.'),
        ('Is my text uploaded?', 'No. It all runs in your browser.'),
    ],
    'related': ['text-diff-checker', 'remove-duplicate-lines', 'url-encoder-decoder', 'json-formatter'],
}
