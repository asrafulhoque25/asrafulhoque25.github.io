import pathlib
from content._art import tile, icon_svg, step_table, step_text

GROUPS = (pathlib.Path(__file__).parent / '_cost_groups.html').read_text()


def panel(t):
    plats = [('shopify', 'Shopify store'), ('wordpress', 'WordPress site'), ('webflow', 'Webflow site'), ('aifix', 'Fix an AI-built site'), ('custom', 'Custom web app')]
    seg = ''.join(f'<button type="button" data-plat="{k}" aria-pressed="{"true" if k == "shopify" else "false"}">{n}</button>' for k, n in plats)
    return f'''
        <div class="t3-calc" data-cost-root>
          <p class="t3-sub" style="margin-top:0">1. What do you need?</p>
          <div class="t3-seg t3-seg--wrap" role="group" aria-label="Type of project">{seg}</div>
          <div class="t3-seg" role="group" aria-label="New or redesign" data-cost="shopify wordpress webflow"><button type="button" data-job="new" aria-pressed="true">New build</button><button type="button" data-job="redesign" aria-pressed="false">Redesign my current site</button></div>
          <label class="t3-opt" data-cost="shopify wordpress webflow aifix" style="margin-top:16px"><span data-size-label>How many products?</span><span class="t3-range"><input type="range" data-size min="1" max="80" value="20"><output data-size-out></output></span></label>
          <ul class="t3-tiers" data-tiers data-cost="shopify wordpress webflow aifix"></ul>
          {GROUPS}
          <div class="t3-stats t3-stats--4 t3-coststats">
            <div class="t3-stat t3-stat--wide"><b data-r="pkg"></b><span>Best fit</span></div>
            <div class="t3-stat"><b data-r="price"></b><span>Price</span></div>
            <div class="t3-stat"><b data-r="days"></b><span>Delivery</span></div>
            <div class="t3-stat"><b data-r="revs"></b><span>Revisions</span></div>
          </div>
          <div class="t3-verdict" data-msg aria-live="polite"></div>
          <p class="t3-sub">What you get</p>
          <ul class="t3-notes" data-incl></ul>
          <div data-why-wrap><p class="t3-sub">Why this package</p><ul class="t3-notes" data-why></ul></div>
          <div class="t3-row"><a class="t3-btn t3-btn--accent" href="https://cal.com/asrafulhoque/intro" data-cal-open aria-haspopup="dialog">Book a free 30-min call</a><a class="t3-btn t3-btn--ghost" data-fiverr href="https://www.fiverr.com/asrafulpro" target="_blank" rel="noopener">See it on Fiverr</a><button type="button" class="t3-link" data-copy>Copy estimate</button></div>
          <p class="t3-hint">Prices are my current packages (December 2026). I confirm the final price after I see your project. Domain, hosting, your Shopify or Webflow plan and paid themes or apps are paid to those companies.</p>
        </div>'''


TOOL = {
    'slug': 'website-cost-calculator',
    'name': 'Website Cost Calculator',
    'title': 'Website Cost Calculator | Shopify, WordPress & Webflow Prices',
    'desc': 'Pick Shopify, WordPress or Webflow, your number of products or pages and the features you need, and see the price, delivery time and what is included. Real packages from a working developer, not a guess.',
    'eyebrow': 'Business · Pricing · No sign-up',
    'h1': ('WEBSITE', 'COST'),
    'lead': 'Choose the kind of site, how big it is and what it should do. The split-flap board flips to the package, price and delivery time; the prices are my real packages, so this is the number you would actually pay me.',
    'badges': ['Real prices', 'Shopify, WordPress, Webflow', 'Copy the estimate'],
    'hero_icon': '<span class="t3-conv"><b>site</b><i>→</i><b class="is-on">$</b></span>',
    'glow': 'rgba(61, 220, 151, .24)',
    'stage_label': 'A split-flap board showing the package that fits, its price, delivery time and revisions.',
    'icon': icon_svg('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8Z"/><path d="M9.5 8.5h3.2a1.4 1.4 0 0 1 0 2.8h-1.4a1.4 1.4 0 0 0 0 2.8h3.2M11 7v1.5M11 14.1v1.4"/>'),
    'card': 'Pick Shopify, WordPress or Webflow, your pages or products and features, and see the price and delivery time.',
    'tag': 'Business',
    'category': 'BusinessApplication',
    'panel': panel,
    'steps': [
        (step_text(['Shopify · WordPress · Webflow']), 'Pick the kind of site.'),
        (step_table([('Products', '20'), ('Features', 'Trust, speed')]), 'Set the size and features.'),
        (step_table([('Business Store', '$160'), ('Delivery', '7 days')]), 'See the package, then book a call.'),
    ],
    'uses': [
        ('“How much for a Shopify store with 30 products?”', tile('$160', '7 days', '#3ddc97', '#1a1c24'), 'New stores', 'Set 30 products and tick what you need; the board shows the package and what it includes.'),
        ('“Our WordPress site looks old.”', tile('Redesign', 'same price', '#2f5bff'), 'Redesigns', 'Redesigns use the same packages, and I keep your content and SEO in place.'),
        ('“I built it with AI and it’s broken.”', tile('Fix', 'AI site', '#ffb01f', '#1a1c24'), 'AI-built sites', 'Count the problems and tick login, payments or going live; Fix and Launch covers most.'),
    ],
    'table': {
        'title': 'My packages at a glance',
        'cols': ['Project', 'Smallest', 'Middle', 'Largest'],
        'rows': [
            ('Shopify store', '$80 · 10 products', '$160 · 30 products', '$280 · 50 products'),
            ('WordPress site', '$80 · 3 pages', '$150 · 6 pages', '$260 · 10 pages or shop'),
            ('Webflow site', '$80 · 1 page', '$150 · business site', '$220 · with CMS'),
            ('Fix an AI-built site', '$80 · 5 fixes', '$140 · fix and launch', '$250 · production ready'),
            ('Custom web app', 'by scope', '—', '—'),
        ],
        'note': 'Running costs are separate: domain (about $10–15 a year), hosting, and your Shopify or Webflow plan.',
    },
    'example': {
        'title': 'A Shopify store with 20 products',
        'paras': [
            '20 products is more than the Starter Store’s 10, so the Business Store ($160, up to 30 products) fits.',
            'Ticking an email signup popup moves it to the Brand Store ($280), which includes the popup plus SEO and speed setup.',
        ],
        'math': '<p><span>20 products</span><b>Business Store · $160</b></p><p><span>+ signup popup</span><b>Brand Store · $280</b></p>',
    },
    'mistakes': [
        ('Comparing only the build price', 'A cheap site that is slow or hard to edit costs more later. Ask what is included: speed, SEO, phone layout.'),
        ('Forgetting running costs', 'Your Shopify or Webflow plan, paid themes and apps are monthly or yearly costs on top of the build.'),
        ('No content ready', 'Projects move faster when your text and photos are ready. Tick “text written” if you need help.'),
    ],
    'faq': [
        ('How much does a website cost?', 'With me, from $80 for a starter Shopify store or a 3-page WordPress site. Prices elsewhere vary a lot, so compare what is included.'),
        ('Are these real prices?', 'Yes. They are my current packages (December 2026). I confirm the final price after I see your project.'),
        ('How long does it take?', 'From 2 days for a landing page to about 10 days for the largest packages.'),
        ('What is not included?', 'Domain, hosting, your Shopify or Webflow plan, paid themes and paid apps, which are paid to those companies.'),
        ('Does a redesign cost the same as a new site?', 'Yes. Redesigns use the same packages, and I keep your content and SEO in place.'),
        ('Is my estimate sent anywhere?', 'No. It is worked out in your browser. Copy it and send it when you book.'),
    ],
    'related': ['profit-margin-calculator', 'shopify-speed-checker', 'shopify-csv-checker', 'meta-tag-preview'],
}
