from content._art import tile, icon_svg, step_table, step_text


def panel(t):
    msgs = [('Order', 'Hi! I want to order from your shop.'), ('Price', 'Hi, what is the price and delivery charge?'), ('Booking', 'Hello, I would like to book an appointment.'), ('Bangla', 'আসসালামু আলাইকুম, আমি অর্ডার করতে চাই।')]
    chips = ''.join(f'<button type="button" data-m="{m}">{n}</button>' for n, m in msgs)
    return f'''
        <div class="t3-calc" data-wa>
          <div class="t3-two">
            <label class="t3-opt">WhatsApp number (with country code)<input class="t3-input" data-num inputmode="tel" value="8801712345678" autocomplete="off"></label>
            <label class="t3-opt">Business name (for the preview)<input class="t3-input" data-name value="Maison Atelier"></label>
          </div>
          <label class="t3-opt" style="margin-top:12px">Message that opens ready to send<textarea class="t3-area" data-msg rows="3">Hi! I want to order from your shop.</textarea></label>
          <div class="t3-chips t3-chips--auto">{chips}</div>
          <div class="t3-answer"><p class="t3-linkout" data-link aria-live="polite"></p><button type="button" class="t3-btn" data-copy>Copy link</button></div>
          <div class="t3-row" style="margin-top:8px"><a class="t3-link" data-test target="_blank" rel="noopener">Test it in WhatsApp ↗</a><span class="t3-hint" data-len style="margin:0"></span><span class="t3-hint" style="margin:0">QR code:</span><button type="button" class="t3-link" data-qr-png>PNG</button><button type="button" class="t3-link" data-qr-svg>SVG</button></div>
          <ul class="t3-notes" data-notes></ul>
          <p class="t3-sub">Button for your website</p>
          <div class="t3-row" style="margin-top:0"><label class="t3-opt" style="flex:1">Button text<input class="t3-input" data-label value="Chat on WhatsApp"></label><div data-btn class="t3-wabtn"></div></div>
          <div class="t3-out"><label>HTML <button type="button" class="t3-link" data-copy-code>Copy</button></label><textarea class="t3-area t3-code" rows="4" data-code readonly></textarea></div>
        </div>'''


TOOL = {
    'slug': 'whatsapp-link-generator',
    'name': 'WhatsApp Link Generator',
    'title': 'WhatsApp Link Generator | Free wa.me Click-to-Chat Link & Button',
    'desc': 'Make a wa.me click-to-chat link with a ready message, a WhatsApp button for your website and a QR code (PNG or SVG). Bangladeshi 01… numbers get the country code added for you.',
    'eyebrow': 'Marketing · WhatsApp · No sign-up',
    'h1': ('WHATSAPP', 'LINK'),
    'lead': 'Type your number and the message customers should send. The 3D phone screen shows the chat they will see, with the QR code that opens it, and you get the link, a website button and the QR files.',
    'badges': ['wa.me link + QR', 'Website button', 'Fixes 01… numbers'],
    'hero_icon': '<span class="t3-conv"><b>01…</b><i>→</i><b class="is-on">wa.me</b></span>',
    'glow': 'rgba(37, 211, 102, .26)',
    'stage_label': 'A WhatsApp chat screen showing your business name, number and the message waiting to be sent, with a QR code that opens it.',
    'icon': icon_svg('<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9.5c.5 2.5 2.5 4.5 5 5l1.2-1.2 2 1-.6 1.7c-3.6.3-7.4-3.5-7.1-7.1l1.7-.6 1 2z"/>'),
    'card': 'Make a wa.me link, a WhatsApp button and a QR code with a ready message.',
    'tag': 'Marketing',
    'panel': panel,
    'steps': [
        (step_table([('Number', '8801712345678'), ('Message', 'Hi! I want to order')]), 'Type your number and message.'),
        (step_text(['wa.me/8801712345678?text=Hi%21…']), 'The link, button and QR are made.'),
        (step_text(['Copy · PNG · SVG']), 'Put them on your page, posts and packaging.'),
    ],
    'uses': [
        ('“Customers should message us from Facebook.”', tile('wa.me', 'in bio', '#25d366', '#0b141a'), 'Social media bios', 'Put the link in your Facebook, Instagram and TikTok bio so one tap opens a chat with the message typed.'),
        ('“Add a WhatsApp button to the shop.”', tile('</>', 'button', '#2f5bff'), 'Websites', 'Copy the HTML into your Shopify, WordPress or Webflow page. It needs no app or plugin.'),
        ('“Print it on the parcel.”', tile('QR', 'packaging', '#ffb01f', '#1a1c24'), 'Print and packaging', 'Download the QR as SVG for sharp printing on boxes, flyers and shop counters.'),
    ],
    'table': {
        'title': 'Writing the number',
        'cols': ['Country', 'Local', 'For wa.me'],
        'rows': [
            ('Bangladesh', '01712-345678', '8801712345678'),
            ('India', '098765 43210', '919876543210'),
            ('UAE', '050 123 4567', '971501234567'),
            ('UK', '07700 900123', '447700900123'),
            ('USA', '(555) 123-4567', '15551234567'),
        ],
        'note': 'Digits only: no +, spaces, dashes or the leading 0 of the local number.',
    },
    'example': {
        'title': 'Building the link',
        'paras': [
            'Number 01712-345678 in Bangladesh becomes 8801712345678. The message “Hi! I want to order” is encoded so it can sit in a link.',
            'The result is https://wa.me/8801712345678?text=Hi%21%20I%20want%20to%20order.',
        ],
        'math': '<p><span>01712-345678</span><b>8801712345678</b></p><p><span>Hi! I want…</span><b>Hi%21%20I%20want…</b></p>',
    },
    'mistakes': [
        ('Keeping the 0', '880 01712… does not work. Drop the local 0 after the country code; the tool does this for 880.'),
        ('Using a personal number for a shop', 'Use WhatsApp Business for a shop number: it adds a profile, catalogue and quick replies.'),
        ('A very long message', 'Keep it short. Customers can edit it before sending.'),
    ],
    'faq': [
        ('How do I make a WhatsApp link?', 'Type your number with the country code and an optional message, then copy the wa.me link.'),
        ('Does it work on a computer?', 'Yes. It opens WhatsApp Desktop or WhatsApp Web.'),
        ('Can the message be in Bangla?', 'Yes. Any language works; it is encoded in the link.'),
        ('Does the customer need to save my number?', 'No. The link opens a chat without saving the contact.'),
        ('Is it free?', 'Yes. wa.me links are a free WhatsApp feature, and this tool is free too.'),
        ('Is my number stored?', 'No. The link is made in your browser.'),
    ],
    'related': ['qr-code-generator', 'utm-link-builder', 'url-encoder-decoder', 'meta-tag-preview'],
}
