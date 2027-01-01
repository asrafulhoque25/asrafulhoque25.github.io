from content._art import step_pair, tile, icon_svg
from content._dev import area, link_btn, check


def panel(t):
    return f'''
        <div class="t3-calc" data-ent>
          {area('ent-plain', 'Text', '5 > 3 &amp; “quotes” cost €10 — ৳1,200', 4, link_btn('data-copy-plain', 'Copy'))}
          <div class="t3-row">{check('data-all', 'Encode every non-ASCII character')}{check('data-named', 'Use names like &amp;amp;copy; where they exist', True)}</div>
          {area('ent-coded', 'HTML', '', 4, link_btn('data-copy-coded', 'Copy'), code=True)}
          <p class="t3-hint" data-count></p>
          <p class="t3-sub">How a browser shows it</p>
          <p class="t3-preview-text" data-preview></p>
        </div>'''


TOOL = {
    'slug': 'html-entity-encoder',
    'name': 'HTML Entity Encoder and Decoder',
    'title': 'HTML Entity Encoder and Decoder: Escape &lt; &gt; &amp; and Special Characters',
    'desc': 'Escape text for HTML (& < > " \') and decode entities like &amp;amp;, &amp;copy; and &amp;#2453; back to text. Optionally encode every non-ASCII character, with named or numeric entities.',
    'eyebrow': 'Developer · HTML · No sign-up',
    'h1': ('HTML', 'ENTITIES'),
    'lead': 'Type text to escape it for HTML, or paste HTML with entities to read it. The split-flap board shows the characters that changed.',
    'badges': ['Named and numeric', 'Both directions', 'Unicode safe'],
    'hero_icon': '<span class="t3-conv"><b>&lt;</b><i>→</i><b class="is-on">&amp;lt;</b></span>',
    'glow': 'rgba(255, 176, 31, .26)',
    'stage_label': 'A split-flap board. The top row shows your text and the bottom row the HTML with entities.',
    'icon': icon_svg('<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="M12 15h.01"/>'),
    'card': 'Escape text for HTML and decode entities like &amp;amp; and &amp;copy; back to text.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>5 &gt; 3 &amp; 2</span></div>', 'Type or paste the text you want to put in a web page.'),
        (step_pair('&lt;', 'text', '&amp;lt;', 'HTML'), 'Characters that break HTML become entities.'),
        ('<div class="m-text"><span>&amp;copy; → ©</span></div>', 'Or paste HTML to turn entities back into text.'),
    ],
    'uses': [
        ('“My code example disappears on the blog.”', tile('<div>', '&lt;div&gt;', '#ffb01f', '#1a1c24'), 'Showing code in a page', 'The browser reads <div> as a tag and hides it. Escaped as &lt;div&gt;, it shows as text.'),
        ('“The email shows &amp;amp; instead of &.”', tile('&amp;amp;', '&', '#2f5bff'), 'Fixing double escaping', 'Paste the text in the HTML box to see what it should read, then escape it only once.'),
        ('“The old system breaks Bangla text.”', tile('ক', '&#2453;', '#17c3a2'), 'Old systems and feeds', 'Tick “Encode every non-ASCII character” to send Bangla or emoji as numeric entities that any system can carry.'),
    ],
    'table': {
        'title': 'Common HTML entities',
        'cols': ['Character', 'Named', 'Numeric', 'Use'],
        'rows': [
            ('&amp;', '&amp;amp;', '&amp;#38;', 'Must be escaped in HTML'),
            ('&lt;', '&amp;lt;', '&amp;#60;', 'Starts a tag'),
            ('&gt;', '&amp;gt;', '&amp;#62;', 'Ends a tag'),
            ('"', '&amp;quot;', '&amp;#34;', 'Inside attribute values'),
            ('(space)', '&amp;nbsp;', '&amp;#160;', 'A space that does not break a line'),
            ('©', '&amp;copy;', '&amp;#169;', 'Copyright'),
            ('—', '&amp;mdash;', '&amp;#8212;', 'Em dash'),
            ('৳', '—', '&amp;#2547;', 'Taka sign (no named entity)'),
        ],
        'note': 'Numeric entities work for every character; named ones exist only for some.',
    },
    'example': {
        'title': 'Escaping a line of code for a blog post',
        'paras': [
            'You want to show the code if (a < b && c) in a page. The browser would read < as the start of a tag.',
            'Escaped, it becomes if (a &amp;lt; b &amp;amp;&amp;amp; c). Put that in the HTML and readers see the original code.',
        ],
        'math': '<p><span>&lt;</span><b>&amp;lt;</b></p><p><span>&amp;&amp;</span><b>&amp;amp;&amp;amp;</b></p>',
    },
    'mistakes': [
        ('Escaping twice', 'Escaping &amp;lt; again gives &amp;amp;lt;, which shows the code instead of the character.'),
        ('Forgetting quotes in attributes', 'A " inside an attribute value ends it early. Escape it as &amp;quot;.'),
        ('Thinking escaping is enough for safety', 'Escaping text for HTML stops it running as code there, but URLs and scripts need their own escaping.'),
    ],
    'faq': [
        ('What are HTML entities?', 'Codes that start with & and end with ; and stand for a character, like &amp;lt; for <.'),
        ('Which characters must be escaped?', '& and < always; > and quotes in attribute values are good practice.'),
        ('Named or numeric entities?', 'Both work. Numeric entities exist for every character; named ones are easier to read.'),
        ('Do I need entities for Bangla?', 'Not in modern UTF-8 pages. Use them only for old systems that break non-English text.'),
        ('Is my text sent anywhere?', 'No. It all runs in your browser.'),
        ('What is &amp;nbsp;?', 'A non-breaking space: it keeps two words on the same line.'),
    ],
    'related': ['url-encoder-decoder', 'base64-encoder-decoder', 'markdown-to-html', 'json-formatter'],
}
