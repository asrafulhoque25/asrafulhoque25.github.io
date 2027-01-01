from content._art import tile, icon_svg, step_table, step_text
from content._dev import area, link_btn


def panel(t):
    pre = ''.join(f'<button type="button" data-preset="{k}" aria-pressed="{"true" if k == "general" else "false"}">{n}</button>' for k, n in [('general', 'Any site'), ('wordpress', 'WordPress'), ('store', 'Online store'), ('staging', 'Staging (block all)')])
    return f'''
        <div class="t3-calc" data-rb>
          <div class="t3-seg t3-seg--wrap" role="group" aria-label="Start from">{pre}</div>
          <div class="t3-two t3-rb-paths">
            <label class="t3-opt">Block these paths (one per line)<textarea class="t3-area t3-code" data-dis rows="4" placeholder="/private/&#10;/cart"></textarea></label>
            <label class="t3-opt">Allow inside a blocked folder<textarea class="t3-area t3-code" data-allow rows="4" placeholder="/wp-admin/admin-ajax.php"></textarea></label>
          </div>
          <div class="t3-two">
            <label class="t3-opt">Sitemap address<input class="t3-input" data-sitemap value="https://example.com/sitemap.xml" spellcheck="false"></label>
            <label class="t3-opt">Crawl delay (seconds, optional)<input type="number" class="t3-input" data-delay min="0" max="60" value="0"></label>
          </div>
          <p class="t3-sub">Block AI crawlers <button type="button" class="t3-link" data-allai>Tick all</button></p>
          <div class="t3-aigrid" data-ai></div>
          <ul class="t3-notes" data-notes></ul>
          {area('rb-out', 'robots.txt', '', 10, link_btn('data-copy', 'Copy') + ' · ' + link_btn('data-save', 'Download'), code=True, readonly=True).replace('<textarea id="rb-out"', '<textarea id="rb-out" data-out')}
        </div>'''


TOOL = {
    'slug': 'robots-txt-generator',
    'name': 'Robots.txt Generator',
    'title': 'Free Robots.txt Generator | Block AI Crawlers, Add Sitemap',
    'desc': 'Make a robots.txt file for WordPress, an online store or any site: block folders, allow exceptions, block AI crawlers like GPTBot and ClaudeBot, add a crawl delay and your sitemap, with warnings for rules that would hide your site.',
    'eyebrow': 'SEO · Crawling · No sign-up',
    'h1': ('ROBOTS', '.TXT'),
    'lead': 'Start from a preset, add the folders to keep out of search and tick the AI crawlers to block. The 3D sheet shows every rule: green lets crawlers in, red keeps them out.',
    'badges': ['WordPress and store presets', 'Block AI crawlers', 'Safety warnings'],
    'hero_icon': '<span class="t3-conv"><b>/*</b><i>→</i><b class="is-on">robots</b></span>',
    'glow': 'rgba(61, 220, 151, .24)',
    'stage_label': 'Your robots.txt rules as strips on a sheet: user-agent lines as headings, Allow and Sitemap in green, Disallow in red.',
    'icon': icon_svg('<rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 7V3M9 12h.01M15 12h.01M9 16h6"/>'),
    'card': 'Make a robots.txt file, block AI crawlers and add your sitemap.',
    'tag': 'SEO',
    'panel': panel,
    'steps': [
        (step_text(['Preset: WordPress']), 'Pick a preset.'),
        (step_table([('Block', '/wp-admin/'), ('AI bots', 'GPTBot, CCBot')]), 'Add paths and AI crawlers to block.'),
        (step_text(['robots.txt ↓']), 'Download it and put it at your domain root.'),
    ],
    'uses': [
        ('“Keep the cart and checkout out of Google.”', tile('/cart', 'blocked', '#ff4f7b'), 'Online stores', 'Cart, checkout, account and sorted-search pages waste crawl time and never rank. Block them.'),
        ('“I don’t want AI trained on my articles.”', tile('GPTBot', 'blocked', '#2f5bff'), 'Blogs and publishers', 'Tick the training crawlers. Google-Extended blocks Gemini training without touching Google Search.'),
        ('“The test site showed up in Google.”', tile('Disallow', '/ (all)', '#ffb01f', '#1a1c24'), 'Staging sites', 'Use the staging preset on the test copy only, and add a password too; robots.txt is a request, not a lock.'),
    ],
    'table': {
        'title': 'robots.txt rules',
        'cols': ['Line', 'What it does'],
        'rows': [
            ('User-agent: *', 'The rules below apply to every crawler'),
            ('Disallow: /cart', 'Do not crawl addresses starting with /cart'),
            ('Allow: /wp-admin/admin-ajax.php', 'Exception inside a blocked folder'),
            ('Disallow: /*?*sort_by*', 'Block any address containing sort_by (* matches anything)'),
            ('Disallow:', 'Empty: nothing is blocked'),
            ('Sitemap: https://…/sitemap.xml', 'Where your sitemap lives'),
        ],
        'note': 'robots.txt stops crawling, not indexing. To keep a page out of Google completely, let it be crawled and add a noindex tag.',
    },
    'example': {
        'title': 'A WordPress site',
        'paras': [
            'The WordPress preset blocks /wp-admin/ and search results, but allows admin-ajax.php, which themes and plugins need for the front end.',
            'Add the sitemap address (Yoast and Rank Math use /sitemap_index.xml) and upload the file to the domain root.',
        ],
        'math': '<p><span>Disallow</span><b>/wp-admin/</b></p><p><span>Allow</span><b>/wp-admin/admin-ajax.php</b></p>',
    },
    'mistakes': [
        ('Disallow: / on the live site', 'It hides the whole site from search. It happens when a staging file is copied to the live server.'),
        ('Blocking CSS and JS', 'Google needs them to see your page. Keep /assets/, /wp-content/ and theme files open.'),
        ('Using robots.txt to hide secrets', 'Anyone can read robots.txt, so listing a private folder points people to it. Protect it with a password.'),
    ],
    'faq': [
        ('Where do I put robots.txt?', 'At the root of your domain, so it opens at https://yourdomain.com/robots.txt.'),
        ('Does Shopify let me edit robots.txt?', 'Yes, through a robots.txt.liquid template in the theme. Shopify’s default already blocks cart and checkout.'),
        ('Will blocking AI bots hurt my Google ranking?', 'No. Google-Extended and GPTBot are separate from Googlebot, which ranks your pages.'),
        ('Do all bots obey robots.txt?', 'Well-known crawlers do. Bad bots ignore it, so use a firewall for those.'),
        ('How do I test my robots.txt?', 'In Google Search Console, use Settings → robots.txt to see the file Google fetched and any errors.'),
        ('Is anything uploaded?', 'No. The file is made in your browser.'),
    ],
    'related': ['meta-tag-preview', 'schema-markup-generator', 'utm-link-builder', 'url-encoder-decoder'],
}
