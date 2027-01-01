from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn, check


def panel(t):
    return f'''
        <div class="t3-calc" data-lorem>
          <div class="t3-opts" style="margin-top:0">
            <label class="t3-opt">How many<input type="number" class="t3-input" data-n value="3" min="1" max="200"></label>
            <label class="t3-opt">Of<select class="t3-input" data-unit><option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></select></label>
            <label class="t3-opt">Language<select class="t3-input" data-lang><option value="latin">Latin (lorem ipsum)</option><option value="bangla">Bangla (বাংলা)</option><option value="english">English words</option></select></label>
            <label class="t3-opt">Format<select class="t3-input" data-fmt><option value="text">Plain text</option><option value="html">HTML paragraphs</option><option value="list">HTML list</option></select></label>
          </div>
          <div class="t3-row">{check('data-lead', 'Start with the classic first line', True)}<button type="button" class="t3-btn t3-btn--accent" data-new>New text</button></div>
          {area('lo-out', 'Placeholder text', '', 9, link_btn('data-copy', 'Copy') + ' · ' + link_btn('data-save', 'Download .txt'), readonly=True)}
          <p class="t3-hint" data-count></p>
        </div>'''


TOOL = {
    'slug': 'lorem-ipsum-generator',
    'name': 'Lorem Ipsum Generator (with Bangla)',
    'title': 'Lorem Ipsum Generator: Paragraphs, Sentences or Words, in Latin, Bangla or English',
    'desc': 'Make lorem ipsum placeholder text by paragraphs, sentences or words, in classic Latin, Bangla (বাংলা) or English-looking words, as plain text, HTML paragraphs or a list.',
    'eyebrow': 'Text · Design · No sign-up',
    'h1': ('LOREM', 'IPSUM'),
    'lead': 'Pick how much text and in which language, then copy it. Bangla dummy text helps you test layouts for Bangla websites, where line heights and word lengths differ.',
    'badges': ['Latin, Bangla, English', 'Text or HTML', 'Works offline'],
    'hero_icon': '<span class="t3-conv"><b>¶</b><i>→</i><b class="is-on">Aa</b></span>',
    'glow': 'rgba(77, 107, 255, .28)',
    'stage_label': 'Sentences of the placeholder text shown as strips on a tilted sheet. New text slides in when you change the settings.',
    'icon': icon_svg('<path d="M4 6h16M4 10h16M4 14h10M4 18h12"/>'),
    'card': 'Placeholder text by paragraphs, sentences or words, in Latin, Bangla or English.',
    'tag': 'Text',
    'panel': panel,
    'steps': [
        ('<div class="m-input"><span>Make</span><b>3 <i>paragraphs</i></b><span class="m-caret"></span></div>', 'Pick how many paragraphs, sentences or words.'),
        ('<div class="m-text"><span>Lorem ipsum dolor…</span><span>আমার সোনার বাংলা…</span></div>', 'Choose Latin, Bangla or English-looking words.'),
        (step_table([('Plain text', 'copy'), ('HTML', '&lt;p&gt;…&lt;/p&gt;'), ('.txt', 'download')]), 'Copy it as text or HTML, or download it.'),
    ],
    'uses': [
        ('“The client hasn’t sent the copy yet.”', tile('¶ × 3', 'placeholder', '#2f5bff'), 'Website mockups', 'Fill the layout with text of about the right length so the design can be judged before the real words arrive.'),
        ('“Will the Bangla headings fit?”', tile('বাংলা', 'dummy text', '#17c3a2'), 'Bangla layouts', 'Bangla letters are taller and words differ in length. Test with Bangla text, not Latin, to see the real fit.'),
        ('“I need 50 words for a product card.”', tile('50', 'words', '#ff4f7b'), 'Cards and lists', 'Pick Words and type 50 to check how long descriptions look.'),
    ],
    'table': {
        'title': 'How much text is typical',
        'cols': ['Place', 'Usual length'],
        'rows': [
            ('Button', '1–3 words'),
            ('Page title', '6–12 words'),
            ('Meta description', 'About 150–160 characters'),
            ('Product card', '20–40 words'),
            ('Paragraph', '40–100 words'),
            ('Blog post', '800–1,500 words'),
        ],
        'note': 'Use real text as soon as you have it: placeholder text can hide problems with long or short real copy.',
    },
    'example': {
        'title': 'Where lorem ipsum comes from',
        'paras': [
            'Lorem ipsum is a scrambled passage from “De finibus bonorum et malorum”, written by Cicero in 45 BC. Printers used it as dummy text from the 1500s.',
            'It looks like real text, with normal word lengths, but nobody reads it, so people look at the layout rather than the words.',
        ],
        'math': '<p><span>Source</span><b>Cicero, 45 BC</b></p><p><span>Used as dummy text</span><b>since the 1500s</b></p>',
    },
    'mistakes': [
        ('Launching with lorem ipsum left in', 'Search the finished site for “lorem” before it goes live. It happens more often than you would think.'),
        ('Testing a Bangla site with Latin text', 'Bangla needs more line height and wraps differently. Test with Bangla text.'),
        ('Designing for perfect lengths', 'Real headlines are often longer or shorter. Try a long and a short version too.'),
    ],
    'faq': [
        ('What does lorem ipsum mean?', 'It is scrambled Latin from a text by Cicero, so it does not mean anything as written.'),
        ('Is the Bangla text real sentences?', 'It is made of real Bangla words in random order, so it looks like Bangla text but does not make sense.'),
        ('Can I get HTML?', 'Yes. Pick HTML paragraphs or HTML list in Format.'),
        ('Is there a limit?', 'Up to 200 paragraphs, sentences or words at a time.'),
        ('Does it need the internet?', 'No. Once the page has loaded it works offline.'),
        ('Will I get the same text again?', 'Yes, until you press New text, so your layout does not change while you work.'),
    ],
    'related': ['word-counter', 'case-converter', 'remove-duplicate-lines', 'text-diff-checker'],
}
