from content._art import step_pair, step_table, tile, icon_svg


def panel(t):
    quick = [('katha', 1, '1 katha'), ('katha', 3, '3 katha'), ('katha', 5, '5 katha'), ('decimal', 10, '10 decimal'),
             ('decimal', 33, '33 decimal'), ('bigha', 1, '1 bigha'), ('acre', 1, '1 acre'), ('sqft', 1200, '1200 sq ft')]
    chips = ''.join(f'<button type="button" data-q="{u}" data-v="{v}">{lab}</button>' for u, v, lab in quick)
    return f'''
        <div class="t3-calc" data-land>
          <div class="t3-land-in">
            <label class="t3-field" for="la-v"><span class="t3-field__label">Area</span><span class="t3-field__box"><input id="la-v" inputmode="decimal" autocomplete="off" value="5" aria-describedby="la-answer"></span></label>
            <label class="t3-field"><span class="t3-field__label">Unit</span><select class="t3-input t3-land-unit" data-from aria-label="Unit of the area"></select></label>
          </div>
          <div class="t3-chips t3-land-quick" role="group" aria-label="Common areas">{chips}</div>
          <div class="t3-answer"><p id="la-answer" data-answer aria-live="polite"></p><button type="button" class="t3-btn" data-copy>Copy</button></div>
          <p class="t3-sub">The same area in every unit</p>
          <ul class="t3-units" data-units></ul>
          <p class="t3-formula">1 katha = 720 sq ft · 1 decimal (শতাংশ) = 435.6 sq ft · 1 bigha = 20 katha = 33 decimal · 1 acre = 100 decimal.</p>
        </div>'''


TOOL = {
    'slug': 'land-area-converter',
    'name': 'Land Area Converter (Katha, Decimal, Bigha)',
    'title': 'Land Area Converter: Katha, Decimal (Shotangsho), Bigha, Acre, Sq Ft and m²',
    'desc': 'Convert land area between katha, decimal (shotangsho), bigha, ojutangsho, acre, hectare, square feet, square metres and square yards. A 3D plot is drawn to scale.',
    'eyebrow': 'Converter · Land · Bangladesh units',
    'h1': ('LAND', 'AREA'),
    'lead': 'Type an area in any unit, from katha and decimal to acres and square metres, and see it in all the others at once. The 3D plot grows to the same size.',
    'badges': ['Katha, decimal, bigha', 'Acre, hectare, m²', 'Works offline'],
    'hero_icon': '<span class="t3-conv"><b>কাঠা</b><i>→</i><b class="is-on">FT²</b></span>',
    'glow': 'rgba(46, 143, 78, .32)',
    'stage_label': 'A square plot of land with a fence, drawn to scale beside a house, a tree and a person. It grows or shrinks to the area you type.',
    'icon': icon_svg('<path d="M3 20h18"/><path d="M5 20V10l7-6 7 6v10"/><path d="M9 20v-6h6v6"/>'),
    'card': 'Convert katha, decimal, bigha, acre, sq ft and m² at once, with a 3D plot drawn to scale.',
    'tag': 'Converter',
    'panel': panel,
    'steps': [
        ('<div class="m-input"><span>Area</span><b>5 <i>katha</i></b><span class="m-caret"></span></div>', 'Type an area and pick its unit: katha, decimal, bigha, acre, sq ft and more.'),
        (step_table([('decimal', '8.26'), ('sq ft', '3,600'), ('m²', '334.45')]), 'Every other unit fills in at once.'),
        (step_pair('5', 'katha', '3,600', 'sq ft'), 'Tap any unit to convert from it, or copy the answer.'),
    ],
    'uses': [
        ('“The deed says 8.25 decimal. How many katha?”', tile('8.25 dec', '4.99 katha', '#2e8f4e'), 'Reading a land deed', 'Deeds in Bangladesh often use decimal (shotangsho). 8.25 decimal is almost exactly 5 katha.'),
        ('“The developer offers 60% of a 5 katha plot.”', tile('5 katha', '3,600 sq ft', '#2f5bff'), 'Land and flat deals', 'A 5 katha plot is 3,600 sq ft. Knowing the area in sq ft helps compare it with the flats offered.'),
        ('“A relative abroad asks how big the land is.”', tile('1 bigha', '1,338 m²', '#ff7a3d'), 'Explaining to others', 'One bigha (20 katha) is 14,400 sq ft, 1,338 m² or about a third of an acre.'),
    ],
    'table': {
        'title': 'Bangladeshi land units in square feet',
        'cols': ['Unit', 'Square feet', 'Other units'],
        'rows': [
            ('1 ojutangsho (অযুতাংশ)', '4.356 sq ft', '1/100 decimal'),
            ('1 decimal / shotangsho (শতাংশ)', '435.6 sq ft', '40.47 m² · 1/100 acre'),
            ('1 katha (কাঠা)', '720 sq ft', '1.65 decimal · 66.89 m²'),
            ('1 bigha (বিঘা)', '14,400 sq ft', '20 katha · 33 decimal'),
            ('1 acre', '43,560 sq ft', '100 decimal · 3.03 bigha'),
            ('1 hectare', '107,639 sq ft', '247.1 decimal · 10,000 m²'),
        ],
        'note': 'These are the standard values used in Dhaka and most of the country. Some older local units (like the kani or gonda) differ by district, so check with the land office.',
    },
    'example': {
        'title': 'Turning decimal into katha',
        'paras': [
            'A plot is 16.5 decimal. One decimal is 435.6 sq ft, so the plot is 16.5 × 435.6 = 7,187.4 sq ft.',
            'One katha is 720 sq ft, so 7,187.4 ÷ 720 = 9.98 katha: almost exactly 10 katha. A quick rule: 1 katha is about 1.65 decimal.',
        ],
        'math': '<p><span>16.5 decimal × 435.6</span><b>7,187.4 sq ft</b></p><p><span>7,187.4 ÷ 720</span><b>9.98 katha</b></p>',
    },
    'mistakes': [
        ('Using 1.5 decimal per katha', 'One katha is 1.65 decimal. Using 1.5 makes a 10 katha plot look like 15 decimal instead of 16.5.'),
        ('Assuming the bigha is the same everywhere', 'The standard bigha is 33 decimal (14,400 sq ft), but some areas use local bighas of different sizes.'),
        ('Mixing up built-up area and land area', 'Flat sizes in sq ft are floor area. Land is measured in katha or decimal; the two are not the same thing.'),
    ],
    'faq': [
        ('How many square feet is 1 katha?', '720 sq ft.'),
        ('How many decimal is 1 katha?', '1.65 decimal.'),
        ('How many katha is 1 bigha?', '20 katha, which is 33 decimal or 14,400 sq ft.'),
        ('How many decimal in an acre?', '100 decimal.'),
        ('What is ojutangsho?', 'One hundredth of a decimal: 4.356 sq ft.'),
        ('Is my data sent anywhere?', 'No. Everything runs in your browser.'),
    ],
    'related': ['sqft-to-sqm', 'cm-to-inches', 'miles-to-km', 'time-zone-converter'],
}
