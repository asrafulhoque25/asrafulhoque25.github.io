from content._art import tile, icon_svg, step_table, step_text
from content._dev import area, link_btn, check

SAMPLE = '{"store":"Maison Atelier","plan":"Shopify","products":[{"title":"Linen shirt","price":2450,"in_stock":true},{"title":"Cotton tote","price":890,"in_stock":false}],"currency":"BDT"}'
BROKEN = "{store: 'Maison Atelier', // my shop\n  products: [1, 2, 3,],\n}"


def panel(t):
    return f'''
        <div class="t3-calc" data-json>
          {area('json-in', 'Your JSON', SAMPLE, 7, '<label class="t3-link" style="cursor:pointer">Open file<input type="file" accept=".json,application/json,.txt" data-open hidden></label> · ' + f'<button type="button" class="t3-link" data-sample="{BROKEN.replace(chr(10), "&#10;")}">Try broken JSON</button> · ' + link_btn('data-clear', 'Clear'), code=True, ph='Paste JSON here…')}
          <div class="t3-verdict" data-status aria-live="polite"></div>
          <button type="button" class="t3-btn t3-btn--accent" data-fix hidden>Fix it for me</button>
          <div class="t3-row">
            <div class="t3-seg" role="group" aria-label="Output"><button type="button" data-mode="format" aria-pressed="true">Format</button><button type="button" data-mode="minify" aria-pressed="false">Minify</button></div>
            <label class="t3-select">Indent <select data-indent><option value="2" selected>2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option></select></label>
            {check('data-sort', 'Sort keys A–Z')}
          </div>
          {area('json-out', 'Result', '', 9, link_btn('data-copy', 'Copy') + ' · ' + link_btn('data-save', 'Download'), code=True, readonly=True)}
        </div>'''


TOOL = {
    'slug': 'json-formatter',
    'name': 'JSON Formatter & Validator',
    'title': 'JSON Formatter & Validator | Beautify, Minify and Fix JSON Online',
    'desc': 'Format, validate and minify JSON. See the exact line and column of an error, fix trailing commas, single quotes, unquoted keys and comments in one click, sort keys, and download the result.',
    'eyebrow': 'Developer · JSON · No sign-up',
    'h1': ('JSON', 'FORMATTER'),
    'lead': 'Paste JSON and it is checked and formatted as you type. The 3D sheet shows the lines, with top-level keys as headings; if something is wrong, the broken line lights up red.',
    'badges': ['Line and column errors', 'One-click fix', 'Works offline'],
    'hero_icon': '<span class="t3-conv"><b>{…}</b><i>→</i><b class="is-on">{ }</b></span>',
    'glow': 'rgba(61, 220, 151, .24)',
    'stage_label': 'Your formatted JSON as strips on a sheet; top-level keys stand out, and an invalid line turns red.',
    'icon': icon_svg('<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>'),
    'card': 'Format, validate, minify and fix JSON, with the exact error position.',
    'tag': 'Developer',
    'panel': panel,
    'steps': [
        (step_text(['{"store":"Maison…', '"products":[…]}']), 'Paste JSON or open a file.'),
        (step_table([('Valid', 'Object · 4 keys'), ('Size', '232 B → 318 B')]), 'It is checked and formatted at once.'),
        (step_text(['Copy · Download']), 'Copy or download the result.'),
    ],
    'uses': [
        ('“The API reply is one long line.”', tile('{ }', 'format', '#3ddc97', '#1a1c24'), 'Reading API data', 'Paste the response to see it indented, with the number of keys and how deep it goes.'),
        ('“My config file won’t load.”', tile('L3:C12', 'error', '#ff4f7b'), 'Finding errors', 'The line and column show where parsing stopped. Fix it for me handles the usual causes.'),
        ('“Make the file smaller.”', tile('min', 'minify', '#2f5bff'), 'Shipping data', 'Minify removes every space and line break JSON does not need.'),
    ],
    'table': {
        'title': 'Why JSON fails to parse',
        'cols': ['Mistake', 'Wrong', 'Right'],
        'rows': [
            ('Trailing comma', '[1, 2, 3,]', '[1, 2, 3]'),
            ('Single quotes', "{'name': 'Rahim'}", '{"name": "Rahim"}'),
            ('Unquoted key', '{name: "Rahim"}', '{"name": "Rahim"}'),
            ('Comments', '{"a": 1} // note', '{"a": 1}'),
            ('undefined or NaN', '{"a": undefined}', '{"a": null}'),
            ('Missing comma', '{"a": 1 "b": 2}', '{"a": 1, "b": 2}'),
        ],
        'note': 'Fix it for me handles all of these except a missing comma, which needs a person to decide where it goes.',
    },
    'example': {
        'title': 'Fixing a copied JavaScript object',
        'paras': [
            "{store: 'Maison Atelier', products: [1, 2, 3,],} is fine in JavaScript but not JSON.",
            'Fix it for me quotes the keys, swaps single for double quotes and drops the trailing commas, giving valid JSON.',
        ],
        'math': '<p><span>Before</span><b>invalid, line 1</b></p><p><span>After</span><b>valid · 2 keys</b></p>',
    },
    'mistakes': [
        ('Pasting secrets', 'Remove API keys and passwords before sharing JSON anywhere. This tool keeps it in your browser.'),
        ('Numbers as text', '"price": "2450" is a string. Some systems need 2450 without quotes.'),
        ('Huge files in the browser', 'Very large files (hundreds of MB) can be slow. Split them first.'),
    ],
    'faq': [
        ('How do I format JSON?', 'Paste it in the box; the formatted result appears below. Choose 2 spaces, 4 spaces or tabs.'),
        ('How do I know where my JSON is broken?', 'The message shows the line and column where reading stopped, and the 3D sheet marks that line red.'),
        ('What does Fix it for me change?', 'Trailing commas, single quotes, unquoted keys, comments, undefined and NaN.'),
        ('What is the difference between formatting and minifying?', 'Formatting adds line breaks and indents for people; minifying removes them to make the file smaller.'),
        ('Is my JSON uploaded?', 'No. It is read in your browser.'),
        ('Does sorting keys change the data?', 'No. Key order does not matter in JSON objects. Array order is kept.'),
    ],
    'related': ['csv-to-json', 'jwt-decoder', 'base64-encoder-decoder', 'schema-markup-generator'],
}
