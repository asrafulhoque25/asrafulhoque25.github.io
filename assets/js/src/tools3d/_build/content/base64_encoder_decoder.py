from content._art import step_pair, svg_box, _label

COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"/><path d="M3 8h13a4 4 0 0 1 4 4"/><path d="m17 20 4-4-4-4"/><path d="M21 16H8a4 4 0 0 1-4-4"/></svg>'
UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>'


def panel(t):
    return f'''
        <div class="t3-calc" data-b64>
          <div class="t3-out" style="margin-top:0"><label for="b64-text">Text <span><button type="button" class="t3-link" data-copy-text>Copy</button> · <button type="button" class="t3-link" data-clear>Clear</button></span></label><textarea id="b64-text" class="t3-area" rows="5" spellcheck="false">Man is hungry, and so is his cat 🐈</textarea></div>
          <div class="t3-midrow"><button type="button" class="t3-swap" data-swap-b64 aria-label="Swap text and Base64" title="Swap">{COPY}</button><span>Type in either box. The other one changes as you type.</span></div>
          <div class="t3-out" style="margin-top:0"><label for="b64-code">Base64 <button type="button" class="t3-link" data-copy-code>Copy</button></label><textarea id="b64-code" class="t3-area t3-code" rows="5" spellcheck="false"></textarea></div>
          <p class="t3-err" data-err hidden></p>
          <div class="t3-row"><label class="t3-check"><input type="checkbox" data-urlsafe> URL-safe (- and _, no =)</label><label class="t3-check"><input type="checkbox" data-wrap> Break lines at 76</label></div>
          <div class="t3-stats"><div class="t3-stat"><b data-s-chars>0</b><span>Characters</span></div><div class="t3-stat"><b data-s-bytes>0 B</b><span>UTF-8 bytes</span></div><div class="t3-stat"><b data-s-b64>0 B</b><span>Base64 size</span></div></div>
          <p class="t3-sub">Files</p>
          <label class="t3-drop"><input type="file" data-file aria-label="Choose a file to turn into Base64"><span class="t3-drop__icon">{UP}</span><b>Drop a file, or click to choose</b><small>Images, PDFs, fonts… up to 20 MB. It becomes a data URL.</small></label>
          <div data-file-box hidden>
            <div class="t3-out"><label for="b64-file-out"><span data-file-info></span><span><button type="button" class="t3-link" data-copy-file>Copy data URL</button> · <button type="button" class="t3-link" data-copy-raw>Copy Base64 only</button></span></label><textarea id="b64-file-out" class="t3-area t3-code" rows="4" readonly></textarea></div>
            <div class="t3-preview" data-preview></div>
          </div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--ghost" data-save>Save the Base64 box as a file</button></div>
        </div>'''


email = svg_box('<rect x="10" y="30" width="100" height="74" rx="10" fill="#f4f2ee"/><path d="m12 34 48 36 48-36" fill="none" stroke="#c9ccd6" stroke-width="4"/><rect x="62" y="84" width="38" height="28" rx="6" fill="#4d6bff"/>' + _label(81, 103, 'B64', 11, '#fff'))
css = svg_box('<rect x="10" y="22" width="100" height="106" rx="10" fill="#15171f"/><g font-family="ui-monospace, monospace" font-size="9" font-weight="700"><text x="18" y="44" fill="#8ea2ff">.icon {</text><text x="24" y="62" fill="#c9ccd6">background:</text><text x="24" y="78" fill="#3ddc97">url(data:</text><text x="24" y="94" fill="#3ddc97">image/svg…)</text><text x="18" y="112" fill="#8ea2ff">}</text></g>')
token = svg_box('<rect x="14" y="40" width="92" height="66" rx="10" fill="#f4f2ee"/><g font-family="ui-monospace, monospace" font-size="8.5" font-weight="700"><text x="22" y="62" fill="#ff4f7b">eyJhbGciOi</text><text x="22" y="78" fill="#a35bff">eyJzdWIiOi</text><text x="22" y="94" fill="#17c3a2">SflKxwRJSM</text></g>')

TOOL = {
    'slug': 'base64-encoder-decoder',
    'name': 'Base64 Encoder and Decoder',
    'title': 'Base64 Encode and Decode Online (Text, Files, URL-safe) with a 3D Bit View',
    'desc': 'Encode text to Base64 and decode Base64 to text, UTF-8 safe, with URL-safe Base64, files to data URLs and Base64 back to files. A 3D view shows how the bits are regrouped.',
    'eyebrow': 'Developer · Encoding · No sign-up',
    'h1': ('BASE64', 'ENCODE'),
    'lead': 'Type text or Base64 and the other box fills in, emoji and all. Drop a file to get a data URL. The 3D view shows how three bytes become four Base64 characters.',
    'badges': ['UTF-8 and emoji', 'URL-safe option', 'Files and data URLs'],
    'hero_icon': '<span class="t3-conv"><b>Aa</b><i>→</i><b class="is-on">QWE=</b></span>',
    'glow': 'rgba(163, 91, 255, .3)',
    'stage_label': 'Twenty-four small blocks stand for the bits of three bytes of your text. They regroup into four groups of six, and each group is labelled with its Base64 character.',
    'icon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 6-6 6 6 6"/><path d="m16 6 6 6-6 6"/><path d="m14 4-4 16"/></svg>',
    'card': 'Encode and decode Base64 for text and files, UTF-8 safe, with a 3D view of the bits.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>Man</span><span>TWFu</span></div>', 'Type text to encode it, or paste Base64 in the lower box to decode it.'),
        (step_pair('3 bytes', '24 bits', '4 chars', '6 bits each'), 'Watch the 3D blocks: every 3 bytes of text become 4 Base64 characters.'),
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>logo.png</b><small>data:image/png;base64,…</small></div>', 'Drop a file to get a data URL, or save Base64 back as a file.'),
    ],
    'uses': [
        ('“Why does this email attachment look like gibberish?”', email, 'Email attachments', 'Email was made for text, so files are sent as Base64. Paste the block in the lower box and save it as a file.'),
        ('“I want this small icon inside my CSS file.”', css, 'Inlining a small image', 'Drop the icon to get a data URL and paste it into url(). Keep it for tiny files: Base64 is about a third bigger.'),
        ('“What is inside this login token?”', token, 'Reading a JWT', 'Each part of a JWT between the dots is URL-safe Base64. Paste one part to read its JSON. It is encoded, not encrypted.'),
    ],
    'table': {
        'title': 'Text and its Base64',
        'cols': ['Text', 'Bytes', 'Base64'],
        'rows': [
            ('<code>M</code>', '1', '<code>TQ==</code>'),
            ('<code>Ma</code>', '2', '<code>TWE=</code>'),
            ('<code>Man</code>', '3', '<code>TWFu</code>'),
            ('<code>hello</code>', '5', '<code>aGVsbG8=</code>'),
            ('<code>ঢাকা</code>', '12', '<code>4Kai4Ka+4KaV4Ka+</code>'),
            ('<code>{"a":1}</code>', '7', '<code>eyJhIjoxfQ==</code>'),
        ],
        'note': 'Every 3 bytes become 4 characters. When the text runs out part-way through a group, = fills the gap.',
    },
    'example': {
        'title': 'Encoding “Man” by hand',
        'paras': [
            'M, a and n are bytes 77, 97 and 110. In binary: 01001101 01100001 01101110. That is 24 bits.',
            'Cut the 24 bits into four groups of six: 010011, 010110, 000101, 101110. As numbers they are 19, 22, 5 and 46, and in the Base64 alphabet (A–Z, a–z, 0–9, +, /) those are T, W, F and u. So “Man” is TWFu.',
        ],
        'math': '<p><span>M a n</span><b>77 97 110</b></p><p><span>6-bit groups</span><b>19 22 5 46</b></p><p><span>Alphabet</span><b>T W F u</b></p>',
    },
    'mistakes': [
        ('Treating Base64 as encryption', 'Anyone can decode it in a second. Never use it to hide passwords or keys; use real encryption.'),
        ('Breaking emoji and accents', 'Plain btoa() in JavaScript fails on characters outside Latin-1. Encode the text as UTF-8 first, which is what this tool does.'),
        ('Mixing standard and URL-safe Base64', 'URL-safe Base64 swaps + and / for - and _ and often drops the =. Some decoders need the padding back. This tool accepts both.'),
    ],
    'faq': [
        ('What is Base64 used for?', 'Sending binary data, like images and files, through systems built for text: email, JSON, data URLs in HTML and CSS, and tokens.'),
        ('Why is Base64 bigger than the original?', 'It uses 4 characters for every 3 bytes, so it is about 33% bigger, plus line breaks if they are added.'),
        ('What does the = at the end mean?', 'Padding. It fills out the last group of 4 characters when the data does not divide evenly into groups of 3 bytes.'),
        ('How do I Base64-encode in JavaScript?', 'For UTF-8 text: btoa(String.fromCharCode(...new TextEncoder().encode(text))). Decode with atob and TextDecoder.'),
        ('Is my text or file uploaded?', 'No. Encoding and decoding happen in your browser.'),
        ('Can Base64 hold any file?', 'Yes, any file. This page stops at 20 MB, because the text gets very long and slow to copy.'),
    ],
    'related': ['unix-timestamp-converter', 'color-converter', 'json-formatter', 'image-converter'],
}
