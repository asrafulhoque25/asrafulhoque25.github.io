from content._art import tile, icon_svg, step_table
from content._img import drop


def panel(t):
    return f'''
        <div class="t3-calc" data-pick-root>
          {drop('Drop an image, or click to choose', 'JPG, PNG, WebP or GIF. Until then, try it on the sample.', 'image/*', False)}
          <p class="t3-hint" data-name>Sample photo</p>
          <div class="t3-cropwrap"><canvas data-view style="cursor:crosshair" aria-label="Click the picture to pick a colour"></canvas></div>
          <div class="t3-pick" style="margin-top:12px"><span class="t3-pick__swatch"><span data-swatch style="background:#4d6bff"></span></span><div class="t3-pick__meta"><b data-hex>#4D6BFF</b><span data-rgb>Click the picture to pick a colour</span></div><button type="button" class="t3-btn" data-copy-pick>Copy</button></div>
          <p class="t3-sub">Main colours</p>
          <div class="t3-row" style="margin-top:0"><label class="t3-opt" style="min-width:160px">How many<select class="t3-input" data-n><option>3</option><option>4</option><option selected>5</option><option>6</option><option>8</option></select></label></div>
          <div class="t3-imgpal" data-palette></div>
          <div class="t3-out"><label>CSS <button type="button" class="t3-link" data-copy-css>Copy</button></label><textarea class="t3-area t3-code" rows="5" data-css readonly></textarea></div>
        </div>'''


TOOL = {
    'slug': 'image-color-picker',
    'name': 'Image Colour Picker',
    'title': 'Image Color Picker: Get HEX and RGB from a Photo and Its Main Colours',
    'desc': 'Click anywhere on a photo to get the colour in HEX, RGB and HSL, and get the main colours of the whole picture as a palette, with how much of the image each covers. Export CSS.',
    'eyebrow': 'Images · Colour · Nothing uploaded',
    'h1': ('PICK', 'COLOURS'),
    'lead': 'Drop a photo and click any spot to read its colour, or let the tool find the main colours of the whole picture. The 3D fan deck shows the palette.',
    'badges': ['HEX, RGB, HSL', 'Main colours', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-hue" aria-hidden="true"></span>',
    'glow': 'rgba(255, 154, 107, .3)',
    'stage_label': 'A paint fan deck with a chip for each main colour in your picture, labelled with how much of the picture it covers.',
    'icon': icon_svg('<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>'),
    'card': 'Pick colours from a photo and get its main colours as a palette.',
    'tag': 'Images',
    'category': 'DesignApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>logo.png</b><small>image</small></div>', 'Drop a photo, logo or screenshot.'),
        ('<div class="m-text"><span>#FF7A3D · rgb(255, 122, 61)</span></div>', 'Click any spot to read its colour.'),
        ('<div class="m-swatch"><i style="background:#ffd29a"></i><i style="background:#ff9a6b"></i><i style="background:#7b4fd6"></i><i style="background:#24184f"></i></div>', 'Get the main colours and copy them as CSS.'),
    ],
    'uses': [
        ('“What colour is the client’s logo?”', tile('#?', 'logo colour', '#ff7a3d'), 'Matching a brand', 'Drop the logo and click its colour to get the exact HEX code for the website.'),
        ('“Which colours go with this photo?”', tile('5', 'main colours', '#7b4fd6'), 'Design from a photo', 'Use the main colours of the hero photo for buttons and backgrounds so the page feels of a piece.'),
        ('“Match the paint to this picture.”', tile('RGB', 'values', '#2f5bff'), 'Home and print', 'Pick the spot, then take the HEX or RGB to the paint or print shop. Screens and paint differ, so ask for a sample.'),
    ],
    'table': {
        'title': 'Colour codes you get',
        'cols': ['Code', 'Example', 'Used in'],
        'rows': [
            ('HEX', '#FF7A3D', 'CSS, design tools, brand guides'),
            ('RGB', 'rgb(255, 122, 61)', 'CSS, code, screens'),
            ('HSL', 'hsl(19, 100%, 62%)', 'CSS, making lighter or darker shades'),
        ],
        'note': 'Main colours are found by grouping similar pixels (k-means), so a photo with many small details gives broader colours.',
    },
    'example': {
        'title': 'How the main colours are found',
        'paras': [
            'The tool takes about 6,000 pixels from across the picture and sorts them into groups of similar colours, then moves each group’s centre until it settles.',
            'Each group’s average colour is one chip, and its share is how many of the pixels fell into that group.',
        ],
        'math': '<p><span>Pixels sampled</span><b>about 6,000</b></p><p><span>Groups</span><b>3 to 8</b></p>',
    },
    'mistakes': [
        ('Picking from a blurry edge', 'Edges mix two colours. Click in the middle of the area you want.'),
        ('Using a JPG of a logo', 'JPG changes colours slightly. Pick from a PNG or SVG of the logo when you can.'),
        ('Expecting screen colours to print the same', 'Print uses inks (CMYK). Ask the printer for a proof.'),
    ],
    'faq': [
        ('How do I get a colour from an image?', 'Drop the image and click the spot. The HEX, RGB and HSL codes appear.'),
        ('Can it find the main colours automatically?', 'Yes. Choose how many, from 3 to 8.'),
        ('Is my image uploaded?', 'No. Everything happens in your browser.'),
        ('Can I pick colours from my screen instead?', 'In Chrome and Edge, the colour converter has a screen picker.'),
        ('What does the percentage mean?', 'How much of the picture is close to that colour.'),
        ('Does it work with PNG logos?', 'Yes. See-through pixels are skipped.'),
    ],
    'related': ['color-palette-generator', 'color-converter', 'css-gradient-generator', 'color-contrast-checker'],
}
