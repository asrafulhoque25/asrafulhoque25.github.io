from content._art import svg_box, _label

UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>'


def panel(t):
    fmts = [('jpg', 'JPG', 'Photos'), ('png', 'PNG', 'Sharp, see-through'), ('webp', 'WebP', 'Small, for the web'), ('avif', 'AVIF', 'Smallest')]
    btns = ''.join(f'<button type="button" data-to="{k}" aria-pressed="false"><b>{n}</b><small>{d}</small></button>' for k, n, d in fmts)
    return f'''
        <div class="t3-calc t3-ic" data-ic>
          <label class="t3-drop"><input type="file" data-file accept="image/*,.heic,.heif" multiple aria-label="Choose images to convert"><span class="t3-drop__icon">{UP}</span><b>Drop images, or click to choose</b><small>JPG, PNG, WebP, GIF, BMP or AVIF. As many as you like.</small></label>
          <p class="t3-sub">Convert to</p>
          <div class="t3-formats" role="group" aria-label="Convert to">{btns}</div>
          <div class="t3-opts">
            <label class="t3-opt t3-ic-q">Quality<span class="t3-range"><input type="range" min="40" max="100" value="82" data-q aria-label="Quality"><output data-q-out>82%</output></span></label>
            <label class="t3-opt t3-ic-bg">Background for see-through parts<span class="t3-colorbox"><input type="color" value="#ffffff" data-bg aria-label="Background colour"><span>JPG can’t be see-through</span></span></label>
          </div>
          <p class="t3-warn" data-warn hidden>Some of your images may have see-through parts. JPG fills them with the background colour. Pick PNG or WebP to keep them.</p>
          <ul class="t3-files" data-list></ul>
          <div class="t3-row t3-rs-bar"><p class="t3-summary" data-summary></p><button type="button" class="t3-link" data-clear>Clear all</button></div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent" data-all disabled>Download</button><span class="t3-safe">Your images never leave this device.</span></div>
        </div>'''


shop = svg_box('<rect x="14" y="24" width="92" height="104" rx="10" fill="#f4f2ee"/><rect x="24" y="34" width="72" height="56" rx="6" fill="#ffd29a"/><circle cx="60" cy="62" r="16" fill="#ff7a3d"/><rect x="24" y="98" width="46" height="7" rx="3.5" fill="#1a1c24"/><rect x="24" y="110" width="30" height="7" rx="3.5" fill="#4d6bff"/>')
logo = svg_box('<rect x="14" y="30" width="92" height="92" rx="10" fill="#e9e6df"/><g opacity=".5"><rect x="14" y="30" width="23" height="23" fill="#d4d0c8"/><rect x="60" y="30" width="23" height="23" fill="#d4d0c8"/><rect x="37" y="53" width="23" height="23" fill="#d4d0c8"/><rect x="83" y="53" width="23" height="23" fill="#d4d0c8"/><rect x="14" y="76" width="23" height="23" fill="#d4d0c8"/><rect x="60" y="76" width="23" height="23" fill="#d4d0c8"/><rect x="37" y="99" width="23" height="23" fill="#d4d0c8"/><rect x="83" y="99" width="23" height="23" fill="#d4d0c8"/></g><circle cx="60" cy="76" r="26" fill="#4d6bff"/>' + _label(60, 83, 'A', 24, '#fff'))
form = svg_box('<rect x="14" y="24" width="92" height="104" rx="10" fill="#f4f2ee"/><rect x="24" y="36" width="50" height="7" rx="3.5" fill="#1a1c24"/><rect x="24" y="52" width="72" height="16" rx="4" fill="#fff" stroke="#c9ccd6"/><rect x="24" y="76" width="72" height="26" rx="4" fill="#fff" stroke="#ff4f7b" stroke-dasharray="4 3"/>' + _label(60, 93, 'JPG or PNG only', 9, '#ff4f7b') + '<rect x="24" y="108" width="34" height="12" rx="6" fill="#4d6bff"/>')

TOOL = {
    'slug': 'image-converter',
    'name': 'Image Converter (JPG, PNG, WebP, AVIF)',
    'title': 'Image Converter: JPG to PNG, PNG to JPG, WebP and AVIF (Bulk, Free, No Upload)',
    'desc': 'Convert images between JPG, PNG, WebP and AVIF, one at a time or many at once. Set the quality, fill see-through parts for JPG, and download a ZIP. Nothing is uploaded.',
    'eyebrow': 'Images · Bulk · Nothing uploaded',
    'h1': ('IMAGE', 'CONVERTER'),
    'lead': 'Drop in images and pick a format. Watch them pass through the 3D ring and come out as JPG, PNG, WebP or AVIF, with the new file size.',
    'badges': ['JPG, PNG, WebP, AVIF', 'Many images at once', 'Download as ZIP'],
    'hero_icon': '<span class="t3-conv"><b>PNG</b><i>→</i><b class="is-on">WEBP</b></span>',
    'glow': 'rgba(77, 107, 255, .3)',
    'stage_label': 'Your pictures float through a glowing ring. Before the ring each one shows its old format and size, after it the new format and size.',
    'icon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>',
    'card': 'Convert images between JPG, PNG, WebP and AVIF in bulk, with quality control and a ZIP download.',
    'tag': 'Images',
    'category': 'MultimediaApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>logo.png</b><small>PNG · 1.2 MB</small></div>', 'Drop one image or many.'),
        ('<div class="m-pair"><span class="m-box">PNG</span><span class="m-eq">→</span><span class="m-box m-box--on">WEBP<small>82%</small></span></div>', 'Pick JPG, PNG, WebP or AVIF, and the quality if you want.'),
        ('<div class="m-pair"><span class="m-box">1.2 MB</span><span class="m-eq">→</span><span class="m-box m-box--on">96 KB<small>ZIP</small></span></div>', 'Download each file, or all of them in one ZIP.'),
    ],
    'uses': [
        ('“My product photos make the shop slow.”', shop, 'Faster web pages', 'Convert product photos from PNG or JPG to WebP. They usually get much smaller at the same look, and every modern browser shows WebP.'),
        ('“The logo needs a see-through background.”', logo, 'Logos and icons', 'Keep logos in PNG or WebP. JPG cannot be see-through, so the empty parts turn into a solid colour.'),
        ('“The form only takes JPG or PNG.”', form, 'Upload forms', 'Some job, visa and bank forms refuse WebP or AVIF. Convert to JPG for photos or PNG for scans and screenshots.'),
    ],
    'table': {
        'title': 'Which image format to use',
        'cols': ['Format', 'See-through', 'File size', 'Best for'],
        'rows': [
            ('<b>JPG</b>', 'No', 'Small', 'Photos, when every app must open it'),
            ('<b>PNG</b>', 'Yes', 'Large', 'Logos, screenshots, text, line art'),
            ('<b>WebP</b>', 'Yes', 'Smaller than JPG and PNG', 'Pictures on websites'),
            ('<b>AVIF</b>', 'Yes', 'Often the smallest', 'Websites, where the newest browsers are enough'),
            ('<b>GIF</b>', 'On or off only', 'Large for photos', 'Simple animations (this tool saves the first frame)'),
        ],
        'note': 'JPG, WebP and AVIF can drop fine detail to save space; the quality slider sets how much. PNG keeps every pixel.',
    },
    'example': {
        'title': 'Why a PNG photo shrinks so much as WebP',
        'paras': [
            'PNG stores every pixel exactly. That is perfect for a logo with a few flat colours, but a photo has millions of slightly different colours, so the file gets big.',
            'WebP and JPG keep what the eye notices and drop detail it does not. A photo can shrink to a small part of its PNG size and look almost the same. A flat logo is different: PNG is already small, and JPG would blur its edges.',
        ],
        'math': '<p><span>Photo as PNG</span><b>large</b></p><p><span>Same photo as WebP</span><b>much smaller</b></p><p><span>Logo as PNG</span><b>already small</b></p>',
    },
    'mistakes': [
        ('Turning logos into JPG', 'JPG has no see-through parts and blurs sharp edges. The background turns solid and the letters get fuzzy.'),
        ('Converting back and forth', 'Each save to JPG, WebP or AVIF drops a little more detail. Convert from the original file each time.'),
        ('Expecting a bigger file to look better', 'Converting a JPG to PNG makes the file bigger but cannot bring back detail the JPG already dropped.'),
    ],
    'faq': [
        ('How do I convert PNG to JPG?', 'Drop the PNG in, pick JPG, and download. See-through parts get the background colour you choose, white by default.'),
        ('How do I convert WebP to JPG or PNG?', 'Drop the WebP file in and pick JPG for photos or PNG for graphics. Then download it.'),
        ('Is WebP better than JPG?', 'For websites, usually yes: WebP files are often smaller at the same look, and it can be see-through. For sending to any app or printer, JPG is the safest.'),
        ('Can it convert HEIC photos from an iPhone?', 'Only in Safari, which can open HEIC. In other browsers, set the iPhone camera to "Most Compatible" so it saves JPG.'),
        ('Can I convert many images at once?', 'Yes. Drop them all in, and download them in one ZIP.'),
        ('Are my images uploaded?', 'No. The converting happens in your browser, on your device.'),
    ],
    'related': ['image-resizer', 'image-compressor', 'merge-pdf', 'base64-encoder-decoder'],
}
