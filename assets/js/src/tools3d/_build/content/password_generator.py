from content._art import tile, icon_svg, step_table, step_text
from content._dev import check


def panel(t):
    sets = ''.join(check(f'data-set="{k}"', n, True) for k, n in [('lower', 'a–z'), ('upper', 'A–Z'), ('digits', '0–9'), ('symbols', '!@#$')])
    return f'''
        <div class="t3-calc" data-pw>
          <label class="t3-opt">Length<span class="t3-range"><input type="range" min="6" max="64" value="20" data-len aria-label="Length"><output data-len-out>20</output></span></label>
          <div class="t3-row">{sets}{check('data-similar', 'Leave out look-alikes (l 1 O 0)')}</div>
          <div class="t3-strength" data-strength aria-live="polite"></div>
          <ul class="t3-pwlist" data-list aria-label="Passwords"></ul>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent" data-again>Make new ones</button><label class="t3-select">How many <select data-n><option>1</option><option>3</option><option selected>5</option><option>10</option></select></label></div>
          <p class="t3-sub">Check a password you already use</p>
          <div class="t3-row" style="margin-top:0"><input type="password" class="t3-input" data-test autocomplete="off" placeholder="Type it here; it never leaves this page" style="flex:1;min-width:200px" aria-label="Password to check"><button type="button" class="t3-btn t3-btn--ghost" data-eye>Show</button></div>
          <p class="t3-hint" data-test-out></p>
        </div>'''


TOOL = {
    'slug': 'password-generator',
    'name': 'Strong Password Generator',
    'title': 'Strong Password Generator | Secure, Random, Made in Your Browser',
    'desc': 'Make strong random passwords with your browser’s secure random numbers: choose the length, letters, numbers and symbols, leave out look-alike characters, and see the strength in bits and how long it would take to crack. Check your own password too.',
    'eyebrow': 'Security · Passwords · Nothing sent',
    'h1': ('PASSWORD', 'GENERATOR'),
    'lead': 'Slide the length and pick the characters; new passwords appear at once. The 3D gauge shows how strong they are, from red to green, and the same gauge checks a password you already use.',
    'badges': ['Crypto-secure random', 'Strength in bits', 'Never sent anywhere'],
    'hero_icon': '<span class="t3-conv"><b>***</b><i>→</i><b class="is-on">90 bits</b></span>',
    'glow': 'rgba(61, 220, 151, .24)',
    'stage_label': 'A dashboard gauge showing password strength in bits of entropy, with red, amber and green zones.',
    'icon': icon_svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><path d="M12 15v2"/>'),
    'card': 'Make strong random passwords and see how long they would take to crack.',
    'tag': 'Security',
    'category': 'SecurityApplication',
    'panel': panel,
    'steps': [
        (step_table([('Length', '20'), ('Sets', 'a–z A–Z 0–9 !@#')]), 'Pick the length and characters.'),
        (step_text(['q7#Vd!mZ2^rT9…']), 'Passwords appear at once.'),
        (step_table([('Strength', 'Very strong'), ('Bits', '131')]), 'Check the strength, then copy.'),
    ],
    'uses': [
        ('“I need a password for a new client’s WordPress.”', tile('20', 'characters', '#3ddc97', '#1a1c24'), 'New accounts', 'Use 16–20 characters with all four sets, then save it in a password manager.'),
        ('“The bank site won’t accept symbols.”', tile('a1', 'no symbols', '#2f5bff'), 'Strict forms', 'Untick symbols and add length instead: 20 letters and numbers is still very strong.'),
        ('“I have to read it out over the phone.”', tile('l≠1', 'clear', '#ffb01f', '#1a1c24'), 'Sharing by voice', 'Leave out look-alikes so nobody mixes up l, 1, O and 0.'),
    ],
    'table': {
        'title': 'How strong is strong enough?',
        'cols': ['Bits', 'Rating', 'Example'],
        'rows': [
            ('under 45', 'Weak', '8 lower-case letters (38 bits)'),
            ('45–64', 'Fair', '10 letters and numbers (60 bits)'),
            ('65–89', 'Strong', '12 characters, all four sets (78 bits)'),
            ('90 and up', 'Very strong', '16 characters, all four sets (105 bits)'),
        ],
        'note': 'Crack times assume 10 billion guesses a second against a stolen, fast-hashed password list; real sites lock you out much sooner.',
    },
    'example': {
        'title': 'Working out the bits',
        'paras': [
            'With lower case, upper case, digits and symbols there are 26 + 26 + 10 + 25 = 87 possible characters.',
            'Each character adds log₂(87) ≈ 6.44 bits, so 20 characters give about 129 bits.',
        ],
        'math': '<p><span>log₂(87)</span><b>6.44 bits each</b></p><p><span>× 20 characters</span><b>≈ 129 bits</b></p>',
    },
    'mistakes': [
        ('Using one password everywhere', 'When one site leaks, attackers try the same email and password on others. Use a different one for each site.'),
        ('Adding a year or name', 'Words and years are guessed first. Random characters beat Dhaka2027!'),
        ('Keeping them in a note', 'Use a password manager (Bitwarden, 1Password, your browser) and turn on two-step sign-in.'),
    ],
    'faq': [
        ('Are these passwords really random?', 'Yes. They use crypto.getRandomValues, the browser’s secure random number source, with no bias towards any character.'),
        ('Is my password sent anywhere?', 'No. Passwords are made and checked on this page only. Nothing is stored or sent.'),
        ('How long should a password be?', 'At least 12 characters; 16–20 is better for email, banking and admin accounts.'),
        ('What does “bits of entropy” mean?', 'How many yes-or-no guesses it takes to cover every possibility. Each extra bit doubles the work.'),
        ('How accurate is the checker?', 'It is an estimate from length, character types and common patterns. A password that appeared in a leak is weak whatever the score.'),
        ('Should I use a passphrase instead?', 'Four or more random words are strong and easier to type, as long as the words are picked at random.'),
    ],
    'related': ['hash-generator', 'uuid-generator', 'base64-encoder-decoder', 'jwt-decoder'],
}
