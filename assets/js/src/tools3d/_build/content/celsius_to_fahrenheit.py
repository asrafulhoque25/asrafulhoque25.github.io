from content._art import step_input, step_pair, step_table, oven_svg, weather_svg, baby_svg, icon_conv, svg_box, _label

fever = svg_box('<ellipse cx="60" cy="143" rx="30" ry="4" fill="#000" opacity=".35"/><rect x="50" y="14" width="20" height="100" rx="10" fill="#f4f2ee"/><rect x="56" y="40" width="8" height="80" rx="4" fill="#ff2e3b"/><circle cx="60" cy="122" r="16" fill="#ff2e3b"/>' + _label(60, 30, '38°', 12, '#1a1c24'))

TOOL = {
    'slug': 'celsius-to-fahrenheit',
    'name': 'Celsius to Fahrenheit Converter',
    'title': 'Celsius to Fahrenheit Converter (°C to °F) with a 3D Thermometer',
    'desc': 'Convert Celsius to Fahrenheit and back, with Kelvin and the formula. A 3D thermometer rises to the temperature, with snow below freezing.',
    'eyebrow': 'Converter · Temperature · No sign-up',
    'h1': ('°C', 'TO °F'),
    'lead': 'Type Celsius or Fahrenheit and the other box fills in. The thermometer rises to the same line and changes colour, from frost to heat.',
    'badges': ['Kelvin too', 'Oven and weather', 'Works offline'],
    'hero_icon': icon_conv('°C', '°F'),
    'glow': 'rgba(255, 159, 28, .3)',
    'stage_label': 'A 3D thermometer on a board marked in degrees Celsius and Fahrenheit. The liquid rises to the temperature you type.',
    'icon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14.76V4a2 2 0 0 0-4 0v10.76a4 4 0 1 0 4 0Z"/></svg>',
    'card': 'Convert Celsius and Fahrenheit both ways, with Kelvin and a 3D thermometer.',
    'tag': 'Converter',
    'conv': {
        'a_label': 'Celsius', 'a_unit': '°C', 'b_label': 'Fahrenheit', 'b_unit': '°F', 'start': 20, 'dp': 1,
        'presets': [(-40, '−40'), (-18, '−18'), (0, '0'), (20, '20'), (37, '37'), (100, '100'), (180, '180'), (200, '200'), (220, '220')],
        'formula': 'Multiply Celsius by 9/5 (that is 1.8) and add 32. To go back, take away 32 and multiply by 5/9.',
        'batch_hint': '-18\n0\n37\n180',
    },
    'steps': [
        (step_input('Temperature', '180', '°C'), 'Type a temperature in either box. Minus numbers work too.'),
        (step_pair('180', '°C', '356', '°F'), 'The other box changes as you type, and the thermometer rises to it.'),
        (step_table([('0 °C', '32 °F'), ('37 °C', '98.6 °F'), ('100 °C', '212 °F')]), 'Read Kelvin and a plain-words feel for the temperature under it.'),
    ],
    'uses': [
        ('“The US recipe says bake at 350 °F.”', oven_svg('350°F'), 'Baking from a US recipe', '350 °F is 176.7 °C, so set the oven to 180 °C. In a fan oven, most recipes say to go about 20 °C lower.'),
        ('“The forecast says 95 °F. Is that hot?”', weather_svg('95°F'), 'Reading a weather forecast', '95 °F is 35 °C. That is a hot day, so drink water and stay out of the midday sun.'),
        ('“The thermometer says 38 °C. What is that in °F?”', fever, 'Checking a temperature', '38 °C is 100.4 °F. Many doctors treat 38 °C and above as a fever. Ask a doctor if you are worried.'),
    ],
    'table': {
        'title': 'Temperatures worth knowing',
        'cols': ['What', 'Celsius', 'Fahrenheit'],
        'pick': True,
        'rows': [
            (-40, 'Where the two scales meet', '−40 °C', '−40 °F'),
            (-18, 'A home freezer', '−18 °C', '−0.4 °F'),
            (0, 'Water freezes', '0 °C', '32 °F'),
            (4, 'A fridge', '4 °C', '39.2 °F'),
            (20, 'A comfortable room', '20 °C', '68 °F'),
            (37, 'Normal body temperature', '37 °C', '98.6 °F'),
            (38, 'Where many doctors say fever', '38 °C', '100.4 °F'),
            (100, 'Water boils (at sea level)', '100 °C', '212 °F'),
            (160, 'A low oven', '160 °C', '320 °F'),
            (180, 'A medium oven', '180 °C', '356 °F'),
            (200, 'A hot oven', '200 °C', '392 °F'),
            (220, 'A very hot oven', '220 °C', '428 °F'),
        ],
        'note': 'Tap a row to put it in the converter. US recipes often say 350 °F, which is 176.7 °C.',
    },
    'example': {
        'title': 'Baking a US cake recipe in a European oven',
        'paras': [
            'The recipe says to bake at 350 °F for 30 minutes. Your oven dial is in Celsius.',
            'Take away 32 to get 318, then multiply by 5/9 to get 176.7 °C. Most ovens step in 10 or 20 degrees, so set it to 180 °C, or 160 °C if it is a fan oven.',
        ],
        'math': '<p><span>350 °F − 32</span><b>318</b></p><p><span>318 × 5 ÷ 9</span><b>176.7 °C</b></p><p><span>Round to the dial</span><b>180 °C</b></p>',
    },
    'mistakes': [
        ('Adding 32 first', 'Going from °C to °F, multiply by 1.8 first and then add 32. Going back, take away 32 first and then multiply by 5/9.'),
        ('Trusting “double it and add 30” for ovens', 'The shortcut works near room temperature, but 180 °C becomes 390 °F instead of 356 °F. Use the real formula for cooking.'),
        ('Forgetting about fan ovens', 'A fan oven cooks hotter than the number on the dial. Recipes written for a normal oven usually need about 20 °C less.'),
    ],
    'faq': [
        ('What is the formula for Celsius to Fahrenheit?', '°F = °C × 9/5 + 32. For example, 20 °C × 1.8 is 36, plus 32 is 68 °F.'),
        ('What is the formula for Fahrenheit to Celsius?', '°C = (°F − 32) × 5/9. For example, 68 °F minus 32 is 36, times 5/9 is 20 °C.'),
        ('At what temperature are Celsius and Fahrenheit the same?', 'At −40. −40 °C is exactly −40 °F.'),
        ('What is normal body temperature in Fahrenheit?', 'About 37 °C, which is 98.6 °F. It changes a little during the day and from person to person.'),
        ('How do I get Kelvin?', 'Add 273.15 to the Celsius number. 20 °C is 293.15 K. The converter shows it under the answer.'),
        ('Does this work offline?', 'Yes. Once the page has loaded, the converter runs in your browser with no connection needed.'),
    ],
    'related': ['oz-to-ml', 'kg-to-lbs', 'cm-to-inches', 'unix-timestamp-converter'],
}
