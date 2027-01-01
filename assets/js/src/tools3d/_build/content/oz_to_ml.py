from content._art import step_input, step_pair, step_table, can_svg, bottle_svg, cup_svg, icon_conv

US = 29.5735295625


def ml(oz):
    return f'{oz * US:,.2f}'.rstrip('0').rstrip('.')


TOOL = {
    'slug': 'oz-to-ml',
    'name': 'Ounces to ml Converter',
    'title': 'Ounces to ml Converter (fl oz to ml) with a 3D Measuring Jug',
    'desc': 'Convert US or UK fluid ounces to millilitres and back. A 3D measuring jug fills to the exact amount. Cups, spoons and cans in ml, plus a list converter.',
    'eyebrow': 'Converter · US and UK · No sign-up',
    'h1': ('OZ', 'TO ML'),
    'lead': 'Type fluid ounces or millilitres and the other box fills in. The glass jug fills to the same line, so you can see how much it really is.',
    'badges': ['US and UK ounces', 'Convert a whole list', 'Works offline'],
    'hero_icon': icon_conv('OZ', 'ML'),
    'glow': 'rgba(47, 139, 255, .35)',
    'stage_label': 'A 3D glass measuring jug. The liquid rises to the amount you type, with millilitres marked on the left and fluid ounces on the right.',
    'icon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h11l-1 5v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M17 8h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3"/><path d="M6 13h10"/></svg>',
    'card': 'Convert US or UK fluid ounces to millilitres and back, with a 3D jug that fills to the amount.',
    'tag': 'Converter',
    'conv': {
        'a_label': 'US fluid ounces', 'a_unit': 'fl oz', 'b_label': 'Millilitres', 'b_unit': 'ml', 'start': 8,
        'presets': [(1, '1'), (2, '2'), (4, '4'), (8, '8'), (12, '12'), (16, '16'), (16.9, '16.9'), (20, '20'), (32, '32')],
        'formula': 'One US fluid ounce is 29.5735 ml, so multiply by 29.5735.',
        'batch_hint': '8\n12\n16.9\n20',
        'extra': '<div class="t3-seg" role="group" aria-label="Which ounce"><button type="button" data-sys="us" aria-pressed="true">US fl oz</button><button type="button" data-sys="uk" aria-pressed="false">UK fl oz</button></div>',
    },
    'steps': [
        (step_input('Amount', '12', 'fl oz'), 'Type an amount in either box, or pick a common size.'),
        (step_pair('12', 'fl oz', '354.88', 'ml'), 'The other box changes as you type, and the jug fills to the line.'),
        (step_table([('1 fl oz', '29.57 ml'), ('8 fl oz', '236.59 ml'), ('12 fl oz', '354.88 ml')]), 'Copy the answer, or convert a whole list at once.'),
    ],
    'uses': [
        ('“This can says 12 fl oz. How much is that?”', can_svg('12 oz'), 'A can of soda', 'A US can holds 12 fluid ounces. Multiply by 29.57 and you get 354.88 ml, which is why cans are labelled 355 ml.'),
        ('“The bottle feeds 4 oz. Our bottle shows ml.”', bottle_svg(), 'A baby bottle', '4 US fl oz is 118.29 ml. Use the ml marks on the bottle, and follow the instructions on the milk tin.'),
        ('“The recipe wants 1 cup of milk.”', cup_svg(), 'A US recipe', 'A US cup is 8 fl oz, which is 236.59 ml. Nutrition labels round it to 240 ml.'),
    ],
    'table': {
        'title': 'US cups, cans and bottles in millilitres',
        'cols': ['What', 'US fl oz', 'Millilitres'],
        'pick': True,
        'rows': [
            (0.5, 'A tablespoon', '0.5 fl oz', '14.79 ml'),
            (1, 'A single espresso', '1 fl oz', '29.57 ml'),
            (1.5, 'A shot glass (US)', '1.5 fl oz', '44.36 ml'),
            (4, 'Half a cup', '4 fl oz', '118.29 ml'),
            (8, 'One US cup', '8 fl oz', '236.59 ml'),
            (12, 'A can of soda', '12 fl oz', '354.88 ml'),
            (16, 'A US pint', '16 fl oz', '473.18 ml'),
            (16.9, 'A 500 ml water bottle', '16.9 fl oz', '499.79 ml'),
            (20, 'A tall soft drink bottle', '20 fl oz', '591.47 ml'),
            (32, 'A US quart', '32 fl oz', '946.35 ml'),
            (64, 'Half a US gallon', '64 fl oz', '1,892.71 ml'),
            (128, 'A US gallon', '128 fl oz', '3,785.41 ml'),
        ],
        'note': 'Tap a row to put it in the converter. UK pints are bigger: 20 UK fl oz, or 568.26 ml.',
    },
    'example': {
        'title': 'Mixing cleaner from a US bottle',
        'paras': [
            'The label says 2 fl oz of cleaner for one US gallon of water. That is 59.15 ml for 3.785 litres.',
            'Your bucket holds 5 litres. Divide 5 by 3.785 to get 1.32, then multiply 1.32 by 59.15 ml. Pour about 78 ml. More does not clean better, it only leaves marks on the floor.',
        ],
        'math': '<p><span>2 fl oz × 29.57</span><b>59.15 ml</b></p><p><span>5 L ÷ 3.785 L</span><b>1.32</b></p><p><span>1.32 × 59.15 ml</span><b>78 ml</b></p>',
    },
    'mistakes': [
        ('Mixing up fluid ounces and ounces', 'A fluid ounce measures volume. An ounce (oz) on a kitchen scale measures weight, 28.35 g. 8 oz of flour is not 8 fl oz of flour.'),
        ('Using US numbers for a UK recipe', 'A UK fluid ounce is 28.41 ml, about 4% less than a US one, and a UK pint has 20 ounces instead of 16. Switch the converter to UK when the recipe is British.'),
        ('Trusting cup names in a café', 'Tall, grande and large are not measures. Look for the number in ounces or ml on the cup or the menu.'),
    ],
    'faq': [
        ('How many ml are in 1 fluid ounce?', 'One US fluid ounce is 29.5735 ml. One UK fluid ounce is 28.4131 ml.'),
        ('How many ml are in 8 oz?', '8 US fl oz is 236.59 ml, which is one US cup. Food labels round it to 240 ml.'),
        ('How many fluid ounces are in 500 ml?', '500 ml is 16.91 US fl oz, which is why water bottles say 16.9 fl oz.'),
        ('Is a UK fluid ounce the same as a US one?', 'No. A UK fluid ounce is 28.4131 ml and a US one is 29.5735 ml. Use the US and UK switch above the common sizes.'),
        ('How many ml are in a shot?', 'A US shot is usually 1.5 fl oz, which is 44.36 ml. Many bars outside the US pour 25 ml or 35 ml.'),
        ('Does this work offline?', 'Yes. Once the page has loaded, the converter runs in your browser with no connection needed.'),
    ],
    'related': ['kg-to-lbs', 'cm-to-inches', 'celsius-to-fahrenheit', 'color-converter'],
    'js': 'oz-to-ml',
}
