from content._art import tile, icon_svg, step_table, step_text
from content._dev import SWAP


def panel(t):
    def col(k, label, v):
        return f'<label class="t3-field"><span class="t3-field__label">{label}</span><span class="t3-field__box t3-colorfield"><input type="color" data-col="{k}" value="{v}" aria-label="{label} colour"><input data-hex="{k}" value="{v}" spellcheck="false" autocomplete="off" aria-label="{label} HEX"></span></label>'
    pairs = [('#767676', '#ffffff', 'Grey on white'), ('#ffffff', '#4d6bff', 'White on blue'), ('#1a1c24', '#ffb01f', 'Dark on amber'), ('#3ddc97', '#0b0c10', 'Green on black')]
    chips = ''.join(f'<button type="button" data-pair="{f},{b}" title="{n}"><i style="color:{f};background:{b}">Aa</i>{n}</button>' for f, b, n in pairs)
    return f'''
        <div class="t3-calc" data-cc>
          <div class="t3-pair">{col('fg', 'Text colour', '#8a8f9e')}<button class="t3-swap" type="button" data-swap aria-label="Swap text and background">{SWAP}</button>{col('bg', 'Background', '#ffffff')}</div>
          <div class="t3-chips t3-pairs">{chips}</div>
          <div class="t3-ccbig"><div class="t3-ccprev" data-preview><b>The quick brown fox</b><span>Body text at 16 px should be easy to read.</span></div><div class="t3-ccratio"><b data-ratio>—</b><span data-grade>—</span></div></div>
          <ul class="t3-ccres" data-results></ul>
          <p class="t3-hint t3-ccfix" data-fix></p>
          <p class="t3-sub">How it looks with colour blindness</p>
          <ul class="t3-ccsim" data-sim></ul>
          <div class="t3-out"><label>CSS <button type="button" class="t3-link" data-copy>Copy</button></label><textarea class="t3-area t3-code" rows="3" data-css readonly></textarea></div>
        </div>'''


TOOL = {
    'slug': 'color-contrast-checker',
    'name': 'Color Contrast Checker',
    'title': 'Color Contrast Checker (WCAG AA & AAA) | Free Accessibility Tool',
    'desc': 'Check the contrast ratio of text and background colours against WCAG 2 AA and AAA, get a passing colour in one click, and preview the pair with three kinds of colour blindness. Share a link to any pair.',
    'eyebrow': 'Design · Accessibility · No sign-up',
    'h1': ('CONTRAST', 'CHECKER'),
    'lead': 'Pick a text and background colour to see the ratio and which WCAG levels pass. The 3D card is printed in your two colours, so you can judge the real thing, and a one-click fix finds the nearest colour that passes.',
    'badges': ['WCAG AA and AAA', 'One-click fix', 'Colour-blind preview'],
    'hero_icon': '<span class="t3-conv"><b>Aa</b><i>→</i><b class="is-on">4.5:1</b></span>',
    'glow': 'rgba(77, 107, 255, .28)',
    'stage_label': 'A product card printed in your text and background colours, with the contrast ratio in the corner.',
    'icon': icon_svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'),
    'card': 'Check colour contrast against WCAG AA and AAA and get a colour that passes.',
    'tag': 'Design',
    'category': 'DesignApplication',
    'panel': panel,
    'steps': [
        (step_table([('Text', '#8A8F9E'), ('Background', '#FFFFFF')]), 'Pick the two colours.'),
        (step_table([('Ratio', '3.24:1'), ('Normal text', 'Fail')]), 'See which levels pass.'),
        (step_text(['Try text #6B7080 ✓']), 'Use the suggested fix, then copy the CSS.'),
    ],
    'uses': [
        ('“Is light grey text on white OK?”', tile('3.2:1', 'fails AA', '#ff4f7b'), 'Body text', 'Normal text needs 4.5:1. Light grey on white often fails; the fix suggests a darker grey with the same hue.'),
        ('“White text on our brand blue?”', tile('AA', 'buttons', '#2f5bff'), 'Buttons and banners', 'Check the button text and the button edge against the page. Icons and borders need 3:1.'),
        ('“The client’s audit flagged contrast.”', tile('WCAG', '2.2', '#3ddc97', '#1a1c24'), 'Accessibility audits', 'Share a link to each failing pair with the fixed colour, so the developer can change it exactly.'),
    ],
    'table': {
        'title': 'WCAG contrast levels',
        'cols': ['What', 'AA', 'AAA'],
        'rows': [
            ('Normal text (under 24 px)', '4.5:1', '7:1'),
            ('Large text (24 px, or 19 px bold)', '3:1', '4.5:1'),
            ('Icons, borders, form fields, focus rings', '3:1', '—'),
            ('Logos and decorative text', 'no rule', 'no rule'),
        ],
        'note': 'Ratios run from 1:1 (same colour) to 21:1 (black on white). Most laws and audits ask for AA.',
    },
    'example': {
        'title': 'How the ratio is worked out',
        'paras': [
            'Each colour gets a relative luminance from 0 (black) to 1 (white). Grey #767676 is 0.181 and white is 1.',
            'The ratio is (lighter + 0.05) ÷ (darker + 0.05) = 1.05 ÷ 0.231 = 4.54, just passing AA for normal text.',
        ],
        'math': '<p><span>(1 + 0.05) ÷ (0.181 + 0.05)</span><b>4.54:1</b></p><p><span>Normal text AA</span><b>Pass</b></p>',
    },
    'mistakes': [
        ('Checking text on a photo by eye', 'Text over images changes with the picture. Add a dark overlay and check the text against it.'),
        ('Placeholder text too light', 'Placeholder and disabled text are still read. Aim for 4.5:1 for placeholders.'),
        ('Relying on colour alone', 'Red and green look alike to many people. Add an icon or label to errors and success messages.'),
    ],
    'faq': [
        ('What contrast ratio do I need?', '4.5:1 for normal text and 3:1 for large text, icons and borders to meet WCAG AA.'),
        ('What counts as large text?', '24 px (18 pt) or bigger, or 19 px (14 pt) and bold.'),
        ('How does the fix work?', 'It keeps the hue and saturation and moves the lightness until the pair reaches 4.5:1.'),
        ('What do the colour-blind previews show?', 'How the pair looks with protanopia, deuteranopia and tritanopia, with the ratio in each case.'),
        ('Can I share a colour pair?', 'Yes. The page address updates with both colours; copy it from the address bar.'),
        ('Does WCAG 3 change this?', 'WCAG 3 is still a draft with a new method (APCA). WCAG 2.2 ratios are what audits and laws use today.'),
    ],
    'related': ['color-converter', 'color-palette-generator', 'css-gradient-generator', 'image-color-picker'],
}
