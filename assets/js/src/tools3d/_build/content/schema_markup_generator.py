from content._art import tile, icon_svg, step_table, step_text
from content._dev import link_btn


def i(k, label, v='', ph=''):
    return f'<label class="t3-opt">{label}<input class="t3-input" data-f="{k}" value="{v}" placeholder="{ph}" spellcheck="false" autocomplete="off"></label>'


def a(k, label, v='', rows=3, ph=''):
    return f'<label class="t3-opt t3-opt--wide">{label}<textarea class="t3-area" data-f="{k}" rows="{rows}" placeholder="{ph}">{v}</textarea></label>'


def panel(t):
    types = [('local', 'Local business'), ('product', 'Product'), ('article', 'Article'), ('person', 'Person'), ('org', 'Organization'), ('website', 'Site name'), ('crumbs', 'Breadcrumb'), ('faq', 'FAQ')]
    seg = ''.join(f'<button type="button" data-type="{k}" aria-pressed="{"true" if k == "local" else "false"}">{n}</button>' for k, n in types)
    lbtypes = ''.join(f'<option>{x}</option>' for x in ['LocalBusiness', 'Store', 'Restaurant', 'CafeOrCoffeeShop', 'BeautySalon', 'Dentist', 'MedicalClinic', 'AutoRepair', 'RealEstateAgent', 'LegalService', 'ProfessionalService'])
    return f'''
        <div class="t3-calc" data-sc>
          <div class="t3-seg t3-seg--wrap" role="group" aria-label="Schema type">{seg}</div>
          <div class="t3-opts" data-for="local"><label class="t3-opt">Type<select class="t3-input" data-f="lb-type">{lbtypes}</select></label>{i('lb-name', 'Business name', 'Maison Atelier')}{i('lb-url', 'Website', 'https://maisonatelier.com')}{i('lb-phone', 'Phone', '+8801712345678')}{i('lb-street', 'Street address', 'House 12, Road 7, Dhanmondi')}{i('lb-city', 'City', 'Dhaka')}{i('lb-zip', 'Postcode', '1209')}{i('lb-country', 'Country code', 'BD')}{i('lb-image', 'Photo address', '')}{i('lb-price', 'Price range', '৳৳')}{i('lb-lat', 'Latitude', '23.7465')}{i('lb-lng', 'Longitude', '90.3760')}{a('lb-hours', 'Opening hours (one per line)', 'Sa-Th 10:00-21:00', 2)}{a('lb-same', 'Profiles (Facebook, Instagram, Google Maps…)', 'https://www.facebook.com/maisonatelier', 2)}</div>
          <div class="t3-opts" data-for="product" hidden>{i('pr-name', 'Product name', 'Linen Shirt – Sand')}{i('pr-brand', 'Brand', 'Maison Atelier')}{i('pr-price', 'Price (number only)', '2450')}{i('pr-cur', 'Currency', 'BDT')}<label class="t3-opt">Stock<select class="t3-input" data-f="pr-avail"><option>InStock</option><option>OutOfStock</option><option>PreOrder</option><option>BackOrder</option></select></label>{i('pr-sku', 'SKU', 'LS-SAND-M')}{i('pr-url', 'Product page', 'https://maisonatelier.com/products/linen-shirt')}{i('pr-rating', 'Average rating (real reviews)', '')}{i('pr-count', 'Number of reviews', '')}{a('pr-image', 'Image addresses (one per line)', 'https://maisonatelier.com/images/linen-shirt.jpg', 2)}{a('pr-desc', 'Description', 'Breathable linen shirt, cut for Dhaka summers.', 2)}</div>
          <div class="t3-opts" data-for="article" hidden><label class="t3-opt">Type<select class="t3-input" data-f="ar-type"><option>BlogPosting</option><option>Article</option><option>NewsArticle</option></select></label>{i('ar-head', 'Headline', 'How to Speed Up a Slow Shopify Store')}{i('ar-pub', 'Published (YYYY-MM-DD)', '2027-01-01')}{i('ar-mod', 'Updated (YYYY-MM-DD)', '')}{i('ar-author', 'Author', 'Md Asraful Hoque')}{i('ar-aurl', 'Author profile', 'https://asrafulhoque25.github.io/about/')}{i('ar-url', 'Article address', 'https://www.example.com/blog/speed-up-shopify/')}{i('ar-publisher', 'Publisher', '')}{i('ar-logo', 'Publisher logo', '')}{a('ar-image', 'Image addresses (one per line)', 'https://www.example.com/images/shopify-speed.jpg', 2)}</div>
          <div class="t3-opts" data-for="person" hidden>{i('pe-name', 'Full name', 'Md Asraful Hoque')}{i('pe-job', 'Job title', 'Full-stack web developer')}{i('pe-url', 'Website', 'https://asrafulhoque25.github.io/')}{i('pe-image', 'Photo address', '')}{i('pe-work', 'Works for', '')}{i('pe-city', 'City', 'Dhaka')}{i('pe-country', 'Country', 'Bangladesh')}{i('pe-skills', 'Skills (comma separated)', 'Shopify, WordPress, Next.js')}{a('pe-desc', 'Short bio', '', 2)}{a('pe-same', 'Profiles (one per line)', 'https://github.com/asrafulhoque25', 2)}<label class="t3-check"><input type="checkbox" data-f="pe-profile"> Wrap in ProfilePage (for an About page)</label></div>
          <div class="t3-opts" data-for="org" hidden>{i('or-name', 'Organisation', 'Maison Atelier')}{i('or-url', 'Website', 'https://maisonatelier.com')}{i('or-logo', 'Logo address', '')}{i('or-email', 'Email', '')}{i('or-phone', 'Phone', '')}{a('or-same', 'Profiles (one per line)', '', 2)}</div>
          <div class="t3-opts" data-for="website" hidden>{i('ws-name', 'Site name', 'Maison Atelier')}{i('ws-url', 'Home page', 'https://maisonatelier.com/')}{a('ws-alt', 'Other names (one per line)', 'Maison Atelier BD', 2)}</div>
          <div data-for="crumbs" hidden><div data-rows="crumbs" class="t3-rows"></div><button type="button" class="t3-link" data-add="crumbs">+ Add a level</button></div>
          <div data-for="faq" hidden><div data-rows="faq" class="t3-rows"></div><button type="button" class="t3-link" data-add="faq">+ Add a question</button></div>
          <p class="t3-hint" data-prog></p>
          <ul class="t3-notes" data-notes></ul>
          <div class="t3-out"><label>JSON-LD <span>{link_btn('data-copy', 'Copy')} · {link_btn('data-save', 'Download')}</span></label><textarea class="t3-area t3-code" rows="12" data-out readonly></textarea></div>
          <p class="t3-hint">Test it in <a class="t3-link" href="https://search.google.com/test/rich-results" target="_blank" rel="noopener">Google’s Rich Results Test ↗</a> or the <a class="t3-link" href="https://validator.schema.org/" target="_blank" rel="noopener">Schema.org validator ↗</a>.</p>
        </div>'''


TOOL = {
    'slug': 'schema-markup-generator',
    'name': 'Schema Markup Generator',
    'title': 'Schema Markup Generator (JSON-LD): Business, Article, Person',
    'desc': 'Make JSON-LD schema markup for a local business, product, article, person, organisation, site name, breadcrumb or FAQ, with checks for missing properties and wrong formats. Copy it into your page and test it.',
    'eyebrow': 'SEO · Structured data · No sign-up',
    'h1': ('SCHEMA', 'GENERATOR'),
    'lead': 'Pick a type and fill in the fields; the JSON-LD is written as you type. On the 3D sheet each property is a strip: required ones in green, anything missing in red, so you can see at a glance what is left.',
    'badges': ['8 schema types', 'Missing-field checks', 'Valid JSON-LD'],
    'hero_icon': '<span class="t3-conv"><b>{ }</b><i>→</i><b class="is-on">LD</b></span>',
    'glow': 'rgba(61, 220, 151, .24)',
    'stage_label': 'Your schema properties as strips on a sheet: the type on top, required properties in green, missing ones in red.',
    'icon': icon_svg('<path d="m8 6-6 6 6 6"/><path d="m16 6 6 6-6 6"/><path d="M14 4 10 20"/>'),
    'card': 'Make JSON-LD schema for a business, product, article, person, breadcrumb or FAQ.',
    'tag': 'SEO',
    'panel': panel,
    'steps': [
        (step_text(['Local business · Product · Article…']), 'Pick a schema type.'),
        (step_table([('Name', 'Maison Atelier'), ('City', 'Dhaka')]), 'Fill in the fields.'),
        (step_text(['<script type="application/ld+json">']), 'Copy it into your page and test it.'),
    ],
    'uses': [
        ('“Show our address and hours in Google.”', tile('📍', 'local', '#3ddc97', '#1a1c24'), 'Shops and clinics', 'LocalBusiness schema with the same name, address and phone as your Google Business Profile helps Google match them.'),
        ('“Price and stock under my products.”', tile('৳', 'product', '#2f5bff'), 'Online stores', 'Product schema with an Offer can show price and availability in results. Shopify themes often add it; check before adding twice.'),
        ('“Google should know who I am.”', tile('👤', 'person', '#ffb01f', '#1a1c24'), 'Personal brands', 'Person schema with sameAs links to your profiles helps Google connect them into one knowledge panel.'),
    ],
    'table': {
        'title': 'Which schema for which page',
        'cols': ['Page', 'Schema', 'Can show in Google'],
        'rows': [
            ('Home page of a shop or clinic', 'LocalBusiness (or Store, Dentist…)', 'Knowledge panel details'),
            ('Product page', 'Product + Offer', 'Price, stock, rating'),
            ('Blog post', 'BlogPosting', 'Date, author, image'),
            ('About page', 'ProfilePage + Person', 'Knowledge panel'),
            ('Home page', 'WebSite', 'Site name above results'),
            ('Any deep page', 'BreadcrumbList', 'Breadcrumb trail instead of the address'),
            ('FAQ section', 'FAQPage', 'No longer shown by Google (since May 2026), still read by AI tools'),
        ],
        'note': 'Schema describes what is already on the page. Google can ignore or penalise markup that claims things the page does not show.',
    },
    'example': {
        'title': 'A Dhanmondi shop',
        'paras': [
            'A shop adds LocalBusiness (type Store) with its name, street, Dhaka, postcode 1209, BD, phone and Saturday–Thursday hours.',
            'The checks pass when the name and full address are filled in, and the Rich Results Test then reads it as a local business.',
        ],
        'math': '<p><span>@type</span><b>Store</b></p><p><span>Key properties</span><b>2 of 2 filled</b></p>',
    },
    'mistakes': [
        ('Made-up reviews', 'Ratings must come from real reviews shown on the page. Fake ones can get a manual penalty.'),
        ('Prices with a symbol', '“৳2,450” is wrong; write price 2450 and currency BDT.'),
        ('Two copies of Product schema', 'Themes and SEO apps often add it already. Check the page source first.'),
    ],
    'faq': [
        ('What is schema markup?', 'Code in JSON-LD format that tells search engines what a page is about: a business, a product, a person, an article.'),
        ('Where do I put the JSON-LD?', 'Anywhere in the page HTML, usually in the head. In WordPress use a header-code plugin or your SEO plugin; in Shopify, theme.liquid or the product template.'),
        ('Does schema improve rankings?', 'Not directly. It helps Google understand the page and can add rich details that get more clicks.'),
        ('Why do FAQ rich results not show?', 'Google stopped showing FAQ rich results for all sites on 7 May 2026. The markup is still valid and read by other tools.'),
        ('How do I test it?', 'Paste the page address or code into Google’s Rich Results Test or the Schema.org validator.'),
        ('Is my data sent anywhere?', 'No. The code is written in your browser.'),
    ],
    'related': ['meta-tag-preview', 'robots-txt-generator', 'json-formatter', 'shopify-speed-checker'],
}
