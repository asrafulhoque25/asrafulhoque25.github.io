from content._art import tile, icon_svg, step_table, step_text
from content._dev import check


def inp(k, label, v='', ph='', kind='text'):
    return f'<label class="t3-opt">{label}<input class="t3-input" type="{kind}" data-f="{k}" value="{v}" placeholder="{ph}" spellcheck="false" autocomplete="off"></label>'


def panel(t):
    types = [('url', 'Link'), ('whatsapp', 'WhatsApp'), ('wifi', 'Wi-Fi'), ('vcard', 'Contact'), ('text', 'Text'), ('email', 'Email'), ('phone', 'Phone'), ('sms', 'SMS')]
    seg = ''.join(f'<button type="button" data-type="{k}" aria-pressed="{"true" if k == "url" else "false"}">{n}</button>' for k, n in types)
    return f'''
        <div class="t3-calc" data-qr>
          <div class="t3-seg t3-seg--wrap" role="group" aria-label="What the code opens">{seg}</div>
          <div class="t3-qrf" data-for="url">{inp('url', 'Web address', 'https://asrafulhoque25.github.io/tools/', 'https://')}</div>
          <div class="t3-qrf" data-for="text" hidden><label class="t3-opt">Text<textarea class="t3-area" data-f="text" rows="3">Thank you for shopping with us!</textarea></label></div>
          <div class="t3-qrf t3-opts" data-for="whatsapp" hidden>{inp('wa', 'WhatsApp number', '8801712345678')}{inp('wamsg', 'Message (optional)', 'Hi! I want to order.')}</div>
          <div class="t3-qrf t3-opts" data-for="wifi" hidden>{inp('ssid', 'Network name (SSID)', 'Cafe Guest')}{inp('pass', 'Password', 'welcome2027')}<label class="t3-opt">Security<select class="t3-input" data-f="enc"><option value="WPA">WPA/WPA2/WPA3</option><option value="WEP">WEP</option><option value="nopass">None</option></select></label><label class="t3-check" style="align-self:end"><input type="checkbox" data-f="hidden"> Hidden network</label></div>
          <div class="t3-qrf t3-opts" data-for="vcard" hidden>{inp('vname', 'Full name', 'Md Asraful Hoque')}{inp('vphone', 'Mobile', '+8801712345678')}{inp('vemail', 'Email', 'hello@example.com')}{inp('vweb', 'Website', 'https://asrafulhoque25.github.io')}{inp('vorg', 'Company', '')}{inp('vtitle', 'Job title', 'Web developer')}{inp('vaddr', 'Address', 'Dhaka, Bangladesh')}</div>
          <div class="t3-qrf t3-opts" data-for="email" hidden>{inp('email', 'To', 'hello@example.com')}{inp('subject', 'Subject', 'Order question')}{inp('body', 'Message', '')}</div>
          <div class="t3-qrf" data-for="phone" hidden>{inp('phone', 'Phone number', '+8801712345678')}</div>
          <div class="t3-qrf t3-opts" data-for="sms" hidden>{inp('smsto', 'Number', '+8801712345678')}{inp('smsbody', 'Message', 'ORDER')}</div>
          <div class="t3-qrbox"><div class="t3-qrprev" data-preview></div>
            <div class="t3-qrside">
              <div class="t3-two"><label class="t3-opt">Code<span class="t3-colorbox"><input type="color" data-fg value="#0b0c10"><span>Dark</span></span></label><label class="t3-opt">Background<span class="t3-colorbox"><input type="color" data-bg value="#ffffff"><span>Light</span></span></label></div>
              <label class="t3-opt">Error correction<select class="t3-input" data-ecc><option value="L">L · 7% (smallest)</option><option value="M" selected>M · 15% (default)</option><option value="Q">Q · 25%</option><option value="H">H · 30% (print, stickers)</option></select></label>
              <label class="t3-opt">Border<span class="t3-range"><input type="range" min="0" max="8" value="4" data-margin><output data-margin-out>4</output></span></label>
              {check('data-dots', 'Round dots')}
            </div>
          </div>
          <p class="t3-warn" data-warn hidden></p>
          <p class="t3-hint" data-info></p>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent" data-dl="png" disabled>Download PNG</button><label class="t3-select">Size <select data-size><option value="512">512 px</option><option value="1024" selected>1024 px</option><option value="2048">2048 px</option><option value="4096">4096 px (print)</option></select></label><button type="button" class="t3-btn t3-btn--ghost" data-dl="svg" disabled>Download SVG</button><button type="button" class="t3-link" data-dl="copy" disabled>Copy the content</button></div>
          <details class="t3-batch"><summary><span class="t3-batch__icon" aria-hidden="true">≡</span><span><b>What is inside the code</b><small>The exact text a phone reads</small></span></summary><div class="t3-batch__body"><pre class="t3-pre" data-payload></pre></div></details>
        </div>'''


TOOL = {
    'slug': 'qr-code-generator',
    'name': 'QR Code Generator',
    'title': 'Free QR Code Generator (WhatsApp, Wi-Fi, Link) | PNG & SVG, No Sign-up',
    'desc': 'Make QR codes for a link, WhatsApp chat, Wi-Fi network, contact card (vCard), text, email, phone or SMS. Pick colours, error correction and border, and download PNG up to 4096 px or SVG. Free, no sign-up, codes never expire.',
    'eyebrow': 'Marketing · QR codes · No sign-up',
    'h1': ('QR CODE', 'GENERATOR'),
    'lead': 'Choose what the code should open and fill in the details. The 3D model builds your code from blocks, and rebuilds it in a wave when the content changes. Download it as PNG or SVG; it never expires.',
    'badges': ['8 kinds of code', 'PNG and SVG', 'Never expires'],
    'hero_icon': '<span class="t3-conv"><b>URL</b><i>→</i><b class="is-on">QR</b></span>',
    'glow': 'rgba(77, 107, 255, .28)',
    'stage_label': 'Your QR code built from small blocks standing on a tile, in your chosen colours, rising in a wave when the content changes.',
    'icon': icon_svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
    'card': 'Make QR codes for a link, WhatsApp, Wi-Fi, contact card, email or phone. PNG or SVG.',
    'tag': 'Marketing',
    'panel': panel,
    'steps': [
        (step_text(['Link · WhatsApp · Wi-Fi · Contact']), 'Choose what the code opens.'),
        (step_table([('Network', 'Cafe Guest'), ('Password', '••••••••')]), 'Fill in the details.'),
        (step_text(['PNG 1024 px · SVG']), 'Download and print or share it.'),
    ],
    'uses': [
        ('“Guests keep asking for the Wi-Fi password.”', tile('Wi-Fi', 'table card', '#2f5bff'), 'Cafes and offices', 'A Wi-Fi code joins the network when scanned, no typing needed. Print it on table cards.'),
        ('“Put our WhatsApp on the parcel.”', tile('WA', 'packaging', '#25d366', '#0b141a'), 'Shops', 'Customers scan the box and a chat opens with your message ready. Use SVG for sharp printing.'),
        ('“My business card needs a QR.”', tile('vCard', 'contact', '#ffb01f', '#1a1c24'), 'Business cards', 'A contact code saves your name, phone, email and website to the phone in one tap.'),
    ],
    'table': {
        'title': 'Error correction and print size',
        'cols': ['Level', 'Can lose', 'Use for'],
        'rows': [
            ('L', 'about 7%', 'Screens, short links, smallest code'),
            ('M', 'about 15%', 'Most uses (default)'),
            ('Q', 'about 25%', 'Print that may get scuffed'),
            ('H', 'about 30%', 'Stickers, outdoor signs, packaging'),
        ],
        'note': 'A rule of thumb: print the code at least a tenth as wide as the scanning distance (2 cm for 20 cm away, 30 cm for a poster 3 m away).',
    },
    'example': {
        'title': 'A Wi-Fi code',
        'paras': [
            'Network “Cafe Guest” with WPA password “welcome2027” becomes the text WIFI:T:WPA;S:Cafe Guest;P:welcome2027;;',
            'Phone cameras recognise this format and offer to join the network.',
        ],
        'math': '<p><span>Network + password</span><b>WIFI:T:WPA;S:…;P:…;;</b></p><p><span>Code</span><b>version 3 · 29 × 29</b></p>',
    },
    'mistakes': [
        ('Light code on a dark background', 'Many cameras cannot read inverted codes. Keep the code dark on light.'),
        ('No border', 'Scanners need a quiet border around the code. Keep 4 modules if you can.'),
        ('Long links in print', 'Long links make dense codes that are hard to scan small. Use a shorter address.'),
    ],
    'faq': [
        ('Do these QR codes expire?', 'No. The content is in the code itself, not on a server, so it works for as long as the thing it opens does.'),
        ('Can I change where the code points later?', 'Not with a static code. Point it at a page you control and change that page instead.'),
        ('PNG or SVG?', 'PNG for screens and social posts; SVG for print, because it stays sharp at any size.'),
        ('How do I make a Wi-Fi QR code?', 'Choose Wi-Fi, type the network name and password, pick the security type and download.'),
        ('Is my Wi-Fi password sent anywhere?', 'No. The code is made in your browser.'),
        ('Can I add a logo in the middle?', 'Not yet. If you add one yourself, choose error correction H and keep the logo under a fifth of the width.'),
    ],
    'related': ['whatsapp-link-generator', 'utm-link-builder', 'url-encoder-decoder', 'favicon-generator'],
}
