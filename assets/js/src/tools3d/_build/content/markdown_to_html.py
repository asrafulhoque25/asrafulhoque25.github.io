from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn

MD = '# My project\n\nA **fast** website for a *Dhaka* bakery.\n\n## Features\n\n- Online orders\n- Bangla and English\n- [Live demo](https://example.com)\n\n> Fresh bread every morning.\n\n| Item | Price |\n|---|---|\n| Bread | ৳60 |\n| Cake | ৳450 |'


def panel(t):
    return f'''
        <div class="t3-calc" data-md>
          {area('md-in', 'Markdown', MD, 10)}
          <p class="t3-hint" data-stats></p>
          <p class="t3-sub">Preview</p>
          <div class="t3-mdprev" data-preview></div>
          {area('md-out', 'HTML', '', 7, link_btn('data-copy', 'Copy') + ' · ' + link_btn('data-save', 'Download .html'), code=True, readonly=True)}
        </div>'''


TOOL = {
    'slug': 'markdown-to-html',
    'name': 'Markdown to HTML Converter',
    'title': 'Markdown to HTML Converter with Live Preview (Tables, Lists, Code)',
    'desc': 'Convert Markdown to clean HTML with a live preview: headings, bold, italic, links, images, lists, task lists, quotes, code blocks and tables. Copy the HTML or download a page.',
    'eyebrow': 'Developer · Writing · No sign-up',
    'h1': ('MARKDOWN', 'TO HTML'),
    'lead': 'Write or paste Markdown; the preview and the HTML update as you type. Each block shows as a strip on the 3D sheet, headings in blue and list items in green.',
    'badges': ['Live preview', 'Tables and code', 'Safe HTML'],
    'hero_icon': '<span class="t3-conv"><b>#</b><i>→</i><b class="is-on">&lt;h1&gt;</b></span>',
    'glow': 'rgba(77, 107, 255, .26)',
    'stage_label': 'The blocks of your document as strips on a sheet: headings in blue, list items in green, tables in amber.',
    'icon': icon_svg('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 15V9l2.5 3L11 9v6M15 12l2 2.5 2-2.5M17 9v5"/>'),
    'card': 'Turn Markdown into HTML with a live preview, tables and code blocks.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span># Title</span><span>**bold** text</span></div>', 'Write or paste Markdown.'),
        ('<div class="m-text"><span>Title</span><span><b>bold</b> text</span></div>', 'See the formatted preview as you type.'),
        (step_table([('HTML', '&lt;h1&gt;…'), ('Download', 'page.html')]), 'Copy the HTML or download it as a page.'),
    ],
    'uses': [
        ('“My README needs to go on the website.”', tile('README', '→ HTML', '#2f5bff'), 'Docs and READMEs', 'Paste the README and copy clean HTML for your site or CMS.'),
        ('“The CMS only takes HTML.”', tile('.md', '→ <p>', '#17c3a2'), 'Blog posts', 'Write in Markdown, which is faster, then paste the HTML into the editor’s code view.'),
        ('“I need a quick price table.”', tile('| a | b |', 'table', '#ffb01f', '#1a1c24'), 'Tables', 'Markdown tables turn into proper HTML tables with a header row.'),
    ],
    'table': {
        'title': 'Markdown cheat sheet',
        'cols': ['Markdown', 'HTML'],
        'rows': [
            ('# Heading', '&lt;h1&gt;Heading&lt;/h1&gt;'),
            ('**bold**', '&lt;strong&gt;bold&lt;/strong&gt;'),
            ('*italic*', '&lt;em&gt;italic&lt;/em&gt;'),
            ('[text](https://…)', '&lt;a href="https://…"&gt;text&lt;/a&gt;'),
            ('- item', '&lt;ul&gt;&lt;li&gt;item&lt;/li&gt;&lt;/ul&gt;'),
            ('`code`', '&lt;code&gt;code&lt;/code&gt;'),
            ('> quote', '&lt;blockquote&gt;…&lt;/blockquote&gt;'),
            ('---', '&lt;hr&gt;'),
        ],
        'note': 'Raw HTML typed into the Markdown is shown as text, not run, to keep the preview safe.',
    },
    'example': {
        'title': 'A heading and a list',
        'paras': [
            'The Markdown “## Features” followed by “- Online orders” and “- Bangla and English” is three short lines.',
            'It becomes &lt;h2&gt;Features&lt;/h2&gt; and a &lt;ul&gt; with two &lt;li&gt; items: the structure search engines and screen readers need.',
        ],
        'math': '<p><span>## Features</span><b>&lt;h2&gt;</b></p><p><span>- item × 2</span><b>&lt;ul&gt; + 2 &lt;li&gt;</b></p>',
    },
    'mistakes': [
        ('No blank line before a list', 'Some Markdown tools need a blank line before a list. Adding one always works.'),
        ('Expecting raw HTML to run', 'This converter escapes HTML you type, for safety. Add scripts in your site, not in the Markdown.'),
        ('Skipping heading levels', 'Go from # to ## to ###. Jumping from # to #### confuses screen readers and SEO.'),
    ],
    'faq': [
        ('What is Markdown?', 'A simple way to format text with symbols, like # for headings and ** for bold, that turns into HTML.'),
        ('Does it support tables?', 'Yes, GitHub-style tables with a header row.'),
        ('Does it support task lists?', 'Yes: - [ ] and - [x] become ☐ and ☑.'),
        ('Is my text uploaded?', 'No. It is converted in your browser.'),
        ('Can I download the result?', 'Yes, as a small HTML page.'),
        ('Is the HTML safe to paste?', 'Yes. Links only allow http, https, mailto and page links, and raw HTML is escaped.'),
    ],
    'related': ['html-entity-encoder', 'word-counter', 'csv-to-json', 'lorem-ipsum-generator'],
}
