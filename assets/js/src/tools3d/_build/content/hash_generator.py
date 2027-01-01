from content._art import tile, icon_svg, step_table
from content._dev import area, check, UP


def panel(t):
    return f'''
        <div class="t3-calc" data-hash>
          {area('hs-in', 'Text', 'Hello, Dhaka!', 4)}
          <label class="t3-drop" style="margin-top:12px;padding:18px"><input type="file" data-file aria-label="Choose a file to hash"><b>Or drop a file to hash it</b><small>Any file. It stays on your device.</small></label>
          <p class="t3-hint" data-src></p>
          <div class="t3-row">{check('data-upper', 'Capital letters')}</div>
          <ul class="t3-hashlist" data-list></ul>
          <p class="t3-sub">Check a hash</p>
          <label class="t3-field"><span class="t3-field__box" style="height:56px"><input id="hs-check" class="t3-code" placeholder="Paste the hash you were given" spellcheck="false" style="font-size:15px"></span></label>
          <p data-match class="t3-hint"></p>
        </div>'''


TOOL = {
    'slug': 'hash-generator',
    'name': 'Hash Generator (MD5, SHA-256)',
    'title': 'Hash Generator: MD5, SHA-1, SHA-256, SHA-384 and SHA-512 for Text and Files',
    'desc': 'Get the MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hash of text or any file, in your browser. Paste a hash you were given to check a download. Nothing is uploaded.',
    'eyebrow': 'Developer · Security · No sign-up',
    'h1': ('HASH', 'GENERATOR'),
    'lead': 'Type text or drop a file to see all five hashes at once. Paste a published hash to check that a download is exactly what it should be.',
    'badges': ['Five hash types', 'Files too', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>abc</b><i>→</i><b class="is-on">#</b></span>',
    'glow': 'rgba(61, 220, 151, .26)',
    'stage_label': 'A split-flap board showing the start of the SHA-256, SHA-1 and MD5 hashes. Every tile flips when even one character of the input changes.',
    'icon': icon_svg('<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>'),
    'card': 'MD5, SHA-1 and SHA-256/384/512 hashes of text or files, and a hash checker.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>Hello, Dhaka!</span></div>', 'Type text, or drop a file of any size your device can open.'),
        ('<div class="m-table"><p><span>SHA-256</span><b>a3f1…</b></p><p><span>MD5</span><b>9c2e…</b></p></div>', 'All five hashes appear at once.'),
        ('<div class="m-text"><span style="color:#3ddc97">✓ matches SHA-256</span></div>', 'Paste a hash you were given to check it matches.'),
    ],
    'uses': [
        ('“Is this download the real file?”', tile('SHA-256', '✓ match', '#1f9d55'), 'Checking downloads', 'Software sites publish a SHA-256 hash. Drop the file here and paste their hash: if it matches, the file was not changed.'),
        ('“Has this file changed since last week?”', tile('MD5', 'changed?', '#2f5bff'), 'Spotting changes', 'Any change, even one letter, gives a completely different hash.'),
        ('“The API wants a SHA-256 of the body.”', tile('{ }', '→ hash', '#ffb01f', '#1a1c24'), 'Developers', 'Paste the exact text to get its hash for tests and signatures.'),
    ],
    'table': {
        'title': 'Hash types',
        'cols': ['Type', 'Length', 'Safe for security?'],
        'rows': [
            ('MD5', '32 hex digits (128 bits)', 'No. Fine for checking accidental changes only'),
            ('SHA-1', '40 hex digits (160 bits)', 'No. Collisions have been made'),
            ('SHA-256', '64 hex digits (256 bits)', 'Yes. The usual choice'),
            ('SHA-384', '96 hex digits (384 bits)', 'Yes'),
            ('SHA-512', '128 hex digits (512 bits)', 'Yes'),
        ],
        'note': 'Hashes are one-way: you cannot turn a hash back into the text. For passwords, use bcrypt, scrypt or Argon2, not a plain hash.',
    },
    'example': {
        'title': 'One letter changes everything',
        'paras': [
            'The SHA-256 of “abc” starts ba7816bf. The SHA-256 of “abd” starts a52d159f.',
            'One letter changed, and the two hashes share nothing you could spot. That is why a matching hash is good proof that two files are identical.',
        ],
        'math': '<p><span>abc</span><b>ba7816bf…</b></p><p><span>abd</span><b>a52d159f…</b></p>',
    },
    'mistakes': [
        ('Using MD5 or SHA-1 for security', 'Both can be forced to collide. Use SHA-256 or better when someone might cheat.'),
        ('Hashing passwords with SHA-256', 'Plain hashes are too fast to stop guessing. Password storage needs a slow method like bcrypt or Argon2.'),
        ('Extra spaces or line breaks', 'A hidden space or newline at the end changes the hash. Check the exact text.'),
    ],
    'faq': [
        ('What is a hash?', 'A fixed-length fingerprint of data. The same input always gives the same hash; any change gives a different one.'),
        ('Can a hash be reversed?', 'No. You can only guess inputs and compare, which is why long, random inputs are safe.'),
        ('Is my file uploaded?', 'No. The hash is worked out in your browser, so even large private files stay on your device.'),
        ('Which hash should I use?', 'SHA-256 for almost everything. MD5 only to match an old checksum.'),
        ('Why are there capital letters?', 'Hex digits can be written in either case; they mean the same. Tick Capital letters to match a published hash.'),
        ('Does it work offline?', 'Yes, once the page has loaded.'),
    ],
    'related': ['uuid-generator', 'base64-encoder-decoder', 'password-generator', 'jwt-decoder'],
}
