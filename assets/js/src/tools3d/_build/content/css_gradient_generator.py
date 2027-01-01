from content._art import tile, icon_svg, step_table


def panel(t):
    return '''
        <div class="t3-calc" data-grad>
          <div class="t3-gradprev" data-preview></div>
          <div class="t3-seg" role="group" aria-label="Gradient type"><button type="button" data-type="linear">Linear</button><button type="button" data-type="radial">Radial</button><button type="button" data-type="conic">Conic</button></div>
          <label class="t3-opt t3-grad-angle" style="margin-top:14px">Angle<span class="t3-range"><input type="range" min="0" max="360" value="135" data-angle aria-label="Angle"><output data-angle-out>135°</output></span></label>
          <p class="t3-sub">Colours</p>
          <div class="t3-stops" data-stops></div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--ghost" data-add>Add a colour</button><button type="button" class="t3-btn t3-btn--ghost" data-random>Random</button></div>
          <p class="t3-sub">Presets</p>
          <div class="t3-presetrow" data-presets></div>
          <div class="t3-out"><label>CSS <button type="button" class="t3-link" data-copy>Copy CSS</button></label><textarea class="t3-area t3-code" rows="3" data-css readonly></textarea></div>
        </div>'''


TOOL = {
    'slug': 'css-gradient-generator',
    'name': 'CSS Gradient Generator',
    'title': 'CSS Gradient Generator: Linear, Radial and Conic Gradients with Live Preview',
    'desc': 'Make linear, radial and conic CSS gradients with up to five colours, set the angle and stops, start from presets or random, and copy the CSS with a solid fallback.',
    'eyebrow': 'Design · CSS · No sign-up',
    'h1': ('CSS', 'GRADIENT'),
    'lead': 'Pick colours and an angle, drag the stops, and copy the CSS. The 3D card is painted with your gradient and lifts off the floor.',
    'badges': ['Linear, radial, conic', 'Up to 5 colours', 'Copy-ready CSS'],
    'hero_icon': '<span class="t3-hue" aria-hidden="true"></span>',
    'glow': 'rgba(163, 91, 255, .3)',
    'stage_label': 'A 3D card floating over the floor, painted with the gradient you make.',
    'icon': icon_svg('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 15 15 3M9 21 21 9"/>'),
    'card': 'Make linear, radial and conic CSS gradients and copy the code.',
    'tag': 'Design',
    'category': 'DesignApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>Linear · 135°</span></div>', 'Pick the type and the angle.'),
        ('<div class="m-swatch"><i style="background:#4d6bff"></i><i style="background:#a35bff"></i><i style="background:#ff4f7b"></i></div>', 'Choose two to five colours and slide their positions.'),
        (step_table([('CSS', 'linear-gradient(…)'), ('Fallback', 'solid colour')]), 'Copy the CSS, with a solid colour first for old browsers.'),
    ],
    'uses': [
        ('“The hero section looks flat.”', tile('135°', 'gradient', '#a35bff'), 'Hero backgrounds', 'A soft gradient between two close colours adds depth without distracting from the text.'),
        ('“I need a button that stands out.”', tile('button', 'glow', '#ff4f7b'), 'Buttons and badges', 'A short, bright gradient on a button draws the eye. Keep the text contrast high.'),
        ('“Can CSS draw a flag stripe?”', tile('60%', 'hard stop', '#006a4e'), 'Hard stops', 'Put two colours at the same position for a sharp edge instead of a blend, like the Preset with green and red.'),
    ],
    'table': {
        'title': 'Gradient types',
        'cols': ['Type', 'What it does', 'Example'],
        'rows': [
            ('Linear', 'Blends along a straight line at an angle', 'linear-gradient(135deg, #4d6bff, #ff4f7b)'),
            ('Radial', 'Blends out from a centre point', 'radial-gradient(circle, #fff, #4d6bff)'),
            ('Conic', 'Blends round a centre, like a colour wheel', 'conic-gradient(from 0deg, red, yellow, red)'),
        ],
        'note': 'Angles: 0deg goes up, 90deg to the right, 180deg down.',
    },
    'example': {
        'title': 'Reading a gradient line',
        'paras': [
            'linear-gradient(135deg, #4d6bff 0%, #ff4f7b 100%) starts blue in the top-left corner and ends pink in the bottom-right.',
            'Add a middle stop, like #a35bff 55%, to steer the blend through purple, a little past the middle.',
        ],
        'math': '<p><span>135deg</span><b>top-left → bottom-right</b></p><p><span>#a35bff 55%</span><b>purple past the middle</b></p>',
    },
    'mistakes': [
        ('Grey in the middle', 'Blending two opposite colours (like blue and orange) passes through a dull grey. Add a middle stop with a bright colour.'),
        ('Low text contrast', 'Check text against the lightest and darkest part of the gradient, not just one end.'),
        ('No fallback colour', 'Put a solid background colour before the gradient for email and old browsers. The copied CSS does this.'),
    ],
    'faq': [
        ('How do I make a CSS gradient?', 'Use background: linear-gradient(angle, colour1, colour2). This tool writes it for you.'),
        ('Can I use more than two colours?', 'Yes, up to five here; CSS itself allows as many as you like.'),
        ('What is a conic gradient?', 'A gradient that turns round a centre point, good for pie charts and colour wheels.'),
        ('Do gradients slow a page?', 'No. CSS gradients are drawn by the browser and weigh almost nothing, unlike images.'),
        ('Can I share a gradient?', 'Yes. The settings are saved in the page link.'),
        ('Does it work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['box-shadow-generator', 'color-palette-generator', 'color-converter', 'color-contrast-checker'],
}
