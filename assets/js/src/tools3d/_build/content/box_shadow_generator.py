from content._art import tile, icon_svg, step_table


def rng(k, label, lo, hi):
    return f'<label class="t3-opt">{label}<span class="t3-range"><input type="range" min="{lo}" max="{hi}" data-k="{k}" aria-label="{label}"><output></output></span></label>'


def panel(t):
    return f'''
        <div class="t3-calc" data-shadow>
          <div class="t3-shadowstage"><div class="t3-shadowbox" data-box>Card</div></div>
          <div class="t3-opts">{rng('x', 'Move right', -60, 60)}{rng('y', 'Move down', -60, 60)}{rng('blur', 'Blur', 0, 120)}{rng('spread', 'Spread', -40, 40)}{rng('alpha', 'Opacity', 0, 100)}{rng('radius', 'Corner radius', 0, 48)}
            <label class="t3-opt">Colour<span class="t3-colorbox"><input type="color" data-k="color" aria-label="Shadow colour"><span>Shadow colour</span></span></label>
            <label class="t3-check" style="align-self:end"><input type="checkbox" data-inset> Inset (inside the box)</label>
          </div>
          <div class="t3-row"><span class="t3-hint" style="margin:0">Presets:</span><button type="button" class="t3-btn t3-btn--ghost" data-pre="soft">Soft</button><button type="button" class="t3-btn t3-btn--ghost" data-pre="medium">Medium</button><button type="button" class="t3-btn t3-btn--ghost" data-pre="hard">Hard</button><button type="button" class="t3-btn t3-btn--ghost" data-pre="lifted">Lifted</button><button type="button" class="t3-btn t3-btn--ghost" data-pre="glow">Glow</button></div>
          <div class="t3-out"><label>CSS <button type="button" class="t3-link" data-copy>Copy</button></label><textarea class="t3-area t3-code" rows="2" data-css readonly></textarea></div>
          <div class="t3-out"><label>Tailwind class <button type="button" class="t3-link" data-copy-tw>Copy</button></label><textarea class="t3-area t3-code" rows="2" data-tw readonly></textarea></div>
        </div>'''


TOOL = {
    'slug': 'box-shadow-generator',
    'name': 'CSS Box Shadow Generator',
    'title': 'CSS Box Shadow Generator: Soft, Layered and Inset Shadows with Tailwind Class',
    'desc': 'Make CSS box shadows with offset, blur, spread, colour, opacity and inset, start from soft, hard, lifted or glow presets, and copy the CSS or a Tailwind class.',
    'eyebrow': 'Design · CSS · No sign-up',
    'h1': ('BOX', 'SHADOW'),
    'lead': 'Slide the offset, blur and spread and see the shadow at once, on a flat card and on a 3D card that lifts higher as the shadow grows.',
    'badges': ['Presets', 'Inset shadows', 'Tailwind class'],
    'hero_icon': '<span class="t3-conv"><b>▢</b><i>→</i><b class="is-on">▣</b></span>',
    'glow': 'rgba(77, 107, 255, .26)',
    'stage_label': 'A 3D card floating above the floor. Its shadow moves and softens with your settings, and the card lifts higher for bigger shadows.',
    'icon': icon_svg('<rect x="3" y="3" width="14" height="14" rx="2"/><path d="M21 7v12a2 2 0 0 1-2 2H7"/>'),
    'card': 'Make soft, hard, lifted or inset CSS box shadows and copy the CSS or Tailwind class.',
    'tag': 'Design',
    'category': 'DesignApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>x 0 · y 12 · blur 32</span></div>', 'Move the sliders for offset, blur and spread.'),
        ('<div class="m-text"><span>Colour · 35% opacity</span></div>', 'Pick the shadow colour and how strong it is.'),
        (step_table([('CSS', 'box-shadow: …'), ('Tailwind', 'shadow-[…]')]), 'Copy the CSS or the Tailwind class.'),
    ],
    'uses': [
        ('“The cards look flat on a white page.”', tile('0 12 32', 'soft', '#2f5bff'), 'Cards', 'A wide, faint shadow with negative spread looks natural. Start from the Soft preset.'),
        ('“I want a retro, bold look.”', tile('8 8 0', 'hard', '#15171f'), 'Neo-brutalist design', 'No blur and full opacity gives a hard offset shadow. Try the Hard preset.'),
        ('“The input should look pressed in.”', tile('inset', 'pressed', '#17c3a2'), 'Inputs and wells', 'Tick Inset to draw the shadow inside the box.'),
    ],
    'table': {
        'title': 'The box-shadow values, in order',
        'cols': ['Value', 'What it does', 'Example'],
        'rows': [
            ('inset', 'Draws the shadow inside (optional)', 'inset'),
            ('x offset', 'Moves it right (negative: left)', '0px'),
            ('y offset', 'Moves it down (negative: up)', '12px'),
            ('blur', 'How soft the edge is', '32px'),
            ('spread', 'Grows or shrinks it', '-6px'),
            ('colour', 'Usually black or a dark brand colour, partly see-through', 'rgba(11, 26, 74, .35)'),
        ],
        'note': 'You can stack several shadows, separated by commas, for a more realistic look.',
    },
    'example': {
        'title': 'Why negative spread looks better',
        'paras': [
            'A shadow of 0 12px 32px 0 is as wide as the card, so it peeks out at the sides.',
            'With spread −6px the shadow shrinks a little before it blurs, so it shows mostly below the card, like light from above.',
        ],
        'math': '<p><span>0 12px 32px 0</span><b>peeks out at the sides</b></p><p><span>0 12px 32px −6px</span><b>mostly below</b></p>',
    },
    'mistakes': [
        ('Pure black, full opacity', 'Real shadows are soft and tinted. Use 15–40% opacity, and a dark version of your brand colour.'),
        ('Shadows in every direction', 'Light usually comes from above, so shadows go down. Keep the same direction across the page.'),
        ('Huge blur on many elements', 'Big blurred shadows on hundreds of items can slow scrolling on phones.'),
    ],
    'faq': [
        ('What is the box-shadow syntax?', 'box-shadow: [inset] x y blur spread colour. Only x and y are required.'),
        ('How do I make an inner shadow?', 'Add inset at the start, or tick Inset here.'),
        ('Can I use it with Tailwind?', 'Yes. Copy the arbitrary-value class, like shadow-[0_12px_32px_-6px_rgba(…)].'),
        ('What is the difference from drop-shadow?', 'box-shadow follows the box; filter: drop-shadow follows the shape of transparent images.'),
        ('Does it work on buttons?', 'Yes, on any element.'),
        ('Does it work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['css-gradient-generator', 'color-palette-generator', 'px-to-rem-converter', 'css-minifier'],
}
