from content._art import step_pair, svg_box, _label

COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>'


def fmt_row(key, label):
    return f'<label class="t3-fmt"><span>{label}</span><input data-f="{key}" class="t3-code" spellcheck="false" autocomplete="off" aria-label="{label} value"><button type="button" class="t3-icon-btn" data-copy-f="{key}" aria-label="Copy {label}">{COPY}</button></label>'


def panel(t):
    return f'''
        <div class="t3-calc" data-color>
          <div class="t3-pick">
            <label class="t3-pick__swatch"><input type="color" data-picker value="#4d6bff" aria-label="Pick a colour"><span data-swatch></span></label>
            <div class="t3-pick__meta"><b data-hexbig>#4D6BFF</b><span data-name>Close to royalblue</span></div>
            <button type="button" class="t3-icon-btn" data-random aria-label="Random colour" title="Random colour"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.3" fill="currentColor"/></svg></button>
            <button type="button" class="t3-icon-btn" data-eyedrop aria-label="Pick a colour from the screen" title="Pick from the screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/></svg></button>
          </div>
          <div class="t3-fmts">
            {fmt_row('hex', 'HEX')}{fmt_row('rgb', 'RGB')}{fmt_row('hsl', 'HSL')}{fmt_row('hsv', 'HSV')}{fmt_row('cmyk', 'CMYK')}
          </div>
          <p class="t3-hint">Type or paste a colour in any box, in any format. You can also paste one anywhere on the page.</p>
          <p class="t3-sub">Tints and shades (lightness %)</p>
          <div class="t3-shades" data-shades></div>
          <p class="t3-sub">Contrast with white and black</p>
          <div class="t3-contrast"><p data-on-white></p><p data-on-black></p></div>
          <p class="t3-formula" data-best-text></p>
          <div class="t3-out"><label>CSS <button type="button" class="t3-link" data-copy-css>Copy CSS</button></label><textarea class="t3-area t3-code" rows="3" data-css readonly aria-label="CSS for this colour"></textarea></div>
          <div class="t3-seg" role="group" aria-label="3D view"><button type="button" data-space="rgb" aria-pressed="true">RGB cube</button><button type="button" data-space="hsl" aria-pressed="false">HSL cylinder</button></div>
        </div>'''


swatches = '<div class="m-swatch"><i style="background:#c9d2ff"></i><i style="background:#8ea2ff"></i><i style="background:#4d6bff"></i><i style="background:#2c44c4"></i><i style="background:#18256e"></i></div>'
brand = svg_box('<rect x="14" y="26" width="92" height="100" rx="12" fill="#f4f2ee"/><rect x="24" y="36" width="72" height="20" rx="6" fill="#4d6bff"/><rect x="24" y="64" width="50" height="8" rx="4" fill="#c9ccd6"/><rect x="24" y="78" width="60" height="8" rx="4" fill="#c9ccd6"/><rect x="24" y="100" width="36" height="16" rx="8" fill="#4d6bff"/>')
printer = svg_box('<rect x="22" y="58" width="76" height="46" rx="8" fill="#2a2c33"/><rect x="34" y="22" width="52" height="40" rx="4" fill="#f4f2ee"/><rect x="34" y="92" width="52" height="40" rx="3" fill="#f4f2ee"/><rect x="40" y="100" width="12" height="12" fill="#00aeef"/><rect x="54" y="100" width="12" height="12" fill="#ec008c"/><rect x="68" y="100" width="12" height="12" fill="#fff200"/><circle cx="86" cy="72" r="4" fill="#3ddc97"/>')
palette = svg_box('<path d="M60 18c-26 0-46 18-46 42 0 20 14 30 28 30 8 0 10 6 8 12-2 8 4 16 14 16 30 0 46-22 46-50S88 18 60 18Z" fill="#f4f2ee"/><circle cx="40" cy="52" r="8" fill="#ff5b5b"/><circle cx="60" cy="38" r="8" fill="#ffc400"/><circle cx="82" cy="48" r="8" fill="#3ddc97"/><circle cx="88" cy="72" r="8" fill="#4d6bff"/>')

TOOL = {
    'slug': 'color-converter',
    'name': 'Colour Converter (HEX, RGB, HSL, CMYK)',
    'title': 'Color Converter: HEX to RGB, HSL, HSV and CMYK, with a 3D Color Space',
    'desc': 'Convert colours between HEX, RGB, HSL, HSV and CMYK. See tints and shades, contrast with white and black text, the closest CSS name, and your colour in a 3D RGB cube.',
    'eyebrow': 'Developer · Design · No sign-up',
    'h1': ('COLOUR', 'CONVERTER'),
    'lead': 'Pick or paste a colour and get it in every format at once. The 3D cube shows where it sits among all the colours a screen can show.',
    'badges': ['HEX, RGB, HSL, HSV, CMYK', 'Contrast check', 'Screen colour picker'],
    'hero_icon': '<span class="t3-hue" aria-hidden="true"></span>',
    'glow': 'rgba(77, 107, 255, .32)',
    'stage_label': 'A 3D cube made of small coloured blocks, red, green and blue along its edges. A glowing ball marks your colour. It can turn into a cylinder of hue, saturation and lightness.',
    'icon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22a10 10 0 1 1 10-10c0 2.5-2 3-3.5 3H16a2 2 0 0 0-1.4 3.4A1.5 1.5 0 0 1 13.5 22Z"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="12" cy="7" r="1.2"/><circle cx="16.5" cy="10.5" r="1.2"/></svg>',
    'card': 'Convert colours between HEX, RGB, HSL, HSV and CMYK, with shades, contrast and a 3D colour cube.',
    'tag': 'Developer',
    'category': 'DesignApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-input"><span>Colour</span><b>#4d6bff</b><span class="m-caret"></span></div>', 'Pick a colour, or type or paste it in any format: HEX, rgb(), hsl() or a CSS name.'),
        (step_pair('#4D6BFF', 'HEX', '77 107 255', 'RGB'), 'Every other format updates at once, and the marker moves in the 3D cube.'),
        (swatches, 'Copy the format you need, or pick a lighter or darker shade of the same colour.'),
    ],
    'uses': [
        ('“The brand guide gives HEX, but the app wants RGB.”', brand, 'Matching a brand colour', 'Paste #4D6BFF and copy rgb(77, 107, 255). The CSS box gives you ready-made custom properties too.'),
        ('“The printer asked for CMYK values.”', printer, 'Sending a file to print', 'The converter gives a simple CMYK. Printers use colour profiles, so for exact print colours ask them for a proof.'),
        ('“I need a lighter version for the hover state.”', palette, 'Building a palette', 'Tints and shades keep the same hue and change the lightness, so a button and its hover state always match.'),
    ],
    'table': {
        'title': 'Colours you will see a lot',
        'cols': ['Colour', 'HEX', 'RGB', 'HSL'],
        'rows': [
            ('<i class="t3-dot" style="background:#ffffff"></i>White', '#FFFFFF', 'rgb(255, 255, 255)', 'hsl(0, 0%, 100%)'),
            ('<i class="t3-dot" style="background:#000000"></i>Black', '#000000', 'rgb(0, 0, 0)', 'hsl(0, 0%, 0%)'),
            ('<i class="t3-dot" style="background:#ff0000"></i>Red', '#FF0000', 'rgb(255, 0, 0)', 'hsl(0, 100%, 50%)'),
            ('<i class="t3-dot" style="background:#00ff00"></i>Lime', '#00FF00', 'rgb(0, 255, 0)', 'hsl(120, 100%, 50%)'),
            ('<i class="t3-dot" style="background:#0000ff"></i>Blue', '#0000FF', 'rgb(0, 0, 255)', 'hsl(240, 100%, 50%)'),
            ('<i class="t3-dot" style="background:#ffa500"></i>Orange', '#FFA500', 'rgb(255, 165, 0)', 'hsl(39, 100%, 50%)'),
            ('<i class="t3-dot" style="background:#808080"></i>Grey', '#808080', 'rgb(128, 128, 128)', 'hsl(0, 0%, 50%)'),
            ('<i class="t3-dot" style="background:#663399"></i>Rebecca purple', '#663399', 'rgb(102, 51, 153)', 'hsl(270, 50%, 40%)'),
        ],
        'note': 'Paste any of these into the converter to see them in the cube.',
    },
    'example': {
        'title': 'Turning a HEX code into RGB by hand',
        'paras': [
            'A HEX code is three pairs of digits in base 16: red, green, blue. #4D6BFF splits into 4D, 6B and FF.',
            'Each pair is the first digit times 16 plus the second, where A is 10 and F is 15. 4D is 4 × 16 + 13 = 77, 6B is 6 × 16 + 11 = 107, and FF is 15 × 16 + 15 = 255. So the colour is rgb(77, 107, 255).',
        ],
        'math': '<p><span>4D = 4 × 16 + 13</span><b>77</b></p><p><span>6B = 6 × 16 + 11</span><b>107</b></p><p><span>FF = 15 × 16 + 15</span><b>255</b></p>',
    },
    'mistakes': [
        ('Dropping digits from a HEX code', '#4D6BF is not a colour. A HEX code has 3 or 6 digits after the #. The 3-digit form doubles each one, so #ABC is #AABBCC.'),
        ('Expecting CMYK to match print exactly', 'Screen colours and ink behave differently. A simple CMYK number is a starting point; the printer’s colour profile decides the real result.'),
        ('Picking text colours by eye', 'Light grey on white can look fine on your screen and be hard to read for others. Check the contrast: 4.5:1 or more for normal text.'),
    ],
    'faq': [
        ('How do I convert HEX to RGB?', 'Split the code into three pairs and turn each pair from base 16 into a number from 0 to 255. #4D6BFF is rgb(77, 107, 255). The converter does it as you type.'),
        ('What is the difference between HSL and HSV?', 'Both use hue and saturation. HSL’s third number is lightness, where 100% is always white. HSV’s is value, where 100% is the brightest version of the colour.'),
        ('What contrast do I need for text?', 'The WCAG guidelines ask for at least 4.5:1 for normal text and 3:1 for large text. 7:1 meets the stricter AAA level.'),
        ('Can I pick a colour from my screen?', 'Yes, in Chrome and Edge. Press the eyedropper button next to the swatch and click anywhere on the screen.'),
        ('Why does the same HEX look different on two screens?', 'Screens are set up differently and show colour differently. The numbers are the same; the display is not.'),
        ('Is anything uploaded?', 'No. Everything runs in your browser.'),
    ],
    'related': ['base64-encoder-decoder', 'unix-timestamp-converter', 'color-contrast-checker', 'image-converter'],
}
