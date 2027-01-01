from content._art import tile, icon_svg, step_table, step_text


def panel(t):
    return '''
        <div class="t3-calc t3-legacy" id="ssc-app" data-api="https://asraful-lab.vercel.app/api/shopify-speed">
          <form class="ssc-form" id="ssc-form" novalidate>
            <label class="t3-opt" for="ssc-url">Your Shopify store address</label>
            <div class="t3-row" style="margin-top:6px"><input type="url" class="t3-input" id="ssc-url" name="store" placeholder="yourstore.com" autocomplete="url" inputmode="url" spellcheck="false" required style="flex:1;min-width:200px"><button type="submit" class="t3-btn t3-btn--accent" id="ssc-go"><span>Check my store</span></button></div>
            <p class="t3-hint">Your home page and one product page are checked. Nothing in your store is changed.</p>
          </form>
          <div id="ssc-out" aria-live="polite"></div>
        </div>'''


TOOL = {
    'slug': 'shopify-speed-checker',
    'name': 'Shopify Speed Checker',
    'title': 'Free Shopify Speed Checker | Find Slow Apps and Script Tags',
    'desc': 'See which apps slow your Shopify store, which still use script tags that stop working on March 1, 2027, whether your hero image loads first, and which tracking codes sit in your theme. Free, no sign-up, with a fix for each problem.',
    'eyebrow': 'E-commerce · Shopify · Speed',
    'h1': ('SHOPIFY', 'SPEED'),
    'lead': 'Type your store address. The checker reads your home page and one product page and lists what slows them down. The 3D gauge shows how many apps and outside services load, green, amber or red.',
    'badges': ['Script tag deadline', 'Names every app', 'A fix for each problem'],
    'hero_icon': '<span class="t3-conv"><b>store</b><i>→</i><b class="is-on">apps</b></span>',
    'glow': 'rgba(149, 191, 71, .26)',
    'og': '/assets/images/tools/shopify-speed-checker-og.jpg',
    'stage_label': 'A dashboard gauge showing how many apps and outside services your store loads, with green, amber and red zones and the number of script tags on its readout.',
    'icon': icon_svg('<path d="M3.3 16a9 9 0 1 1 17.4 0"/><path d="m12 14 4.5-4.5"/><circle cx="12" cy="14" r="1.6"/><path d="M8 20h8"/>'),
    'card': 'See which apps slow your store, which still use script tags before March 1, 2027, and whether your hero image loads first.',
    'tag': 'E-commerce',
    'category': 'BusinessApplication',
    'panel': panel,
    'legacy_js': ['/assets/js/tools/shopify-speed.js?v=20270101a'],
    'private': 'Only your store address is sent, to read the public home page and one product page. Nothing in your store is changed.',
    'steps': [
        (step_text(['yourstore.com']), 'Type your store address.'),
        (step_table([('Apps', '14'), ('Script tags', '2')]), 'See the apps, script tags and slow spots.'),
        (step_text(['Fix 3 → speed guide']), 'Follow the fix for each problem.'),
    ],
    'uses': [
        ('“Will my pop-up stop working in March?”', tile('Mar 1', '2027', '#ff4f7b'), 'Script tags', 'Shopify stops running script tags on storefronts on March 1, 2027. The checker names each app that still uses one, so you know whom to ask.'),
        ('“The store feels slow on phones.”', tile('14', 'apps', '#ffb01f', '#1a1c24'), 'Too many apps', 'Each review widget, chat and upsell app adds code. The list shows them all, so you can remove the ones you no longer use.'),
        ('“Is the banner slowing the page?”', tile('LCP', 'hero', '#3ddc97', '#1a1c24'), 'Hero image', 'The biggest image at the top should load first, not lazily. The checker looks at it on the home page and the main product photo.'),
    ],
    'table': {
        'title': 'What the checker looks at',
        'cols': ['Check', 'Why it matters'],
        'rows': [
            ('Script tags', 'Stop working on March 1, 2027; old apps load through them'),
            ('Apps and outside services', 'Every widget adds code shoppers download'),
            ('Hero image and main product photo', 'Lazy-loading them delays the biggest part of the page'),
            ('Tracking codes in the theme', 'Better in Shopify’s Customer events, where they cannot block the page'),
            ('Render-blocking scripts, jQuery, fonts', 'Hold up the first paint on slow phones'),
            ('Image sizes and very large HTML', 'Big downloads on mobile data'),
        ],
        'note': 'The checker reads the HTML your store sends. For real load times, also run PageSpeed Insights (mobile) and look at the Web performance report in Shopify.',
    },
    'example': {
        'title': 'A fashion store',
        'paras': [
            'The check found 14 apps and services, 2 of them loading through script tags (a pop-up and an old review widget), and a lazy-loaded hero banner.',
            'Moving the two apps to app embeds, removing 3 unused apps and loading the hero first are the fixes, each linked to my speed guide.',
        ],
        'math': '<p><span>Apps and services</span><b>14 · amber</b></p><p><span>Script tags</span><b>2 · fix before March 1</b></p>',
    },
    'mistakes': [
        ('Uninstalling without cleaning up', 'Some apps leave code in the theme after you remove them. Check theme.liquid and app blocks.'),
        ('Judging by one PageSpeed run', 'Scores move between runs. Look at the real-shopper numbers and the Web performance report.'),
        ('Adding speed apps', 'Apps that promise speed add their own code. Remove weight instead.'),
    ],
    'faq': [
        ('Is the Shopify speed checker free?', 'Yes. It is free, with no sign-up, and you can check as many stores as you like, a few a minute.'),
        ('Does it change anything in my store?', 'No. It reads your store’s public home page and one product page, like a shopper’s browser. It never logs in.'),
        ('How is this different from PageSpeed Insights?', 'PageSpeed measures how fast a page loads. This checker explains the Shopify-specific reasons: which apps load, which use script tags, whether the hero waits its turn.'),
        ('What happens to script tags on March 1, 2027?', 'Shopify stops adding script tags to storefronts. Any feature still loading through one stops working unless the app has moved to an app embed.'),
        ('Why does it say my store isn’t a Shopify theme?', 'Some stores use a custom front end (Hydrogen, Next.js). The theme checks do not apply, so the checker says so.'),
        ('Can I share a result?', 'Yes. Add ?store=yourstore.com to this page’s address and the check runs when the link opens.'),
    ],
    'related': ['shopify-csv-checker', 'image-compressor', 'profit-margin-calculator', 'website-cost-calculator'],
}
