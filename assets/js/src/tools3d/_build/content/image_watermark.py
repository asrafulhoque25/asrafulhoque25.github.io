from content._art import tile, icon_svg, step_table
from content._img import drop, safe


def panel(t):
    grid = ''.join(f'<button type="button" data-pos="{p}" aria-label="{n}" aria-pressed="{"true" if p == "br" else "false"}"></button>' for p, n in [('tl', 'Top left'), ('tc', 'Top centre'), ('tr', 'Top right'), ('ml', 'Middle left'), ('mc', 'Centre'), ('mr', 'Middle right'), ('bl', 'Bottom left'), ('bc', 'Bottom centre'), ('br', 'Bottom right')])
    return f'''
        <div class="t3-calc t3-wm" data-wm>
          {drop('Drop images, or click to choose', 'JPG, PNG or WebP. Add as many as you like.', 'image/*')}
          <ul class="t3-files" data-list></ul>
          <div class="t3-seg" role="group" aria-label="Watermark type"><button type="button" data-mode="text" aria-pressed="true">Text</button><button type="button" data-mode="logo" aria-pressed="false">Logo</button></div>
          <div class="t3-opts">
            <label class="t3-opt t3-wm-text">Text<input class="t3-input" data-k="text" value="© Asraful Studio"></label>
            <label class="t3-opt t3-wm-text">Colour<span class="t3-colorbox"><input type="color" data-k="color" value="#ffffff"><span>Text colour</span></span></label>
            <label class="t3-opt t3-wm-logo">Logo (PNG with a see-through background works best)<input type="file" class="t3-input" data-logo accept="image/*"></label>
            <label class="t3-opt">Size<span class="t3-range"><input type="range" min="5" max="80" value="28" data-k="size"><output></output></span></label>
            <label class="t3-opt">Opacity<span class="t3-range"><input type="range" min="5" max="100" value="55" data-k="op"><output></output></span></label>
            <label class="t3-opt">Angle<span class="t3-range"><input type="range" min="-60" max="60" value="0" data-k="ang"><output></output></span></label>
          </div>
          <p class="t3-sub">Position</p>
          <div class="t3-row" style="margin-top:0;align-items:center"><div class="t3-posgrid">{grid}</div><button type="button" class="t3-btn t3-btn--ghost" data-pos="tile" aria-pressed="false">Repeat all over</button></div>
          <p class="t3-sub">Preview</p>
          <canvas class="t3-wmprev" data-preview></canvas>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-save>Download</button>{safe()}</div>
        </div>'''


TOOL = {
    'slug': 'image-watermark',
    'name': 'Add Watermark to Image',
    'title': 'Add Watermark to Photos: Text or Logo, Tiled or in a Corner, Many at Once',
    'desc': 'Add a text or logo watermark to one photo or many: choose the corner or repeat it all over, set the size, opacity and angle, and download a ZIP. Nothing is uploaded.',
    'eyebrow': 'Images · Watermark · Nothing uploaded',
    'h1': ('WATER', 'MARK'),
    'lead': 'Type your name or add your logo, pick where it goes, and every photo gets the same watermark. The 3D print shows the result.',
    'badges': ['Text or logo', 'Tiled pattern', 'Many at once'],
    'hero_icon': '<span class="t3-conv"><b>©</b><i>→</i><b class="is-on">IMG</b></span>',
    'glow': 'rgba(77, 107, 255, .28)',
    'stage_label': 'Your watermarked photo as a print, with the original behind it.',
    'icon': icon_svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 9.5a3 3 0 1 0 0 5"/>'),
    'card': 'Add a text or logo watermark to many photos at once, in a corner or tiled.',
    'tag': 'Images',
    'category': 'MultimediaApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>product-1.jpg…</b><small>12 photos</small></div>', 'Drop your photos.'),
        ('<div class="m-text"><span>© Asraful Studio</span></div>', 'Type your text or add your logo; pick the corner.'),
        (step_table([('Opacity', '55%'), ('Files', '12 (ZIP)')]), 'Download them all at once.'),
    ],
    'uses': [
        ('“People copy my product photos.”', tile('©', 'shop photos', '#2f5bff'), 'Online shops', 'A faint tiled watermark makes photos hard to reuse while keeping the product clear.'),
        ('“I send proofs to clients before they pay.”', tile('PROOF', 'tiled', '#ff4f7b'), 'Photographers and designers', 'Use a large, angled “PROOF” repeated all over, then send the clean files after payment.'),
        ('“Add our logo to every post.”', tile('logo', 'corner', '#17c3a2'), 'Social media', 'Add your logo PNG in a corner at 60–80% opacity for every post image.'),
    ],
    'table': {
        'title': 'Watermark settings that work',
        'cols': ['Goal', 'Settings'],
        'rows': [
            ('Subtle signature', 'Corner, size 20–30%, opacity 40–60%'),
            ('Stop copying', 'Repeat all over, angle −30°, opacity 15–25%'),
            ('Client proofs', 'Centre or repeat, large text “PROOF”, opacity 30–40%'),
            ('Brand logo', 'Corner, size 15–25%, opacity 70–90%'),
        ],
        'note': 'Keep the original, unmarked files somewhere safe; a watermark cannot be removed cleanly later.',
    },
    'example': {
        'title': 'Sizing a corner watermark',
        'paras': [
            'Size is a share of the photo’s width, so the watermark looks the same on big and small photos.',
            'On a 2000 px wide photo, 25% makes the text about 500 px wide, with a margin of 4% (80 px) from the edges.',
        ],
        'math': '<p><span>2000 px × 25%</span><b>500 px wide</b></p><p><span>Margin 4%</span><b>80 px</b></p>',
    },
    'mistakes': [
        ('Watermarking the only copy', 'Always keep the originals. Watermarks cannot be taken off cleanly.'),
        ('A tiny corner mark', 'A small mark in a corner is easy to crop off. Use a tiled mark if copying is the worry.'),
        ('Too strong', 'A heavy watermark hides what you are selling. Lower the opacity until the photo still shines.'),
    ],
    'faq': [
        ('How do I watermark many photos at once?', 'Drop them all in, set the watermark once, and download the ZIP.'),
        ('Can I use my logo?', 'Yes. Pick Logo and add a PNG, ideally with a see-through background.'),
        ('Will the watermark stay the same size on every photo?', 'It scales with each photo’s width, so it looks the same.'),
        ('Are my photos uploaded?', 'No. Everything happens in your browser.'),
        ('Which format is saved?', 'PNG and WebP stay as they are; other photos are saved as JPG.'),
        ('Can a watermark be removed?', 'Faint corner marks can be cropped or painted out; tiled marks are much harder to remove.'),
    ],
    'related': ['image-resizer', 'crop-image', 'image-converter', 'rotate-flip-image'],
}
