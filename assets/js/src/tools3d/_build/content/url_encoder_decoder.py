from content._art import step_pair, tile, icon_svg
from content._dev import area, link_btn, SWAP


def panel(t):
    return f'''
        <div class="t3-calc" data-url>
          <div class="t3-seg" role="group" aria-label="What to encode" style="margin-top:0"><button type="button" data-mode="component">Text or parameter</button><button type="button" data-mode="full">Whole URL</button><button type="button" data-mode="form">Form (+ for spaces)</button></div>
          {area('url-plain', 'Text', 'https://example.com/search?q=ঢাকা &amp; coffee', 4, link_btn('data-copy-plain', 'Copy'))}
          <div class="t3-midrow"><button type="button" class="t3-swap" data-swap-url aria-label="Swap the boxes">{SWAP}</button><span data-count></span></div>
          {area('url-coded', 'Encoded', '', 4, link_btn('data-copy-coded', 'Copy'), code=True)}
          <p class="t3-err" data-err hidden></p>
          <p class="t3-sub">Parts of the link</p>
          <div data-parts></div>
        </div>'''


TOOL = {
    'slug': 'url-encoder-decoder',
    'name': 'URL Encoder and Decoder',
    'title': 'URL Encoder and Decoder Online (Percent Encoding) with a URL Parser',
    'desc': 'Encode text for a URL and decode %20-style codes back to text, live in both directions. Encode a parameter or a whole URL, use + for spaces, and see a link split into its parts and query parameters.',
    'eyebrow': 'Developer · Encoding · No sign-up',
    'h1': ('URL', 'ENCODE'),
    'lead': 'Type text or paste an encoded link; the other box fills in as you type. The split-flap board flips each character into its encoded form, and the link is split into its parts.',
    'badges': ['Both directions, live', 'Unicode and Bangla', 'Query parameters'],
    'hero_icon': '<span class="t3-conv"><b>a b</b><i>→</i><b class="is-on">a%20b</b></span>',
    'glow': 'rgba(77, 107, 255, .3)',
    'stage_label': 'A split-flap board. The top row shows your text and the bottom row its URL-encoded form; tiles flip when a character changes.',
    'icon': icon_svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
    'card': 'Encode and decode URLs and query parameters live, and split a link into its parts.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>ঢাকা coffee</span></div>', 'Type text, or paste an encoded link in the lower box.'),
        (step_pair('ঢ', 'text', '%E0%A6%A2', 'encoded'), 'Each special character becomes % codes for its UTF-8 bytes.'),
        ('<div class="m-table"><p><span>Host</span><b>example.com</b></p><p><span>q</span><b>ঢাকা</b></p></div>', 'See the link split into host, path and parameters.'),
    ],
    'uses': [
        ('“My link breaks when the search has a space or &.”', tile('a & b', 'a%20%26%20b', '#2f5bff'), 'Building links in code', 'Encode each parameter value, not the whole URL, so & and = inside the value do not split the query.'),
        ('“What does this long tracking link actually say?”', tile('%E0%A6...', 'ঢাকা', '#17c3a2'), 'Reading links', 'Paste the link in the lower box to read the real text and see every parameter listed.'),
        ('“The form sends spaces as +.”', tile('a+b', 'a b', '#ffb01f', '#1a1c24'), 'HTML forms', 'Forms use + for spaces. Pick the Form mode so + turns back into spaces when decoding.'),
    ],
    'table': {
        'title': 'Characters and their URL codes',
        'cols': ['Character', 'Encoded', 'Why it is encoded'],
        'rows': [
            ('space', '%20 (or + in forms)', 'Spaces are not allowed in URLs'),
            ('&', '%26', 'Separates query parameters'),
            ('=', '%3D', 'Separates a name from its value'),
            ('?', '%3F', 'Starts the query'),
            ('#', '%23', 'Starts the fragment'),
            ('/', '%2F', 'Separates path parts'),
            ('%', '%25', 'Starts an escape code itself'),
            ('ঢ (Bangla letter)', '%E0%A6%A2', 'Non-ASCII characters are sent as UTF-8 bytes'),
        ],
        'note': 'Letters, digits and - _ . ~ never need encoding.',
    },
    'example': {
        'title': 'Encoding a search for “coffee & tea”',
        'paras': [
            'You want the link example.com/search?q=coffee & tea. Left as it is, the & starts a new parameter and the space breaks the link.',
            'Encode only the value: coffee & tea becomes coffee%20%26%20tea. The full link is example.com/search?q=coffee%20%26%20tea, and the server reads q as “coffee & tea”.',
        ],
        'math': '<p><span>space</span><b>%20</b></p><p><span>&amp;</span><b>%26</b></p><p><span>q=</span><b>coffee%20%26%20tea</b></p>',
    },
    'mistakes': [
        ('Encoding the whole URL as a component', 'That turns :// and / into codes and breaks the link. Use Whole URL mode, or encode only the parameter values.'),
        ('Encoding twice', 'Encoding an already encoded value turns %20 into %2520. Decode first if you are unsure.'),
        ('Forgetting + in form data', 'Form data uses + for spaces. Plain decoding leaves the + in; use Form mode.'),
    ],
    'faq': [
        ('What is URL encoding?', 'Also called percent encoding: characters that are not allowed or have a special meaning in a URL are written as % and two hex digits.'),
        ('What is the difference between encodeURI and encodeURIComponent?', 'encodeURI leaves the characters that build a URL (: / ? & = #) alone. encodeURIComponent encodes them too, for use inside a parameter. This tool’s “Whole URL” and “Text or parameter” modes match them.'),
        ('Why does %20 sometimes appear as +?', 'HTML forms send spaces as +. Both mean a space, but only in the query part.'),
        ('Does it work with Bangla and emoji?', 'Yes. They are encoded as their UTF-8 bytes, and decoded back the same way.'),
        ('Is my text sent anywhere?', 'No. It all runs in your browser.'),
        ('What does %2F mean?', 'A slash (/) that is part of a value, not a path separator.'),
    ],
    'related': ['html-entity-encoder', 'base64-encoder-decoder', 'jwt-decoder', 'json-formatter'],
}
