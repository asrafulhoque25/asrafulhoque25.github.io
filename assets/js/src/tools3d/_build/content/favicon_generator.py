from content._art import tile, icon_svg, step_table, step_text
from content._img import drop
from content._dev import link_btn


def panel(t):
    emo = ''.join(f'<button type="button" data-emoji="{e}">{e}</button>' for e in ['AH', 'M', '⚡', '🛍️', '☕', 'অ'])
    rng = lambda k, n, v, lo, hi: f'<label class="t3-opt">{n}<span class="t3-range"><input type="range" min="{lo}" max="{hi}" value="{v}" data-k="{k}"><output data-k-out="{k}">{v}%</output></span></label>'
    return f'''
        <div class="t3-calc t3-fav" data-fav>
          <div class="t3-seg" role="group" aria-label="Make it from"><button type="button" data-mode="text" aria-pressed="true">Letters or emoji</button><button type="button" data-mode="image" aria-pressed="false">My logo image</button></div>
          <div class="t3-fav-text">
            <div class="t3-opts"><label class="t3-opt">Letters or emoji (up to 3)<input class="t3-input" data-k="text" value="AH" maxlength="6"></label><label class="t3-opt">Weight<select class="t3-input" data-k="weight"><option value="600">Semibold</option><option value="800" selected>Bold</option><option value="900">Black</option></select></label></div>
            <div class="t3-chips t3-chips--auto">{emo}</div>
          </div>
          <div class="t3-fav-img">{drop('Drop your logo, or click to choose', 'Square PNG or SVG works best, at least 512 px.', 'image/*', False)}<p class="t3-hint" data-name-file></p></div>
          <div class="t3-opts">
            <label class="t3-opt">Background<span class="t3-colorbox"><input type="color" data-k="bg" value="#4d6bff"><label class="t3-check t3-fav-bgon" style="font-size:12px"><input type="checkbox" data-k="bgon"> Fill behind the logo</label></span></label>
            <label class="t3-opt t3-fav-fg">Letter colour<span class="t3-colorbox"><input type="color" data-k="fg" value="#ffffff"><span>Text</span></span></label>
            {rng('round', 'Rounded corners', 40, 0, 100)}{rng('pad', 'Padding', 14, 0, 30)}
            <label class="t3-opt">Site name (for the manifest)<input class="t3-input" data-k="name" value="Asraful Studio"></label>
          </div>
          <p class="t3-sub">Sizes</p>
          <div class="t3-favprev" data-preview></div>
          <div class="t3-out"><label>HTML for your &lt;head&gt; <span>{link_btn('data-copy', 'Copy')}</span></label><textarea class="t3-area t3-code" rows="6" data-k="code" readonly></textarea></div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-zip disabled>Download all (ZIP)</button><span class="t3-safe">Made in your browser.</span></div>
        </div>'''


TOOL = {
    'slug': 'favicon-generator',
    'name': 'Favicon Generator',
    'title': 'Favicon Generator | Free favicon.ico, Apple Touch Icon & Manifest',
    'desc': 'Make a favicon from your logo or from letters or an emoji: favicon.ico (16, 32, 48), PNG sizes, the Apple touch icon, Android icons, a web manifest and the HTML tags, in one ZIP. Preview it in a browser tab and on a phone.',
    'eyebrow': 'Design · Icons · No sign-up',
    'h1': ('FAVICON', 'GENERATOR'),
    'lead': 'Type a letter or emoji, or drop your logo, and set the colour and corners. The 3D card shows your icon in a browser tab and on a phone home screen, and one ZIP has every file and the code.',
    'badges': ['Logo, letters or emoji', 'favicon.ico + manifest', 'One ZIP'],
    'hero_icon': '<span class="t3-conv"><b>logo</b><i>→</i><b class="is-on">.ico</b></span>',
    'glow': 'rgba(77, 107, 255, .28)',
    'stage_label': 'A card showing your favicon in a browser tab and address bar, large, and as an app icon on a phone home screen.',
    'icon': icon_svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><rect x="6" y="12" width="5" height="5" rx="1"/>'),
    'card': 'Make favicon.ico, PNG icons, the Apple touch icon and a manifest from a logo or letters.',
    'tag': 'Design',
    'category': 'DesignApplication',
    'panel': panel,
    'steps': [
        (step_text(['AH · ⚡ · or your logo']), 'Type letters or drop your logo.'),
        (step_table([('Background', '#4D6BFF'), ('Corners', '40%')]), 'Set the colour, corners and padding.'),
        (step_text(['favicons.zip · 8 files']), 'Download the ZIP and paste the code.'),
    ],
    'uses': [
        ('“My site shows a blank page icon.”', tile('.ico', 'favicon', '#2f5bff'), 'New websites', 'Upload favicon.ico and the PNGs to your site root and paste the tags into the head.'),
        ('“No logo yet.”', tile('AH', 'letters', '#ffb01f', '#1a1c24'), 'Quick start', 'Use your initials or an emoji on a brand colour; you can swap in a logo later.'),
        ('“Saved to my phone, the icon looks bad.”', tile('180', 'Apple icon', '#3ddc97', '#1a1c24'), 'Phone home screens', 'apple-touch-icon.png is 180 px with a solid background, as iOS expects.'),
    ],
    'table': {
        'title': 'What is in the ZIP',
        'cols': ['File', 'Size', 'Used by'],
        'rows': [
            ('favicon.ico', '16, 32, 48', 'Every browser, Windows shortcuts'),
            ('favicon-32x32.png, favicon-16x16.png', '32, 16', 'Browser tabs'),
            ('apple-touch-icon.png', '180 × 180', 'iPhone and iPad home screens'),
            ('android-chrome-192x192.png, -512x512.png', '192, 512', 'Android home screens, PWA install'),
            ('site.webmanifest', '—', 'App name, colours and icons for Android'),
        ],
        'note': 'Google Search shows your favicon next to results; it needs to be a multiple of 48 px and on a page Google can crawl.',
    },
    'example': {
        'title': 'Adding it to WordPress or Shopify',
        'paras': [
            'WordPress: Appearance → Customize → Site Identity → Site Icon, and upload android-chrome-512x512.png. Shopify: Online Store → Themes → Customize → Theme settings → Logo → Favicon.',
            'On a hand-built site, put all files in the root folder and paste the HTML into the head of every page.',
        ],
        'math': '<p><span>WordPress</span><b>Site Icon · 512 px</b></p><p><span>Own site</span><b>files in / + 6 tags</b></p>',
    },
    'mistakes': [
        ('A detailed logo at 16 px', 'Small text disappears in a tab. Use a symbol or initials.'),
        ('See-through Apple icon', 'iOS fills see-through parts with black. The Apple icon here always gets your background colour.'),
        ('Forgetting the cache', 'Browsers keep old favicons for a long time. Check in a private window.'),
    ],
    'faq': [
        ('What size should a favicon be?', 'Provide 16, 32 and 48 px in favicon.ico, plus 180 px for Apple and 192 and 512 px for Android. The ZIP has them all.'),
        ('Can I use an emoji as a favicon?', 'Yes. Emoji look different on each system, so the PNGs are drawn with your computer’s emoji style.'),
        ('Can I make a favicon from SVG?', 'Yes. Drop the SVG and it is drawn at every size.'),
        ('Is my logo uploaded?', 'No. Everything is made in your browser.'),
        ('Why does Google not show my favicon?', 'Google needs it on your home page, crawlable, and a multiple of 48 px. It can take days or weeks to update.'),
        ('Do I need the manifest?', 'It helps Android and “Install app” show the right name, colour and icon. It is small, so include it.'),
    ],
    'related': ['qr-code-generator', 'image-resizer', 'svg-to-png', 'color-palette-generator'],
}
