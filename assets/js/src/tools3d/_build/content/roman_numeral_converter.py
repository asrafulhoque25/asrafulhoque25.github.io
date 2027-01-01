from content._art import tile, icon_svg, step_table, step_pair


def panel(t):
    quick = [(4, '4'), (9, '9'), (14, '14'), (40, '40'), (90, '90'), (400, '400'), (1971, '1971'), (2027, '2027')]
    chips = ''.join(f'<button type="button" data-q="{v}">{lab}</button>' for v, lab in quick)
    return f'''
        <div class="t3-calc" data-roman>
          <div class="t3-pair">
            <label class="t3-field" for="ro-n"><span class="t3-field__label">Number</span><span class="t3-field__box"><input id="ro-n" inputmode="numeric" autocomplete="off" value="2027"></span></label>
            <span class="t3-swap" aria-hidden="true" style="cursor:default">⇄</span>
            <label class="t3-field" for="ro-r"><span class="t3-field__label">Roman numeral</span><span class="t3-field__box"><input id="ro-r" autocomplete="off" spellcheck="false" style="text-transform:uppercase"></span></label>
          </div>
          <div class="t3-chips" role="group" aria-label="Examples" style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr))">{chips}</div>
          <div class="t3-answer"><p data-answer aria-live="polite"></p><button type="button" class="t3-btn" data-copy>Copy</button></div>
          <p class="t3-hint" data-note></p>
          <p class="t3-sub">How it adds up</p>
          <ul class="t3-break" data-break></ul>
          <p class="t3-sub">A date in Roman numerals</p>
          <div class="t3-opts" style="margin-top:0"><label class="t3-opt">Date<input type="date" id="ro-d" class="t3-input"></label><div class="t3-opt">Result<p class="t3-date" data-date></p><button type="button" class="t3-link" data-copy-date>Copy</button></div></div>
        </div>'''


TOOL = {
    'slug': 'roman-numeral-converter',
    'name': 'Roman Numeral Converter',
    'title': 'Roman Numeral Converter: Numbers to Roman Numerals and Back (with Dates)',
    'desc': 'Convert numbers to Roman numerals and Roman numerals to numbers, from 1 to 3,999, with a step-by-step breakdown, dates in Roman numerals and a check for numerals written the wrong way.',
    'eyebrow': 'Converter · Numbers · No sign-up',
    'h1': ('ROMAN', 'NUMERALS'),
    'lead': 'Type a number or a Roman numeral; the other box fills in and the breakdown shows how it adds up. Turn any date into Roman numerals for a tattoo, a wedding or a book.',
    'badges': ['Both directions', 'Dates too', 'Spots mistakes'],
    'hero_icon': '<span class="t3-conv"><b>14</b><i>→</i><b class="is-on">XIV</b></span>',
    'glow': 'rgba(255, 176, 31, .26)',
    'stage_label': 'A split-flap board with the number on the top row and the Roman numeral on the bottom row.',
    'icon': icon_svg('<path d="M4 6h4M6 6v12M4 18h4"/><path d="m11 6 3 12 3-12"/><path d="M20 6v12"/>'),
    'card': 'Numbers to Roman numerals and back, with the breakdown and dates in Roman numerals.',
    'tag': 'Converter',
    'panel': panel,
    'steps': [
        ('<div class="m-input"><span>Number</span><b>1994</b><span class="m-caret"></span></div>', 'Type a number from 1 to 3,999, or a Roman numeral.'),
        (step_pair('1994', 'number', 'MCMXCIV', 'Roman'), 'The other box fills in at once.'),
        (step_table([('M', '1000'), ('CM', '900'), ('XC + IV', '90 + 4')]), 'The breakdown shows how the letters add up.'),
    ],
    'uses': [
        ('“I want our wedding date as a tattoo.”', tile('XIV·II', '14 February', '#ff4f7b'), 'Tattoos and gifts', 'Pick the date and copy it in Roman numerals. Check the order: day, month, year.'),
        ('“What year is MCMLXXI on this building?”', tile('MCMLXXI', '= 1971', '#2f5bff'), 'Buildings and films', 'Type the letters in the Roman box: 1971. The breakdown shows M + CM + LXX + I.'),
        ('“Is IIII a real Roman numeral?”', tile('IIII', '→ IV', '#ffb01f', '#1a1c24'), 'Clocks and checks', 'The standard form is IV, but many clock faces use IIII. The tool tells you the standard form.'),
    ],
    'table': {
        'title': 'Roman numerals',
        'cols': ['Letter', 'Value', 'Pairs that subtract'],
        'rows': [
            ('I', '1', 'IV = 4, IX = 9'),
            ('V', '5', '—'),
            ('X', '10', 'XL = 40, XC = 90'),
            ('L', '50', '—'),
            ('C', '100', 'CD = 400, CM = 900'),
            ('D', '500', '—'),
            ('M', '1,000', '—'),
        ],
        'note': 'A smaller letter before a bigger one is taken away; after it, it is added. The same letter is never used more than three times in a row.',
    },
    'example': {
        'title': 'Writing 2027 in Roman numerals',
        'paras': [
            'Break the number into thousands, hundreds, tens and ones: 2000 + 20 + 7.',
            '2000 is MM, 20 is XX and 7 is VII. Put them together: MMXXVII.',
        ],
        'math': '<p><span>2000</span><b>MM</b></p><p><span>20</span><b>XX</b></p><p><span>7</span><b>VII</b></p><p><span>2027</span><b>MMXXVII</b></p>',
    },
    'mistakes': [
        ('Writing 99 as IC', 'Only I, X and C can be taken away, and only from the next two letters up. 99 is XCIX.'),
        ('Using four of the same letter', 'Write 40 as XL, not XXXX, and 4 as IV (clocks are the exception).'),
        ('Mixing up the date order', 'Day-month-year and month-day-year give different results. Say which one you mean.'),
    ],
    'faq': [
        ('How do you write 2027 in Roman numerals?', 'MMXXVII.'),
        ('What is the largest Roman numeral?', 'Standard Roman numerals go up to 3,999 (MMMCMXCIX). Bigger numbers used a bar over the letters to mean × 1,000.'),
        ('Is there a Roman numeral for zero?', 'No. The Romans had no symbol for zero.'),
        ('Why do clocks show IIII instead of IV?', 'A long tradition among clock makers, partly for visual balance with VIII on the other side.'),
        ('Can it check if a numeral is written correctly?', 'Yes. If you type a non-standard form, it shows the standard one.'),
        ('Does it work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['number-base-converter', 'unix-timestamp-converter', 'case-converter', 'word-counter'],
}
