from content._art import step_input, step_pair, step_table, tile, icon_conv, icon_svg

ING = [(120, 'All-purpose flour (maida)'), (198, 'White sugar'), (213, 'Brown sugar, packed'), (113, 'Icing sugar'),
       (227, 'Butter'), (198, 'Vegetable oil'), (336, 'Honey'), (85, 'Cocoa powder'), (128, 'Cornstarch'),
       (237, 'Water'), (244, 'Milk')]
# Two ingredients share 198 g, so each option needs its own value to stay selectable
_opts = ''.join(f'<option value="{g + (0.001 if n == "Vegetable oil" else 0)}">{n}</option>' for g, n in ING)

TOOL = {
    'slug': 'cups-to-grams',
    'name': 'Cups to Grams Converter (Baking)',
    'title': 'Cups to Grams Converter for Baking: Flour, Sugar, Butter, Oil and More',
    'desc': 'Convert US cups to grams and grams to cups for flour, sugar, brown sugar, butter, oil, honey, cocoa, milk and water. A 3D measuring jug fills to the same volume.',
    'eyebrow': 'Converter · Baking · No sign-up',
    'h1': ('CUPS', 'TO GRAMS'),
    'lead': 'Pick the ingredient, then type cups or grams. A cup of flour and a cup of honey weigh very different amounts, so the grams change with the ingredient.',
    'badges': ['11 ingredients', 'Tablespoons and ml', 'Works offline'],
    'hero_icon': icon_conv('CUP', 'G'),
    'glow': 'rgba(255, 176, 31, .26)',
    'stage_label': 'A 3D measuring jug that fills to the volume of the cups you type, with the weight in grams for your ingredient.',
    'icon': icon_svg('<path d="M5 8h12v6a6 6 0 0 1-12 0Z"/><path d="M17 10h2a2 2 0 0 1 0 4h-2"/><path d="M8 3v2M12 3v2"/>'),
    'card': 'Convert cups to grams for flour, sugar, butter and more, with a 3D measuring jug.',
    'tag': 'Converter',
    'conv': {
        'a_label': 'US cups', 'a_unit': 'cups', 'b_label': 'Grams', 'b_unit': 'g', 'start': 2, 'dp': 0,
        'presets': [(0.25, '¼'), (0.333333, '⅓'), (0.5, '½'), (0.75, '¾'), (1, '1'), (1.5, '1½'), (2, '2'), (3, '3')],
        'formula': 'Grams = cups × the weight of one cup of that ingredient. A US cup holds 236.6 ml. Weights follow the King Arthur Baking chart where it lists the ingredient.',
        'batch_hint': '0.5\n1\n2.5',
        'extra': f'<label class="t3-opt" style="margin-top:16px">Ingredient<select class="t3-input" data-ing aria-label="Ingredient">{_opts}</select></label>',
    },
    'steps': [
        ('<div class="m-input"><span>Ingredient</span><b>Flour</b><span class="m-caret"></span></div>', 'Pick what you are measuring: flour, sugar, butter and so on.'),
        (step_pair('2', 'cups', '240', 'g'), 'Type cups or grams. The other box fills in for that ingredient.'),
        (step_table([('tbsp', '32'), ('ml', '473'), ('oz', '8.47')]), 'Read tablespoons, ml and ounces too.'),
    ],
    'uses': [
        ('“The US cake recipe says 2¼ cups of flour.”', tile('2¼ cups', '270 g flour', '#ffb01f', '#1a1c24'), 'Baking from US recipes', 'Type 2.25 with flour picked: 270 g. Weighing gives the same cake every time.'),
        ('“I only have a scale, no cups.”', tile('200 g', '1 cup sugar', '#ff4f7b'), 'Weighing instead of scooping', 'Type grams in the right box to see how many cups a recipe means.'),
        ('“How much butter is 1 cup?”', tile('1 cup', '227 g butter', '#2f5bff'), 'Butter', 'One cup of butter is 227 g: two US sticks of about 113 g each.'),
    ],
    'table': {
        'title': 'One US cup in grams',
        'cols': ['Ingredient', '1 cup', '½ cup', '¼ cup'],
        'rows': [
            ('All-purpose flour', '120 g', '60 g', '30 g'),
            ('White sugar', '198 g', '99 g', '50 g'),
            ('Brown sugar, packed', '213 g', '107 g', '53 g'),
            ('Icing sugar', '113 g', '57 g', '28 g'),
            ('Butter', '227 g', '113 g', '57 g'),
            ('Vegetable oil', '198 g', '99 g', '50 g'),
            ('Honey', '336 g', '168 g', '84 g'),
            ('Cocoa powder', '85 g', '43 g', '21 g'),
            ('Water', '237 g', '118 g', '59 g'),
        ],
        'note': 'Flour weight depends on how you fill the cup: spooned and levelled is about 120 g, scooped from the bag can be 140 g or more.',
    },
    'example': {
        'title': 'Turning a recipe into grams',
        'paras': [
            'A recipe asks for 1½ cups of flour and ¾ cup of sugar. Multiply each by the weight of one cup.',
            'Flour: 1.5 × 120 = 180 g. Sugar: 0.75 × 198 = 148.5 g, so about 149 g. Write the grams on the recipe and use a scale next time.',
        ],
        'math': '<p><span>1.5 cups flour × 120</span><b>180 g</b></p><p><span>0.75 cup sugar × 198</span><b>149 g</b></p>',
    },
    'mistakes': [
        ('Using one number for every ingredient', 'A cup of honey (336 g) weighs almost three times a cup of flour (120 g). Always pick the ingredient.'),
        ('Scooping flour straight from the bag', 'Scooping packs the flour and adds up to 20%. Spoon it into the cup and level it off.'),
        ('Mixing US and metric cups', 'A US cup is 236.6 ml. A metric cup (Australia, some others) is 250 ml, about 6% more.'),
    ],
    'faq': [
        ('How many grams is 1 cup of flour?', 'About 120 g for all-purpose flour, spooned and levelled. Some charts use 125–140 g.'),
        ('How many grams is 1 cup of sugar?', 'About 198 g for white sugar.'),
        ('How many grams in a cup of butter?', '227 g.'),
        ('Why does a cup of flour weigh less than a cup of water?', 'Flour has air between the grains, so the same space holds less weight. A cup of water is about 237 g.'),
        ('Is a cup always 240 ml?', 'A US cup is 236.6 ml. Nutrition labels round it to 240 ml, and metric cups are 250 ml.'),
        ('Does this work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['grams-to-ounces', 'oz-to-ml', 'celsius-to-fahrenheit', 'liters-to-gallons'],
}
