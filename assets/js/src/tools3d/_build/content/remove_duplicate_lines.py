from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn, check

SAMPLE = 'banana\napple\nmango\napple\n  banana  \n\nguava\nMango\nlitchi'


def panel(t):
    return f'''
        <div class="t3-calc" data-clean>
          {area('cl-in', 'Your lines', SAMPLE, 7)}
          <div class="t3-row">{check('data-o="dedupe"', 'Remove duplicates', True)}{check('data-o="trim"', 'Trim spaces', True)}{check('data-o="empty"', 'Remove empty lines', True)}{check('data-o="case"', 'Ignore capitals')}</div>
          <label class="t3-opt" style="margin-top:14px">Order<select class="t3-input" data-sort><option value="keep">Keep the original order</option><option value="az">Sort A to Z</option><option value="za">Sort Z to A</option><option value="len">Shortest first</option><option value="rev">Reverse</option><option value="shuffle">Shuffle</option></select></label>
          <p class="t3-stats-line" data-stats></p>
          {area('cl-out', 'Clean lines', '', 7, link_btn('data-copy', 'Copy') + ' · ' + link_btn('data-use', 'Use as input') + ' · ' + link_btn('data-save', 'Download'), readonly=True)}
        </div>'''


TOOL = {
    'slug': 'remove-duplicate-lines',
    'name': 'Remove Duplicate Lines (Text Cleaner)',
    'title': 'Remove Duplicate Lines Online: Dedupe, Trim, Remove Empty Lines and Sort',
    'desc': 'Paste a list and remove duplicate lines, extra spaces and empty lines, then sort A–Z, Z–A, by length, reverse or shuffle. Ignore capitals if you like. Nothing is uploaded.',
    'eyebrow': 'Text · Lists · No sign-up',
    'h1': ('REMOVE', 'DUPLICATES'),
    'lead': 'Paste any list, one item per line. Duplicates lift off the 3D sheet and the rest slide into order. Copy or download the clean list.',
    'badges': ['Dedupe and sort', 'Ignore capitals', 'Works offline'],
    'hero_icon': '<span class="t3-conv"><b>2×</b><i>→</i><b class="is-on">1×</b></span>',
    'glow': 'rgba(255, 176, 31, .26)',
    'stage_label': 'Your lines as strips on a sheet. Duplicate and empty lines lift off, and the rest slide into the chosen order.',
    'icon': icon_svg('<path d="M4 6h10M4 12h10M4 18h6"/><path d="m16 15 5 5M21 15l-5 5"/>'),
    'card': 'Remove duplicate and empty lines, trim spaces and sort any list.',
    'tag': 'Text',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>apple</span><span>apple</span><span>mango</span></div>', 'Paste your list, one item per line.'),
        ('<div class="m-text"><span style="color:#ffb01f">× apple</span><span>mango</span></div>', 'Duplicates, extra spaces and empty lines go.'),
        (step_table([('In', '9 lines'), ('Out', '5 lines'), ('Removed', '4')]), 'Sort if you like, then copy or download.'),
    ],
    'uses': [
        ('“The email list has the same address many times.”', tile('1,240', '→ 980 emails', '#2f5bff'), 'Email and phone lists', 'Tick Ignore capitals so Rahim@Mail.com and rahim@mail.com count as one.'),
        ('“I merged two keyword lists.”', tile('A–Z', 'keywords', '#17c3a2'), 'SEO keyword lists', 'Remove repeats and sort A to Z to see the real number of keywords.'),
        ('“The exported data has blank rows.”', tile('∅', 'empty lines', '#ffb01f', '#1a1c24'), 'Cleaning exports', 'Remove empty lines and trim spaces before pasting data into a spreadsheet.'),
    ],
    'table': {
        'title': 'What each option does',
        'cols': ['Option', 'What it does'],
        'rows': [
            ('Remove duplicates', 'Keeps the first copy of each line, drops the rest'),
            ('Trim spaces', 'Removes spaces at the start and end, and turns runs of spaces into one'),
            ('Remove empty lines', 'Drops lines with nothing but spaces'),
            ('Ignore capitals', 'Treats Apple and apple as the same'),
            ('Sort A to Z', 'Alphabetical, with numbers in natural order (2 before 10)'),
            ('Shuffle', 'Random order, for draws and tests'),
        ],
        'note': 'The first time a line appears is the one kept, so the original order is kept unless you sort.',
    },
    'example': {
        'title': 'Cleaning a list of fruit',
        'paras': [
            'The list has nine lines: banana, apple, mango, apple, “  banana  ” with spaces, an empty line, guava, Mango and litchi.',
            'With trim, duplicates and empty lines removed, and Ignore capitals on, five lines remain: banana, apple, mango, guava, litchi.',
        ],
        'math': '<p><span>Lines in</span><b>9</b></p><p><span>Duplicates</span><b>3</b></p><p><span>Empty</span><b>1</b></p><p><span>Lines out</span><b>5</b></p>',
    },
    'mistakes': [
        ('Leaving spaces on', 'apple and “apple ” look the same but count as different. Keep Trim spaces on.'),
        ('Sorting numbers as text', 'Plain text sorting puts 10 before 2. This tool sorts numbers in natural order.'),
        ('Removing duplicates that matter', 'In some lists, like order lines, repeats are real. Check before you delete.'),
    ],
    'faq': [
        ('How do I remove duplicate lines?', 'Paste your text, keep Remove duplicates ticked, and copy the clean list.'),
        ('Which copy of a duplicate is kept?', 'The first one, in its original position.'),
        ('Can it ignore capital letters?', 'Yes. Tick Ignore capitals.'),
        ('How many lines can it handle?', 'Tens of thousands of lines, in your browser.'),
        ('Is my list uploaded?', 'No. It never leaves your device.'),
        ('Can I remove duplicates in Excel instead?', 'Yes, with Data → Remove Duplicates, but pasting here is faster for a quick list.'),
    ],
    'related': ['text-diff-checker', 'word-counter', 'case-converter', 'lorem-ipsum-generator'],
}
