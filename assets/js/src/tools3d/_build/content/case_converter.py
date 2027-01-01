from content._art import tile, icon_svg, step_table, step_text
from content._dev import area, link_btn


def panel(t):
    return f'''
        <div class="t3-calc" data-case>
          {area('case-in', 'Your text', 'how to speed up your shopify store in 2027', 3, link_btn('data-clear', 'Clear'), ph='Type or paste text…')}
          <p class="t3-hint" data-count></p>
          <ul class="t3-cases" data-cases aria-label="Your text in each case"></ul>
        </div>'''


TOOL = {
    'slug': 'case-converter',
    'name': 'Case Converter & Slug Generator',
    'title': 'Case Converter & URL Slug Generator | Title Case, camelCase & More',
    'desc': 'Convert text to Sentence case, Title Case, UPPERCASE, lowercase, a clean URL slug, camelCase, PascalCase, snake_case, kebab-case or CONSTANT_CASE, and copy it in one click. Brand names like iPhone keep their capitals.',
    'eyebrow': 'Text · Developer · No sign-up',
    'h1': ('CASE', 'CONVERTER'),
    'lead': 'Type once and get your text in ten cases at the same time. Pick one and the split-flap board flips to show it, with a few others below.',
    'badges': ['10 cases + URL slug', 'Keeps iPhone, YouTube', 'Works offline'],
    'hero_icon': '<span class="t3-conv"><b>aa</b><i>→</i><b class="is-on">Aa</b></span>',
    'glow': 'rgba(77, 107, 255, .28)',
    'stage_label': 'A split-flap board that flips to your text in the case you pick, with three other cases below it.',
    'icon': icon_svg('<path d="M3 18 7.5 6 12 18M4.6 14h5.8"/><path d="M15 12.5a2.5 2.5 0 1 1 0 5h-1v-10h1.5a2.2 2.2 0 0 1 0 4.5"/>'),
    'card': 'Convert text to Title Case, sentence case, UPPERCASE, camelCase or a clean URL slug.',
    'tag': 'Text',
    'panel': panel,
    'steps': [
        (step_text(['how to speed up your', 'shopify store']), 'Type or paste your text.'),
        (step_table([('Title Case', 'How to Speed Up…'), ('URL slug', 'how-to-speed-up…')]), 'See it in every case at once.'),
        (step_text(['Copied ✓']), 'Copy the one you need.'),
    ],
    'uses': [
        ('“Is it ‘How to’ or ‘How To’?”', tile('Aa', 'Title Case', '#2f5bff'), 'Blog titles', 'Title Case capitalises the main words and keeps short words like to, of and the in lower case, as most style guides do.'),
        ('“I need a clean link for this post.”', tile('a-b-c', 'URL slug', '#17c3a2'), 'Page addresses', 'The slug drops accents, punctuation and double dashes, so the link is short and readable.'),
        ('“Turn this label into a variable name.”', tile('camel', 'Case', '#ffb01f', '#1a1c24'), 'Code', 'camelCase for JavaScript, snake_case for Python and databases, CONSTANT_CASE for settings.'),
    ],
    'table': {
        'title': 'Which case to use when',
        'cols': ['Case', 'Looks like', 'Used for'],
        'rows': [
            ('Sentence case', 'How to speed up your store', 'App headings, buttons, most UI'),
            ('Title Case', 'How to Speed Up Your Store', 'Blog titles, headlines'),
            ('URL slug', 'how-to-speed-up-your-store', 'Page addresses'),
            ('camelCase', 'speedUpYourStore', 'JavaScript variables'),
            ('PascalCase', 'SpeedUpYourStore', 'Classes, React components'),
            ('snake_case', 'speed_up_your_store', 'Python, database columns'),
            ('kebab-case', 'speed-up-your-store', 'CSS classes, file names'),
            ('CONSTANT_CASE', 'SPEED_UP_YOUR_STORE', 'Constants, .env settings'),
        ],
        'note': 'Words written with inner capitals (iPhone, YouTube, WordPress) keep them in Title and Sentence case.',
    },
    'example': {
        'title': 'One title, three uses',
        'paras': [
            'A blog post called “how to speed up your shopify store in 2027” needs a headline, a link and maybe a component name.',
            'Title Case gives the headline, the slug gives the address, and PascalCase gives a name for a code component.',
        ],
        'math': '<p><span>Title</span><b>How to Speed Up Your Shopify Store in 2027</b></p><p><span>Slug</span><b>how-to-speed-up-your-shopify-store-in-2027</b></p>',
    },
    'mistakes': [
        ('Shouting in UPPERCASE', 'Long text in capitals is harder to read. Keep it for short labels.'),
        ('Changing an old page’s slug', 'A new slug breaks old links. If you change it, add a 301 redirect from the old address.'),
        ('Title-casing every word', 'Capitalising a, of and the looks odd in headlines. Title Case here keeps them small.'),
    ],
    'faq': [
        ('How do I convert text to Title Case?', 'Paste it in the box; the Title Case row shows it. Press Copy.'),
        ('What is a URL slug?', 'The readable part of a link after the domain, such as /blog/how-to-speed-up-your-store/.'),
        ('Does it keep brand names like iPhone?', 'Yes. Words with capitals inside them keep their own spelling.'),
        ('What is the difference between camelCase and PascalCase?', 'camelCase starts with a small letter (speedUp); PascalCase starts with a capital (SpeedUp).'),
        ('Does it work with Bangla?', 'Bangla has no capitals, so case changes do not apply, but the slug and code cases still join the words.'),
        ('Is my text saved?', 'No. Everything happens in your browser.'),
    ],
    'related': ['word-counter', 'url-encoder-decoder', 'remove-duplicate-lines', 'meta-tag-preview'],
}
