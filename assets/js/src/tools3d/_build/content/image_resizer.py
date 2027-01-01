from content._art import svg_box, _label, step_pair

UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>'
LINK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><path class="t3-lock__bar" d="M8 12h8"/></svg>'

PRESETS = [
    ('Instagram square', 1080, 1080), ('Instagram portrait', 1080, 1350), ('Story / Reel', 1080, 1920),
    ('YouTube thumbnail', 1280, 720), ('Facebook cover', 851, 315), ('LinkedIn banner', 1584, 396),
    ('X header', 1500, 500), ('Link preview', 1200, 630), ('Full HD', 1920, 1080),
]


def panel(t):
    chips = ''.join(f'<button type="button" data-preset data-w="{w}" data-h="{h}" aria-pressed="false">{n}<small>{w}×{h}</small></button>' for n, w, h in PRESETS)
    return f'''
        <div class="t3-calc t3-rs" data-rs>
          <label class="t3-drop"><input type="file" data-file accept="image/*" multiple aria-label="Choose images to resize"><span class="t3-drop__icon">{UP}</span><b>Drop images, or click to choose</b><small>JPG, PNG, WebP, GIF or AVIF. Add as many as you like, or paste one.</small></label>
          <ul class="t3-files" data-list></ul>
          <div class="t3-row t3-rs-bar"><p class="t3-summary" data-summary></p><button type="button" class="t3-link" data-clear>Clear all</button></div>
          <p class="t3-sub">Size</p>
          <div class="t3-seg" role="group" aria-label="Resize by" style="margin-top:0"><button type="button" data-unit="px" aria-pressed="true">Pixels</button><button type="button" data-unit="pct" aria-pressed="false">Percent</button></div>
          <div class="t3-rs-px">
            <div class="t3-wh">
              <label class="t3-field" for="rs-w"><span class="t3-field__label">Width</span><span class="t3-field__box"><input id="rs-w" inputmode="numeric" autocomplete="off"><b>px</b></span></label>
              <button type="button" class="t3-lock" data-lock aria-pressed="true" aria-label="Keep the shape">{LINK}</button>
              <label class="t3-field" for="rs-h"><span class="t3-field__label">Height</span><span class="t3-field__box"><input id="rs-h" inputmode="numeric" autocomplete="off"><b>px</b></span></label>
            </div>
            <p class="t3-hint t3-rs-lockhint">The shape is kept: change one side and the other follows. Press the link to set both.</p>
            <div class="t3-rs-fit">
              <p class="t3-sub">When the shape changes</p>
              <div class="t3-seg" role="group" aria-label="How to fit" style="margin-top:0"><button type="button" data-fit="cover" aria-pressed="true">Fill and crop</button><button type="button" data-fit="contain" aria-pressed="false">Fit, add a border</button><button type="button" data-fit="stretch" aria-pressed="false">Stretch</button></div>
            </div>
          </div>
          <div class="t3-rs-pct"><label class="t3-opt" style="margin-top:16px">Scale<span class="t3-range"><input type="range" min="5" max="200" step="5" value="50" data-pct aria-label="Scale in percent"><output data-pct-out>50%</output></span></label></div>
          <p class="t3-sub">Sizes for social media</p>
          <div class="t3-chips t3-presets" style="margin-top:0">{chips}</div>
          <p class="t3-sub">Output</p>
          <div class="t3-opts" style="margin-top:0">
            <label class="t3-opt">Format<select class="t3-input" data-fmt><option value="same">Same as the original</option><option value="jpg">JPG</option><option value="png">PNG</option><option value="webp">WebP</option><option value="avif">AVIF</option></select></label>
            <label class="t3-opt">Border and background<span class="t3-colorbox"><input type="color" value="#ffffff" data-bg aria-label="Border and background colour"><span>For borders, and for see-through parts in a JPG</span></span></label>
            <label class="t3-opt t3-opt--wide t3-rs-q">Quality<span class="t3-range"><input type="range" min="40" max="100" value="85" data-q aria-label="Quality"><output data-q-out>85%</output></span></label>
          </div>
          <label class="t3-check" style="margin-top:14px"><input type="checkbox" data-noup checked> Never make an image bigger than it is (when the shape is kept)</label>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent" data-all disabled>Download</button><span class="t3-safe">Your images never leave this device.</span></div>
        </div>'''


phone = svg_box('<rect x="30" y="12" width="60" height="126" rx="12" fill="#1a1c24"/><rect x="35" y="22" width="50" height="62" rx="4" fill="#ff9a6b"/><circle cx="70" cy="40" r="7" fill="#fff3c4"/><path d="M35 70l14-14 12 10 10-8 14 12v14H35z" fill="#4a2f9e"/><rect x="35" y="90" width="34" height="5" rx="2.5" fill="#c9ccd6"/><rect x="35" y="100" width="44" height="5" rx="2.5" fill="#5a5e6c"/>')
web = svg_box('<rect x="8" y="26" width="104" height="96" rx="10" fill="#f4f2ee"/><rect x="8" y="26" width="104" height="16" rx="8" fill="#d9d6cf"/><circle cx="18" cy="34" r="3" fill="#ff5b5b"/><circle cx="27" cy="34" r="3" fill="#ffc400"/><rect x="18" y="50" width="84" height="40" rx="6" fill="#4d6bff"/><rect x="18" y="98" width="52" height="7" rx="3.5" fill="#c9ccd6"/><rect x="18" y="110" width="70" height="6" rx="3" fill="#c9ccd6"/>' + _label(60, 75, '1600 px', 13, '#fff'))
mail = svg_box('<rect x="10" y="34" width="100" height="74" rx="10" fill="#f4f2ee"/><path d="m12 38 48 34 48-34" fill="none" stroke="#c9ccd6" stroke-width="4"/><rect x="58" y="80" width="50" height="30" rx="7" fill="#ff4f7b"/>' + _label(83, 100, '25 MB', 12, '#fff'))

TOOL = {
    'slug': 'image-resizer',
    'name': 'Image Resizer',
    'title': 'Image Resizer: Resize Photos by Pixels, Percent or Social Media Size (Bulk, Free)',
    'desc': 'Resize one photo or many at once, by pixels, by percent or to Instagram, YouTube, Facebook, LinkedIn and X sizes. Crop or fit, choose JPG, PNG or WebP, and download a ZIP. Nothing is uploaded.',
    'eyebrow': 'Images · Bulk · Nothing uploaded',
    'h1': ('IMAGE', 'RESIZER'),
    'lead': 'Drop in photos and pick a size. Keep the shape, or crop to a social media size. The 3D print changes shape as you go, with the original size behind it.',
    'badges': ['Many images at once', 'Social media sizes', 'Download as ZIP'],
    'hero_icon': '<svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/></svg>',
    'glow': 'rgba(77, 107, 255, .3)',
    'stage_label': 'Your photo as a print standing on the floor, with measuring lines for the new width and height and the original size shown faintly behind it.',
    'icon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/></svg>',
    'card': 'Resize many photos at once by pixels, percent or social media size, then download a ZIP.',
    'tag': 'Images',
    'category': 'MultimediaApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>beach.jpg</b><small>4000 × 3000</small></div>', 'Drop one image or many. You can paste a screenshot too.'),
        (step_pair('4000 × 3000', 'before', '1080 × 1080', 'Instagram'), 'Type a width or height, pick a percent, or tap a social media size.'),
        ('<div class="m-pair"><span class="m-box">2.4 MB</span><span class="m-eq">→</span><span class="m-box m-box--on">180 KB<small>ZIP</small></span></div>', 'Download each image, or all of them in one ZIP.'),
    ],
    'uses': [
        ('“Instagram keeps cropping my photo.”', phone, 'Posting on social media', 'Tap the Instagram portrait size, 1080 × 1350, and choose Fill and crop or Fit with a border, so nothing important gets cut.'),
        ('“My site is slow and the photos are 4000 px wide.”', web, 'Faster web pages', 'Most page layouts never show an image wider than about 1600–2000 px. Resizing first makes files far smaller and pages load faster.'),
        ('“The email says the attachment is too big.”', mail, 'Emailing photos', 'Phone photos are often several MB each. Scale them to 50% and send them in one ZIP.'),
    ],
    'table': {
        'title': 'Image sizes for social media',
        'cols': ['Where', 'Size (px)', 'Shape'],
        'pick': None,
        'rows': [
            ('Instagram square post', '1080 × 1080', '1:1'),
            ('Instagram portrait post', '1080 × 1350', '4:5'),
            ('Stories, Reels, TikTok, Shorts', '1080 × 1920', '9:16'),
            ('YouTube thumbnail', '1280 × 720', '16:9'),
            ('Facebook page cover', '851 × 315', 'about 2.7:1'),
            ('LinkedIn profile banner', '1584 × 396', '4:1'),
            ('X (Twitter) header', '1500 × 500', '3:1'),
            ('Link preview (Open Graph)', '1200 × 630', '1.91:1'),
        ],
        'note': 'These are the sizes most guides recommend at the end of 2026. Networks change them now and then, so check their help pages for the latest.',
    },
    'example': {
        'title': 'Working out the height when you keep the shape',
        'paras': [
            'A photo is 4000 × 3000 px and you want it 1200 px wide. To keep the shape, the height changes by the same amount as the width.',
            'The width goes from 4000 to 1200, which is 1200 ÷ 4000 = 0.3 of the original. The height is 3000 × 0.3 = 900 px. The new size is 1200 × 900, still the same 4:3 shape, and with less than a tenth of the pixels.',
        ],
        'math': '<p><span>1200 ÷ 4000</span><b>0.3</b></p><p><span>3000 × 0.3</span><b>900 px</b></p><p><span>New size</span><b>1200 × 900</b></p>',
    },
    'mistakes': [
        ('Making small images bigger', 'Resizing cannot add detail that was never there. A 400 px photo stretched to 2000 px will look soft. Start from the largest original you have.'),
        ('Stretching to a new shape', 'Forcing a 4:3 photo into a 1:1 square by stretching squashes faces. Use Fill and crop, or Fit with a border, instead.'),
        ('Saving logos as JPG', 'JPG blurs sharp edges and has no see-through parts. Keep logos, icons and screenshots in PNG or WebP.'),
    ],
    'faq': [
        ('How do I resize an image without losing quality?', 'Make it smaller, not bigger, and keep the quality at 80% or higher for JPG and WebP. For logos and screenshots, choose PNG, which loses nothing.'),
        ('Can I resize many images at once?', 'Yes. Drop them all in. Every image gets the same settings, and you can download them one by one or together in a ZIP.'),
        ('What is the difference between Fill and crop and Fit?', 'Fill and crop covers the whole new size and trims what sticks out. Fit keeps the whole picture and adds a border in the colour you pick.'),
        ('What size should a photo be for a website?', 'Usually no wider than about 1600–2000 px for a full-width picture, and much smaller for thumbnails. Then compress it.'),
        ('Are my photos uploaded?', 'No. Everything happens in your browser. The images never leave your device.'),
        ('Does it keep the photo the right way up?', 'Yes. Phone photos carry a note saying which way is up, and the resizer follows it.'),
    ],
    'related': ['image-converter', 'image-compressor', 'merge-pdf', 'favicon-generator'],
}
