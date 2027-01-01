from content._art import tile, icon_svg, step_table, step_text
from content._dev import link_btn


def panel(t):
    def inp(k, label, v, meter=''):
        return f'<label class="t3-opt">{label}<input class="t3-input" data-f="{k}" value="{v}" spellcheck="false" autocomplete="off">{meter}</label>'
    m = lambda k: f'<span class="t3-meter t3-meter--sm" data-c="{k}"><i></i><span></span></span>'
    return f'''
        <div class="t3-calc" data-meta>
          {inp('title', 'Page title', 'Free Shopify Speed Checker | Find Slow Apps and Script Tags', m('title'))}
          <label class="t3-opt" style="margin-top:12px">Meta description<textarea class="t3-area" data-f="desc" rows="3">See which apps slow your Shopify store, which still use script tags before March 1, 2027, and whether your hero image loads first. Free, no sign-up.</textarea>{m('desc')}</label>
          <div class="t3-opts">{inp('url', 'Page address', 'https://asrafulhoque25.github.io/tools/shopify-speed-checker/')}{inp('site', 'Site name', 'Md Asraful Hoque')}</div>
          <div style="margin-top:12px">{inp('img', 'Share image address (og:image, 1200 × 630)', 'https://asrafulhoque25.github.io/assets/images/tools/shopify-speed-checker-og.jpg')}</div>
          <p class="t3-sub">Google on a computer</p><div data-pv="desktop"></div>
          <p class="t3-sub">Google on a phone</p><div data-pv="mobile"></div>
          <p class="t3-sub">Shared on Facebook, LinkedIn or WhatsApp</p><div data-pv="social"></div>
          <p class="t3-sub">Checks <b data-score class="t3-score"></b></p>
          <ul class="t3-notes" data-checks></ul>
          <div class="t3-out"><label>Meta tags <span>{link_btn('data-copy', 'Copy')}</span></label><textarea class="t3-area t3-code" rows="10" data-code readonly></textarea></div>
        </div>'''


TOOL = {
    'slug': 'meta-tag-preview',
    'name': 'Meta Tag & Google Preview Tool',
    'title': 'Free Meta Tag Generator & Google SERP Preview Tool',
    'desc': 'See how your page title and meta description look in Google on a computer and a phone, and how the link looks when shared. Title width in pixels, description length, share-image checks and ready-made meta, Open Graph and X tags.',
    'eyebrow': 'SEO · Meta tags · No sign-up',
    'h1': ('META TAG', 'PREVIEW'),
    'lead': 'Type your title and description and see them as Google shows them, cut where Google cuts. The 3D card holds your result on a Google page with a score, and the tags are ready to copy.',
    'badges': ['Title width in pixels', 'Google + social previews', 'Open Graph tags'],
    'hero_icon': '<span class="t3-conv"><b>&lt;title&gt;</b><i>→</i><b class="is-on">G</b></span>',
    'glow': 'rgba(66, 133, 244, .28)',
    'stage_label': 'A card showing your page as a Google search result, with the title in blue, the description and a score out of 100.',
    'icon': icon_svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M8 11h6M11 8v6"/>'),
    'card': 'See how your title and description look in Google and on social media, and copy the tags.',
    'tag': 'SEO',
    'panel': panel,
    'steps': [
        (step_text(['Free Shopify Speed Checker |…']), 'Type the title and description.'),
        (step_table([('Title', '561 / 600 px'), ('Description', '152 / 160')]), 'Check the Google and social previews.'),
        (step_text(['<meta property="og:…">']), 'Copy the finished tags.'),
    ],
    'uses': [
        ('“Google cuts my title off.”', tile('600', 'px', '#4285f4'), 'Titles', 'Google cuts by width, not letters. Wide letters like W and M use more room, so the meter counts pixels.'),
        ('“The link shows no picture on Facebook.”', tile('og', 'image', '#1877f2'), 'Sharing', 'Add a 1200 × 630 share image. The check loads it and tells you if it is too small.'),
        ('“Write meta for 20 product pages.”', tile('20', 'pages', '#3ddc97', '#1a1c24'), 'Stores and blogs', 'Write each one here, watch the cut, and paste the description into Shopify’s or WordPress’s SEO box.'),
    ],
    'table': {
        'title': 'Meta tag lengths that work',
        'cols': ['Tag', 'Aim for', 'Notes'],
        'rows': [
            ('Title', '50–60 characters, under 600 px', 'Main keyword first, brand last'),
            ('Meta description', '120–158 characters', 'Google may rewrite it if it does not match the search'),
            ('og:image', '1200 × 630 px, under 5 MB', 'Same image works for Facebook, LinkedIn, WhatsApp, X'),
            ('og:title', 'can be longer than the title', 'Written for people scrolling, not search'),
            ('Canonical', 'the page’s own clean address', 'Stops duplicate pages competing'),
        ],
        'note': 'Google rewrites many descriptions to match the search. A clear, specific description is still the one it uses most.',
    },
    'example': {
        'title': 'Fixing a title that gets cut',
        'paras': [
            '“Buy Premium Handmade Leather Wallets and Bags Online in Dhaka With Free Delivery” is about 700 px, so Google cuts it after “Online in”.',
            '“Handmade Leather Wallets & Bags | Free Delivery in Dhaka” is about 480 px and keeps the words that matter.',
        ],
        'math': '<p><span>Before</span><b>~700 px · cut</b></p><p><span>After</span><b>~480 px · fits</b></p>',
    },
    'mistakes': [
        ('The same title on every page', 'Each page needs its own title. Duplicates compete and confuse Google.'),
        ('Keyword stuffing', '“Shoes, cheap shoes, shoes Dhaka” looks spammy and gets fewer clicks.'),
        ('A share image behind a login', 'Facebook and WhatsApp cannot fetch private images. Use a public address.'),
    ],
    'faq': [
        ('How long should a meta title be?', 'About 50–60 characters, or under 600 pixels wide. The meter shows the pixel width.'),
        ('How long should a meta description be?', 'About 120–158 characters. Longer ones are cut in Google results.'),
        ('Why does Google show a different description?', 'Google rewrites descriptions when another part of the page better matches the search.'),
        ('What is og:image?', 'The picture shown when your link is shared on Facebook, LinkedIn, WhatsApp and many other apps.'),
        ('Where do I put these tags?', 'Inside the head of the page. In WordPress, use Yoast or Rank Math; in Shopify, the Search engine listing box on each page.'),
        ('Is anything sent anywhere?', 'Only the share image is loaded from its address to check its size. Nothing you type is sent.'),
    ],
    'related': ['schema-markup-generator', 'robots-txt-generator', 'word-counter', 'shopify-speed-checker'],
}
