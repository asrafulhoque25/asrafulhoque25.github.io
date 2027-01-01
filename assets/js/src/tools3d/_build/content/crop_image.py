from content._art import tile, icon_svg, step_table
from content._img import drop, safe


def panel(t):
    ratios = [('free', 'Free'), ('1:1', '1:1'), ('4:5', '4:5'), ('16:9', '16:9'), ('9:16', '9:16'), ('4:3', '4:3'), ('3:2', '3:2'), ('7:9', 'Photo 35×45')]
    btns = ''.join(f'<button type="button" data-ratio="{r}" aria-pressed="{"true" if r == "free" else "false"}">{n}</button>' for r, n in ratios)
    nums = ''.join(f'<label class="t3-opt">{n}<input type="number" class="t3-input" data-n="{k}" min="0"></label>' for k, n in [('x', 'Left'), ('y', 'Top'), ('w', 'Width'), ('h', 'Height')])
    return f'''
        <div class="t3-calc" data-crop>
          {drop('Drop an image, or click to choose', 'JPG, PNG, WebP or GIF. Until then, try it on the sample.', 'image/*', False)}
          <p class="t3-hint" data-name>Sample photo · 1600 × 1050</p>
          <div class="t3-cropwrap"><canvas data-view aria-label="Drag the box to choose the part to keep"></canvas></div>
          <p class="t3-hint">Drag inside the box to move it, or drag a corner to resize it. <b data-size></b></p>
          <p class="t3-sub">Shape</p>
          <div class="t3-chips t3-ratios" role="group" aria-label="Shape">{btns}</div>
          <div class="t3-opts t3-opts--4">{nums}</div>
          <div class="t3-row"><label class="t3-opt" style="min-width:180px">Format<select class="t3-input" data-fmt><option value="same">Same as the original</option><option value="jpg">JPG</option><option value="png">PNG</option><option value="webp">WebP</option></select></label><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-save>Crop and download</button>{safe()}</div>
        </div>'''


TOOL = {
    'slug': 'crop-image',
    'name': 'Crop Image',
    'title': 'Crop Image Online: Free Crop with Square, 16:9, 4:5 and Passport Photo Shapes',
    'desc': 'Crop a photo by dragging a box, or type exact pixels. Use shapes like 1:1, 4:5, 16:9, 9:16 or a 35×45 photo, keep the format or save as JPG, PNG or WebP. Nothing is uploaded.',
    'eyebrow': 'Images · Crop · Nothing uploaded',
    'h1': ('CROP', 'IMAGE'),
    'lead': 'Drag the box over the part you want to keep, or pick a shape for Instagram, YouTube or a passport photo. The 3D print shows the crop, with the whole photo faintly behind it.',
    'badges': ['Drag or type pixels', 'Social and photo shapes', 'Nothing uploaded'],
    'hero_icon': icon_svg('<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>').replace('<svg', '<svg width="54" height="54"'),
    'glow': 'rgba(77, 107, 255, .3)',
    'stage_label': 'Your cropped picture as a print, with the original photo faintly behind it and the new size marked.',
    'icon': icon_svg('<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>'),
    'card': 'Crop photos by dragging or by exact pixels, with square, 16:9 and photo shapes.',
    'tag': 'Images',
    'category': 'MultimediaApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>photo.jpg</b><small>4000 × 3000</small></div>', 'Drop a photo.'),
        ('<div class="m-text"><span>Shape: 1:1</span></div>', 'Drag the box, or pick a shape like 1:1 or 16:9.'),
        (step_table([('Size', '2400 × 2400'), ('Format', 'JPG')]), 'Press Crop and download.'),
    ],
    'uses': [
        ('“My profile photo must be square.”', tile('1:1', 'profile', '#2f5bff'), 'Profile photos', 'Pick 1:1 and drag the box over your face; LinkedIn, WhatsApp and Facebook all use square profile photos.'),
        ('“Cut the extra space out of this screenshot.”', tile('free', 'screenshot', '#17c3a2'), 'Screenshots', 'Use Free and drag just around the part you need, then save as PNG to keep text sharp.'),
        ('“The form needs a 35×45 mm photo.”', tile('35×45', 'photo', '#ffb01f', '#1a1c24'), 'ID photos', 'Pick Photo 35×45 to get the right shape. Check the form’s own rules for size in pixels and background.'),
    ],
    'table': {
        'title': 'Common crop shapes',
        'cols': ['Shape', 'Used for'],
        'rows': [
            ('1:1', 'Profile photos, Instagram square posts'),
            ('4:5', 'Instagram and Facebook portrait posts'),
            ('16:9', 'YouTube thumbnails, slides, widescreen'),
            ('9:16', 'Stories, Reels, TikTok, Shorts'),
            ('4:3', 'Many phone and camera photos'),
            ('3:2', 'DSLR photos and prints (6×4 in)'),
            ('35×45 mm (7:9)', 'Passport and visa photos in many countries'),
        ],
        'note': 'Cropping only removes pixels; to change the size, use the image resizer after cropping.',
    },
    'example': {
        'title': 'Cropping a 4000 × 3000 photo to a square',
        'paras': [
            'A square crop has equal sides, so the widest it can be is the shorter side: 3000 px.',
            'The box is 3000 × 3000, and you choose which 3000 px of the 4000 px width to keep by moving it left or right.',
        ],
        'math': '<p><span>Shorter side</span><b>3000 px</b></p><p><span>Square crop</span><b>3000 × 3000</b></p>',
    },
    'mistakes': [
        ('Cropping too tight', 'Social sites add their own rounding and overlays. Leave a little space around faces and text.'),
        ('Saving photos as PNG', 'PNG photos are big. Keep JPG or WebP for photos and PNG for screenshots and graphics.'),
        ('Cropping a small photo to print', 'Cropping throws pixels away. Check the final size is enough for the print size you need.'),
    ],
    'faq': [
        ('How do I crop an image?', 'Drop it in, drag the box over what you want to keep, and press Crop and download.'),
        ('Does cropping reduce quality?', 'It keeps every pixel you keep. Saving as JPG recompresses a little; choose PNG for no change.'),
        ('Can I crop to exact pixels?', 'Yes. Type Left, Top, Width and Height.'),
        ('Is my photo uploaded?', 'No. It is cropped in your browser.'),
        ('Can I crop several images at once?', 'This tool crops one at a time, because each needs its own box.'),
        ('Does it keep my phone photo the right way up?', 'Yes. It follows the photo’s orientation tag.'),
    ],
    'related': ['image-resizer', 'rotate-flip-image', 'image-converter', 'image-watermark'],
}
