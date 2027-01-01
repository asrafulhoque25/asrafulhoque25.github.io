from content._art import tile, icon_svg, step_table
from content._dev import COPY


def field(key, label, base_label, value=''):
    return f'<label class="t3-base"><span>{label}<small>{base_label}</small></span><input data-b="{key}" class="t3-code" value="{value}" spellcheck="false" autocomplete="off" aria-label="{label}"><button type="button" class="t3-icon-btn" data-copy-b="{key}" aria-label="Copy {label}">{COPY}</button></label>'


def panel(t):
    return f'''
        <div class="t3-calc" data-base>
          <div class="t3-bases">
            {field('dec', 'Decimal', 'base 10')}
            {field('hex', 'Hexadecimal', 'base 16')}
            {field('bin', 'Binary', 'base 2')}
            {field('oct', 'Octal', 'base 8')}
            <label class="t3-base"><span>Base <input type="number" data-custom-base value="36" min="2" max="36" class="t3-input t3-base__n" aria-label="Custom base"></span><input data-b="custom" class="t3-code" spellcheck="false" autocomplete="off" aria-label="Number in the custom base"><button type="button" class="t3-icon-btn" data-copy-b="custom" aria-label="Copy">{COPY}</button></label>
          </div>
          <p class="t3-err" data-err hidden></p>
          <div class="t3-row"><label class="t3-check"><input type="checkbox" data-upper checked> Hex in capitals</label></div>
          <p class="t3-sub">Bits (click a bit to flip it)</p>
          <div class="t3-bits" data-bits></div>
          <p class="t3-hint" data-info></p>
        </div>'''


TOOL = {
    'slug': 'number-base-converter',
    'name': 'Number Base Converter (Binary, Hex)',
    'title': 'Number Base Converter: Decimal, Binary, Hex, Octal and Any Base 2–36',
    'desc': 'Convert numbers between decimal, binary, hexadecimal, octal and any base from 2 to 36, live in every box, with very large numbers and a bit view you can click to flip bits.',
    'eyebrow': 'Developer · Numbers · No sign-up',
    'h1': ('NUMBER', 'BASES'),
    'lead': 'Type in any box and the others fill in. Click a bit to flip it and watch every base change; the board shows decimal, hex and binary.',
    'badges': ['Bases 2 to 36', 'Big numbers', 'Click to flip bits'],
    'hero_icon': '<span class="t3-conv"><b>255</b><i>→</i><b class="is-on">FF</b></span>',
    'glow': 'rgba(61, 220, 151, .26)',
    'stage_label': 'A split-flap board with the number in decimal, hexadecimal and binary.',
    'icon': icon_svg('<path d="M4 7h4v10H4zM12 7v10M16 7h4v4h-4v6h4"/>'),
    'card': 'Convert between decimal, binary, hex, octal and any base, with a clickable bit view.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-input"><span>Decimal</span><b>255</b><span class="m-caret"></span></div>', 'Type a number in any box, in its own base.'),
        (step_table([('Hex', 'FF'), ('Binary', '1111 1111'), ('Octal', '377')]), 'Every other base fills in as you type.'),
        ('<div class="m-text"><span>1 1 1 1 0 1 1 1</span></div>', 'Click a bit to flip it and see the numbers change.'),
    ],
    'uses': [
        ('“What colour is #4D6BFF in numbers?”', tile('4D', '= 77', '#2f5bff'), 'Colours and CSS', 'Each pair of hex digits in a colour is a number from 0 to 255. Type 4D in the hex box: 77.'),
        ('“Which permission is chmod 755?”', tile('755', '111 101 101', '#17c3a2'), 'Linux permissions', 'Type 755 in octal: binary 111 101 101 means rwx for the owner and r-x for the others.'),
        ('“I need bit 5 set in this flag.”', tile('1 << 5', '= 32', '#ffb01f', '#1a1c24'), 'Bit flags', 'Click bit 5 in the bit view to turn it on and read the value in decimal and hex.'),
    ],
    'table': {
        'title': 'The same numbers in different bases',
        'cols': ['Decimal', 'Binary', 'Octal', 'Hex'],
        'rows': [
            ('0', '0', '0', '0'),
            ('7', '111', '7', '7'),
            ('10', '1010', '12', 'A'),
            ('15', '1111', '17', 'F'),
            ('16', '1 0000', '20', '10'),
            ('100', '110 0100', '144', '64'),
            ('255', '1111 1111', '377', 'FF'),
            ('1,024', '100 0000 0000', '2000', '400'),
        ],
        'note': 'Prefixes you may see: 0x for hex (0xFF), 0b for binary (0b1010) and 0o for octal. The boxes accept them.',
    },
    'example': {
        'title': 'Turning binary 1011 into decimal',
        'paras': [
            'Each binary digit is worth twice the one to its right: 8, 4, 2, 1 for four digits.',
            '1011 has ones in the 8, 2 and 1 places: 8 + 2 + 1 = 11. In hex that is B, and in octal 13.',
        ],
        'math': '<p><span>1×8 + 0×4 + 1×2 + 1×1</span><b>11</b></p><p><span>In hex</span><b>B</b></p>',
    },
    'mistakes': [
        ('Reading 10 as ten in every base', '10 means the base itself: two in binary, eight in octal, sixteen in hex.'),
        ('Mixing up 0 and O, or 1 and l', 'Only digits and the letters for that base are allowed. The box turns red when something does not fit.'),
        ('Losing precision with big numbers', 'Many tools break past 2⁵³. These boxes use exact big integers, so long numbers stay correct.'),
    ],
    'faq': [
        ('How do I convert decimal to binary?', 'Type the number in the Decimal box. The Binary box shows it at once.'),
        ('What is hexadecimal?', 'Base 16: digits 0–9, then A to F for 10 to 15. One hex digit stands for four bits.'),
        ('How big can the numbers be?', 'As big as you like; the boxes use exact big integers. The bit view draws up to 64 bits.'),
        ('What is base 36?', 'Base 36 uses 0–9 and A–Z, and is handy for short IDs.'),
        ('Can I type negative numbers?', 'Yes, with a minus sign. The bits show the size without the sign.'),
        ('Does it work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['color-converter', 'roman-numeral-converter', 'hash-generator', 'unix-timestamp-converter'],
}
