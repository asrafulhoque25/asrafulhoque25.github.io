from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn, check, SWAP

A = 'Dear client,\nThe website will be ready on Friday.\nThe price is 500 USD.\nThanks,\nAsraful'
B = 'Dear client,\nThe website will be ready on Monday.\nThe price is 500 USD.\nIt includes hosting for one year.\nThanks,\nAsraful'


def panel(t):
    return f'''
        <div class="t3-calc" data-diff>
          <div class="t3-two">
            {area('df-a', 'Original', A, 7)}
            {area('df-b', 'Changed', B, 7)}
          </div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--ghost" data-swap-diff>{SWAP} Swap</button>{check('data-case', 'Ignore capitals')}{check('data-space', 'Ignore extra spaces')}</div>
          <p class="t3-stats-line" data-stats></p>
          <div class="t3-out"><label>Differences {link_btn('data-copy', 'Copy')}</label><div class="t3-diffbox" data-out></div></div>
        </div>'''


TOOL = {
    'slug': 'text-diff-checker',
    'name': 'Text Diff Checker (Compare Text)',
    'title': 'Text Diff Checker: Compare Two Texts and Highlight the Differences',
    'desc': 'Paste two versions of a text to see what was added, removed or changed, line by line and word by word. Ignore capitals or extra spaces. Nothing is uploaded.',
    'eyebrow': 'Text · Compare · No sign-up',
    'h1': ('TEXT', 'DIFF'),
    'lead': 'Paste the original and the changed text. Added lines turn green, removed lines red, and inside changed lines the exact words are marked.',
    'badges': ['Line and word level', 'Private, in the browser', 'Works offline'],
    'hero_icon': '<span class="t3-conv"><b>A</b><i>↔</i><b class="is-on">B</b></span>',
    'glow': 'rgba(31, 157, 85, .28)',
    'stage_label': 'The changed lines shown as strips on a sheet: green for added, red for removed.',
    'icon': icon_svg('<path d="M12 3v18"/><path d="M5 8h4M7 6v4"/><path d="M15 8h4"/><path d="M5 16h4M15 16h4M17 14v4"/>'),
    'card': 'Compare two texts and see added, removed and changed words highlighted.',
    'tag': 'Text',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>Version 1</span><span>Version 2</span></div>', 'Paste the original on the left and the new version on the right.'),
        ('<div class="m-text"><span style="color:#ff8a8a">− Friday</span><span style="color:#3ddc97">+ Monday</span></div>', 'Changes are marked at once, down to single words.'),
        (step_table([('Added', '+2'), ('Removed', '−1'), ('Same', '4')]), 'See how many lines were added, removed and kept.'),
    ],
    'uses': [
        ('“What did the client change in the contract?”', tile('+2 −1', 'lines', '#1f9d55'), 'Contracts and quotes', 'Paste both versions and every changed word is marked, so nothing slips through.'),
        ('“Which config line is different on the server?”', tile('.env', 'diff', '#2f5bff'), 'Code and settings', 'Compare two config files or code snippets; tick Ignore extra spaces for indentation changes.'),
        ('“Did the editor change my article?”', tile('A ↔ B', 'words', '#ffb01f', '#1a1c24'), 'Writing and editing', 'See every edit in an article before you approve it.'),
    ],
    'table': {
        'title': 'What the colours mean',
        'cols': ['Mark', 'Meaning'],
        'rows': [
            ('<span style="color:#3ddc97">+ green line</span>', 'Only in the changed text (added)'),
            ('<span style="color:#ff8a8a">− red line</span>', 'Only in the original text (removed)'),
            ('<ins>green word</ins>', 'A word added inside a changed line'),
            ('<del>red word</del>', 'A word removed inside a changed line'),
            ('plain line', 'The same in both'),
        ],
        'note': 'The comparison finds the longest run of lines the two texts share, then marks the rest.',
    },
    'example': {
        'title': 'Spotting a changed date',
        'paras': [
            'Version 1 says “ready on Friday”; version 2 says “ready on Monday” and adds a line about hosting.',
            'The checker shows the date line as one removed and one added line, with Friday and Monday marked inside them, and the hosting line in green. Everything else stays plain.',
        ],
        'math': '<p><span>Changed lines</span><b>1</b></p><p><span>Added lines</span><b>1</b></p><p><span>Unchanged</span><b>4</b></p>',
    },
    'mistakes': [
        ('Comparing texts with different line breaks', 'If one version has each sentence on its own line and the other does not, every line looks changed. Match the line breaks first.'),
        ('Missing changes in spaces', 'Tabs and double spaces count as changes unless you tick Ignore extra spaces.'),
        ('Pasting private documents into online tools that upload', 'This checker never uploads your text, but many others do. Check before you paste contracts anywhere.'),
    ],
    'faq': [
        ('How does the text compare work?', 'It finds the longest sequence of lines the two texts share, and marks the other lines as added or removed. Changed lines are then compared word by word.'),
        ('Is my text uploaded?', 'No. The comparison runs in your browser.'),
        ('Can it ignore capitals and spaces?', 'Yes. Tick Ignore capitals or Ignore extra spaces.'),
        ('How long can the texts be?', 'Up to about 2,000 lines each. Longer texts are slow to compare in a browser.'),
        ('Can I compare Word files?', 'Copy the text out of each file and paste it in.'),
        ('Does it work with Bangla?', 'Yes, with any language.'),
    ],
    'related': ['remove-duplicate-lines', 'word-counter', 'case-converter', 'json-formatter'],
}
