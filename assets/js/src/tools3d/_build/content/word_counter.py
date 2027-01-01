from content._art import tile, icon_svg, step_table, step_text
from content._dev import area, link_btn

SAMPLE = 'A fast website keeps visitors on the page. When a store loads in under three seconds, more shoppers browse the products, add them to the cart and finish the checkout. Slow pages lose those sales before the first image appears.\n\nStart by compressing your images, removing apps you no longer use and testing your homepage on a phone.'


def panel(t):
    stats = ''.join(f'<div class="t3-stat"><b data-s="{k}">0</b><span>{n}</span></div>' for k, n in [('words', 'Words'), ('chars', 'Characters'), ('nospace', 'No spaces'), ('sent', 'Sentences'), ('para', 'Paragraphs'), ('read', 'Reading time')])
    return f'''
        <div class="t3-calc" data-wc>
          {area('wc-text', 'Your text', SAMPLE, 8, link_btn('data-clear', 'Clear'), ph='Type or paste your text here…')}
          <div class="t3-stats t3-stats--6">{stats}</div>
          <ul class="t3-kv t3-kv--2">
            <li><span>Speaking time</span><b data-s="speak">0</b></li>
            <li><span>Words per sentence</span><b data-s="avg">0</b></li>
            <li><span>Readability</span><b data-s="ease">—</b></li>
          </ul>
          <div class="t3-two t3-wc-two">
            <div><p class="t3-sub">Most-used words</p><ul class="t3-bars" data-kw></ul></div>
            <div><p class="t3-sub">Length limits</p><ul class="t3-bars t3-bars--lim" data-limits></ul></div>
          </div>
          <div class="t3-row"><label class="t3-opt" style="max-width:190px">Word goal<input type="number" class="t3-input" data-goal min="0" placeholder="e.g. 1500"></label><p class="t3-stats-line" data-goal-out style="margin:0"></p></div>
        </div>'''


TOOL = {
    'slug': 'word-counter',
    'name': 'Word Counter',
    'title': 'Word Counter & Character Counter | Reading Time and Keyword Density',
    'desc': 'Count words, characters, sentences and paragraphs as you type, with reading and speaking time, Flesch readability, your most-used words and limits for meta tags, X and Instagram. Works with Bangla.',
    'eyebrow': 'Text · Writing · No sign-up',
    'h1': ('WORD', 'COUNTER'),
    'lead': 'Type or paste your text and every count updates as you go. The split-flap board flips to the new numbers, and the bars show when you pass the limit for a meta description or an X post.',
    'badges': ['Reading time', 'Keyword density', 'Works with Bangla'],
    'hero_icon': '<span class="t3-conv"><b>Aa</b><i>→</i><b class="is-on">247</b></span>',
    'glow': 'rgba(77, 107, 255, .28)',
    'stage_label': 'A split-flap board showing your word count, character count, reading time and readability, flipping as you type.',
    'icon': icon_svg('<path d="M4 6h16M4 12h10M4 18h7"/><path d="M17 15v6M14 18h6"/>'),
    'card': 'Count words and characters, with reading time, readability and keyword density.',
    'tag': 'Text',
    'panel': panel,
    'steps': [
        (step_text(['A fast website keeps', 'visitors on the page…']), 'Type or paste your text.'),
        (step_table([('Words', '63'), ('Reading', '17 sec')]), 'Read the counts as you type.'),
        (step_table([('Meta description', '352 / 160'), ('Top word', 'pages')]), 'Check limits and overused words.'),
    ],
    'uses': [
        ('“The assignment must be 1,500 words.”', tile('1,500', 'word goal', '#2f5bff'), 'Essays and reports', 'Set a word goal and the tool tells you how many words are left.'),
        ('“My meta description gets cut off in Google.”', tile('160', 'characters', '#17c3a2'), 'SEO', 'Keep descriptions under about 160 characters and titles under about 60. The bars turn red when you go over.'),
        ('“I keep using the same word.”', tile('4.8%', 'density', '#ffb01f', '#1a1c24'), 'Editing', 'Most-used words shows which words you repeat, so you can swap a few for variety.'),
    ],
    'table': {
        'title': 'Common length limits',
        'cols': ['Where', 'Limit', 'Notes'],
        'rows': [
            ('Google title', 'about 60 characters', 'Cut by width (about 600 px), not an exact count'),
            ('Meta description', 'about 155–160 characters', 'Shorter on phones'),
            ('X post', '280 characters', 'Links count as 23'),
            ('Instagram caption', '2,200 characters', 'Only the first 125 or so show before “more”'),
            ('LinkedIn post', '3,000 characters', 'About 210 show before “see more”'),
            ('Blog post that ranks', '1,200–2,000 words is common', 'Answer the question fully; do not pad'),
        ],
        'note': 'Reading time uses 225 words a minute; speaking time uses 140.',
    },
    'example': {
        'title': 'Working out reading time',
        'paras': [
            'A 1,350-word blog post at 225 words a minute takes 1,350 ÷ 225 = 6 minutes to read.',
            'Read aloud at 140 words a minute, like a video script, it takes about 9 minutes 39 seconds.',
        ],
        'math': '<p><span>1,350 ÷ 225</span><b>6 min read</b></p><p><span>1,350 ÷ 140</span><b>9 min 39 sec aloud</b></p>',
    },
    'mistakes': [
        ('Counting characters without spaces for limits', 'Google, X and Instagram count spaces. Use the Characters number, not No spaces.'),
        ('Chasing a keyword density number', 'There is no magic percentage. Use your main phrase naturally in the title, first paragraph and a few headings.'),
        ('Padding to reach a word count', 'Search engines and readers prefer a clear answer. Add examples and steps, not filler.'),
    ],
    'faq': [
        ('How do I count words in my text?', 'Paste it into the box. Words, characters, sentences and paragraphs update at once.'),
        ('How long should a blog post be?', 'As long as it takes to answer the question well. Many guides that rank are 1,200–2,000 words, but a short, clear answer beats a long, padded one.'),
        ('What keyword density is best?', 'There is no magic number. If one word is far above the rest, the text may read as repetitive.'),
        ('Does it count Bangla words?', 'Yes. Words and sentences (including ।) are counted in any language. Readability is for English only.'),
        ('What is the Flesch reading ease score?', 'A 0–100 score from sentence length and syllables per word. 60 or higher is plain English that most people read easily.'),
        ('Is my text saved?', 'No. Counting happens in your browser and nothing is uploaded.'),
    ],
    'related': ['case-converter', 'meta-tag-preview', 'remove-duplicate-lines', 'lorem-ipsum-generator'],
}
