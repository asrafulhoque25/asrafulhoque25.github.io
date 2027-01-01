from content._art import tile, icon_svg, step_table


def panel(t):
    schemes = [('analogous', 'Analogous'), ('complementary', 'Complementary'), ('triadic', 'Triadic'), ('split', 'Split'), ('tetradic', 'Tetradic'), ('shades', 'Shades'), ('tints', 'Tints')]
    btns = ''.join(f'<button type="button" data-scheme="{k}">{n}</button>' for k, n in schemes)
    return f'''
        <div class="t3-calc" data-pal>
          <div class="t3-pick"><label class="t3-pick__swatch"><input type="color" data-base value="#4d6bff" aria-label="Base colour"><span style="background:var(--pick)"></span></label><div class="t3-pick__meta"><b>Base colour</b><span>Pick a colour, or try a random one</span></div><button type="button" class="t3-btn t3-btn--ghost" data-random>Random</button></div>
          <p class="t3-sub">Scheme</p>
          <div class="t3-chips t3-schemes">{btns}</div>
          <div class="t3-palette" data-chips></div>
          <p class="t3-hint">Click a colour to copy its hex code.</p>
          <div class="t3-opts"><label class="t3-opt">Name<input class="t3-input" data-name value="brand"></label><label class="t3-opt">Export as<select class="t3-input" data-fmt><option value="css">CSS variables</option><option value="tw">Tailwind colours</option><option value="json">JSON</option></select></label></div>
          <div class="t3-out"><label>Code <button type="button" class="t3-link" data-copy>Copy</button></label><textarea class="t3-area t3-code" rows="6" data-code readonly></textarea></div>
        </div>'''


TOOL = {
    'slug': 'color-palette-generator',
    'name': 'Colour Palette Generator',
    'title': 'Color Palette Generator: Complementary, Analogous, Triadic, Shades and Tints',
    'desc': 'Make a colour palette from one base colour: analogous, complementary, triadic, split, tetradic, shades or tints. Copy any hex, and export CSS variables, Tailwind colours or JSON.',
    'eyebrow': 'Design · Colour · No sign-up',
    'h1': ('COLOUR', 'PALETTE'),
    'lead': 'Pick one colour and a scheme, and get a palette that works together. The 3D fan deck swings open with a chip for every colour.',
    'badges': ['7 colour schemes', 'CSS and Tailwind', 'Shareable link'],
    'hero_icon': '<span class="t3-hue" aria-hidden="true"></span>',
    'glow': 'rgba(77, 107, 255, .3)',
    'stage_label': 'A paint fan deck with one chip for each colour in the palette, each with its hex code.',
    'icon': icon_svg('<path d="M12 22a10 10 0 1 1 10-10c0 2.5-2 3-3.5 3H16a2 2 0 0 0-1.4 3.4A1.5 1.5 0 0 1 13.5 22Z"/><circle cx="7.5" cy="10.5" r="1.2"/><circle cx="12" cy="7" r="1.2"/><circle cx="16.5" cy="10.5" r="1.2"/>'),
    'card': 'Build a colour palette from one colour, and export CSS variables or Tailwind colours.',
    'tag': 'Design',
    'category': 'DesignApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-swatch"><i style="background:#4d6bff"></i></div>', 'Pick your base colour, like a brand colour.'),
        ('<div class="m-swatch"><i style="background:#4dd1ff"></i><i style="background:#4d8eff"></i><i style="background:#4d6bff"></i><i style="background:#7a4dff"></i><i style="background:#c04dff"></i></div>', 'Choose a scheme and see the palette.'),
        (step_table([('CSS', '--brand-100…'), ('Tailwind', 'brand: {…}')]), 'Copy a colour or export the whole palette.'),
    ],
    'uses': [
        ('“The logo is blue. What goes with it?”', tile('#4D6BFF', '+ 4 colours', '#4d6bff'), 'Brand colours', 'Analogous colours feel calm and related; complementary ones give a strong accent for buttons.'),
        ('“I need light and dark versions for the UI.”', tile('100–700', 'shades', '#2a3c8f'), 'UI design systems', 'Shades and tints give a 100–700 scale of the same colour for backgrounds, borders and text.'),
        ('“Set up brand colours in Tailwind.”', tile('tailwind', 'config', '#17c3a2'), 'Developers', 'Export as Tailwind colours and paste into theme.extend.colors.'),
    ],
    'table': {
        'title': 'Colour schemes',
        'cols': ['Scheme', 'How it is made', 'Feels'],
        'rows': [
            ('Analogous', 'Neighbours on the colour wheel (±20°, ±40°)', 'Calm, related'),
            ('Complementary', 'The opposite colour (180°)', 'Strong contrast'),
            ('Triadic', 'Three colours 120° apart', 'Lively, balanced'),
            ('Split complementary', 'The two neighbours of the opposite (150°, 210°)', 'Contrast, less harsh'),
            ('Tetradic', 'Four colours 90° apart', 'Rich; needs one to lead'),
            ('Shades and tints', 'The same hue, darker or lighter', 'Clean, one-colour'),
        ],
        'note': 'A common rule is 60-30-10: one main colour, one second colour, and a small accent.',
    },
    'example': {
        'title': 'Finding the complement of a blue',
        'paras': [
            'The base #4D6BFF has a hue of about 230° on the colour wheel.',
            'The complement is 180° away, at about 50°: a warm yellow-orange. Used for one button, it stands out strongly against the blue.',
        ],
        'math': '<p><span>Base hue</span><b>230°</b></p><p><span>230° + 180°</span><b>50° (yellow-orange)</b></p>',
    },
    'mistakes': [
        ('Using every colour equally', 'Let one colour lead. Too many strong colours at once look busy.'),
        ('Ignoring contrast', 'A nice palette can still have unreadable text. Check text colours with the contrast checker.'),
        ('Picking colours on one screen only', 'Colours shift between screens and phones. Check on a few devices.'),
    ],
    'faq': [
        ('How do I make a colour palette?', 'Pick a base colour and a scheme. The tool works out the others on the colour wheel.'),
        ('What is the best scheme for a website?', 'Analogous for a calm look, with one complementary colour as the accent for buttons and links.'),
        ('Can I export to Tailwind?', 'Yes. Choose Tailwind colours under Export as.'),
        ('Can I share a palette?', 'Yes. The base colour and scheme are saved in the page link.'),
        ('Are the colours accessible?', 'The palette does not check contrast. Use the colour contrast checker for text.'),
        ('Does it work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['color-converter', 'css-gradient-generator', 'color-contrast-checker', 'box-shadow-generator'],
}
