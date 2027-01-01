from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn


def panel(t):
    return f'''
        <div class="t3-calc" data-morse>
          {area('mo-t', 'Text', 'SOS Dhaka', 3, link_btn('data-copy-t', 'Copy'))}
          {area('mo-c', 'Morse code', '', 3, link_btn('data-copy-c', 'Copy'), code=True)}
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent" data-play>Play sound</button><span class="t3-lamp" data-lamp aria-hidden="true"></span></div>
          <div class="t3-opts">
            <label class="t3-opt">Speed<span class="t3-range"><input type="range" min="5" max="35" value="15" data-wpm aria-label="Speed in words per minute"><output data-wpm-out>15 wpm</output></span></label>
            <label class="t3-opt">Tone<select class="t3-input" data-hz><option value="550">Low (550 Hz)</option><option value="700" selected>Middle (700 Hz)</option><option value="880">High (880 Hz)</option></select></label>
          </div>
          <p class="t3-hint">Letters are separated by spaces and words by “/”.</p>
        </div>'''


TOOL = {
    'slug': 'morse-code-translator',
    'name': 'Morse Code Translator',
    'title': 'Morse Code Translator: Text to Morse and Morse to Text, with Sound and Light',
    'desc': 'Translate text to Morse code and Morse code back to text, then play it as sound at the speed you choose, with a flashing light. Letters, numbers and punctuation.',
    'eyebrow': 'Converter · Text · No sign-up',
    'h1': ('MORSE', 'CODE'),
    'lead': 'Type text or dots and dashes; the other box fills in. Press play to hear it, with a lamp that flashes in time. The board flips each letter into its signals.',
    'badges': ['Both directions', 'Sound and light', 'Speed control'],
    'hero_icon': '<span class="t3-conv"><b>S</b><i>→</i><b class="is-on">···</b></span>',
    'glow': 'rgba(255, 176, 31, .26)',
    'stage_label': 'A split-flap board with your text on top and its Morse code of dots and dashes below.',
    'icon': icon_svg('<circle cx="5" cy="12" r="1.5"/><path d="M9 12h5"/><circle cx="18" cy="12" r="1.5"/>'),
    'card': 'Translate text and Morse code both ways, and play it as sound and light.',
    'tag': 'Converter',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>SOS</span></div>', 'Type text, or paste Morse code in the lower box.'),
        ('<div class="m-text"><span>... --- ...</span></div>', 'The other box fills in at once.'),
        (step_table([('Speed', '15 wpm'), ('Tone', '700 Hz')]), 'Press play to hear it and watch the lamp flash.'),
    ],
    'uses': [
        ('“What does SOS look like?”', tile('SOS', '··· ——— ···', '#e63329'), 'Emergency signal', 'SOS is three dots, three dashes, three dots, sent with no gaps between the letters.'),
        ('“I’m learning Morse for ham radio.”', tile('15 wpm', 'practice', '#2f5bff'), 'Learning', 'Play words slowly, then raise the speed as you get better.'),
        ('“Decode this message from a puzzle.”', tile('.... ..', 'HI', '#17c3a2'), 'Puzzles and games', 'Paste the dots and dashes; spaces split letters and / splits words.'),
    ],
    'table': {
        'title': 'Morse code letters',
        'cols': ['Letter', 'Code', 'Letter', 'Code'],
        'rows': [
            ('A', '·−', 'N', '−·'), ('B', '−···', 'O', '−−−'), ('C', '−·−·', 'P', '·−−·'), ('D', '−··', 'Q', '−−·−'),
            ('E', '·', 'R', '·−·'), ('F', '··−·', 'S', '···'), ('G', '−−·', 'T', '−'), ('H', '····', 'U', '··−'),
            ('I', '··', 'V', '···−'), ('J', '·−−−', 'W', '·−−'), ('K', '−·−', 'X', '−··−'), ('L', '·−··', 'Y', '−·−−'), ('M', '−−', 'Z', '−−··'),
        ],
        'note': 'Numbers use five signals: 1 is ·−−−−, 5 is ·····, 0 is −−−−−.',
    },
    'example': {
        'title': 'How Morse timing works',
        'paras': [
            'A dot is one unit long and a dash three. The gap inside a letter is one unit, between letters three units, and between words seven.',
            'At 15 words per minute one unit is 1.2 ÷ 15 = 0.08 seconds, so a dash lasts 0.24 seconds.',
        ],
        'math': '<p><span>1 unit at 15 wpm</span><b>0.08 s</b></p><p><span>Dash</span><b>3 units</b></p><p><span>Word gap</span><b>7 units</b></p>',
    },
    'mistakes': [
        ('No spaces between letters', 'Without gaps, ·· could be I or EE. Leave a space between letters.'),
        ('Sending SOS with gaps', 'SOS is sent as one signal with no letter gaps: ···−−−···.'),
        ('Going fast too early', 'It is easier to learn letters at full speed with long gaps than slowly (the Farnsworth method).'),
    ],
    'faq': [
        ('How do I translate text to Morse code?', 'Type in the Text box. The Morse appears below, letters split by spaces and words by /.'),
        ('What does ... --- ... mean?', 'SOS, the international distress signal.'),
        ('Can I hear the Morse code?', 'Yes. Press Play sound; a lamp flashes in time.'),
        ('What speed should I use?', 'Beginners often start at 5–10 words per minute. Experienced operators send 20–30.'),
        ('Does it support Bangla letters?', 'No. International Morse covers Latin letters, numbers and some punctuation.'),
        ('Does it work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['roman-numeral-converter', 'number-base-converter', 'case-converter', 'url-encoder-decoder'],
}
