from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn

# A sample token (HS256, secret "asraful-demo"), built for this page
SAMPLE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0IiwibmFtZSI6IlJhaGltIiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzk4NzYxNjAwLCJleHAiOjE4MzAyOTc2MDB9.OeqENTF9hMZcElSstVon4hyl3t5QtCyJ5mw1SWJVC9U'


def panel(t):
    return f'''
        <div class="t3-calc" data-jwt>
          {area('jw-in', 'Token', SAMPLE, 4, code=True, ph='Paste a JWT (eyJ…)')}
          <p class="t3-err" data-err hidden></p>
          <p class="t3-status" data-status></p>
          <div class="t3-two">
            <div class="t3-out"><label>Header</label><pre class="t3-pre" data-head></pre></div>
            <div class="t3-out"><label>Payload {link_btn('data-copy-body', 'Copy')}</label><pre class="t3-pre" data-body></pre></div>
          </div>
          <p class="t3-sub">Claims</p>
          <div data-claims></div>
          <p class="t3-sub">Check the signature (HS256, HS384, HS512)</p>
          <label class="t3-field"><span class="t3-field__box" style="height:56px"><input id="jw-secret" class="t3-code" placeholder="Secret key (it stays in your browser)" spellcheck="false" autocomplete="off" style="font-size:15px"></span></label>
          <p data-verify class="t3-hint"></p>
        </div>'''


TOOL = {
    'slug': 'jwt-decoder',
    'name': 'JWT Decoder',
    'title': 'JWT Decoder: Read a JSON Web Token’s Header, Payload and Expiry, Check HS256',
    'desc': 'Paste a JSON Web Token to see its header and payload as JSON, the claims with exp, iat and nbf as real dates, whether it has expired, and check an HS256 signature with your secret. Nothing is sent anywhere.',
    'eyebrow': 'Developer · Auth · No sign-up',
    'h1': ('JWT', 'DECODER'),
    'lead': 'Paste a token to read it. The expiry becomes a real date, and the board shows the three parts: header, payload and signature.',
    'badges': ['Expiry as a date', 'HS256 check', 'Stays in your browser'],
    'hero_icon': '<span class="t3-conv"><b>eyJ</b><i>→</i><b class="is-on">{ }</b></span>',
    'glow': 'rgba(163, 91, 255, .28)',
    'stage_label': 'A split-flap board with three rows: the token’s header, payload and signature.',
    'icon': icon_svg('<rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
    'card': 'Decode a JWT’s header and payload, see when it expires, and check an HS256 signature.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>eyJhbGciOi…</span></div>', 'Paste the token, with or without “Bearer”.'),
        ('<div class="m-table"><p><span>alg</span><b>HS256</b></p><p><span>sub</span><b>1234</b></p></div>', 'Read the header and payload as JSON.'),
        (step_table([('Expires', 'in 2 hours'), ('Issued', '1 Jan 2027')]), 'See the expiry as a date and whether it is still valid.'),
    ],
    'uses': [
        ('“Why does the API say my token is invalid?”', tile('exp', 'expired 3 h ago', '#e63329'), 'Debugging login', 'Paste the token: if exp is in the past, the token has simply expired.'),
        ('“Which user and role is in this token?”', tile('sub', 'role: admin', '#a35bff'), 'Checking claims', 'The claims table shows the user ID, role, scopes and who issued the token.'),
        ('“Is the backend signing with the right secret?”', tile('HS256', '✓ verified', '#1f9d55'), 'Testing signatures', 'Type the secret to check an HS256 token. It stays in your browser.'),
    ],
    'table': {
        'title': 'Common JWT claims',
        'cols': ['Claim', 'Meaning', 'Example'],
        'rows': [
            ('iss', 'Who issued the token', 'https://auth.example.com'),
            ('sub', 'Who it is about (the user)', '1234'),
            ('aud', 'Who it is for', 'my-api'),
            ('exp', 'When it expires (Unix time)', '1830297600'),
            ('iat', 'When it was issued', '1798761600'),
            ('nbf', 'Not valid before', '1798761600'),
            ('jti', 'A unique ID for the token', 'a1b2c3'),
        ],
        'note': 'Times are in seconds since 1 January 1970 (UTC). The Unix timestamp converter reads them too.',
    },
    'example': {
        'title': 'Reading an expiry time',
        'paras': [
            'The sample token’s payload has "exp": 1830297600. That is a Unix timestamp: seconds since 1 January 1970.',
            '1830297600 is 1 January 2028, 00:00 UTC. The decoder shows this as a date and tells you how long is left.',
        ],
        'math': '<p><span>exp</span><b>1830297600</b></p><p><span>As a date</span><b>1 Jan 2028, 00:00 UTC</b></p>',
    },
    'mistakes': [
        ('Thinking the payload is secret', 'Anyone can decode a JWT. It is signed, not encrypted. Never put passwords in it.'),
        ('Trusting a token without checking the signature', 'Decoding does not prove the token is real. Your server must verify the signature.'),
        ('Pasting live production tokens into online decoders', 'Many decoders send tokens to a server. This one does not, but treat live tokens like passwords.'),
    ],
    'faq': [
        ('What is a JWT?', 'A JSON Web Token: three Base64URL parts (header, payload, signature) joined by dots, used to prove who a user is.'),
        ('Is it safe to paste my token here?', 'The decoding happens in your browser and nothing is sent. Still, use test tokens when you can.'),
        ('Can it verify RS256 tokens?', 'Not yet. RS256 and ES256 need a public key; this tool checks HS256, HS384 and HS512 with a secret.'),
        ('Why does my token show “expired”?', 'Its exp time is in the past compared with your computer’s clock.'),
        ('Can I edit a token here?', 'No. Changing the payload would break the signature anyway.'),
        ('What does the sample token contain?', 'A made-up user (Rahim, role admin) with an expiry in 2028. It is signed with the secret asraful-demo, so you can try the signature check.'),
    ],
    'related': ['base64-encoder-decoder', 'unix-timestamp-converter', 'hash-generator', 'json-formatter'],
}
