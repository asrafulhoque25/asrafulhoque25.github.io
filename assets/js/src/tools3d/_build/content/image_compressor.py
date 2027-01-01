from content._art import tile, icon_svg, step_table, step_text
from content._img import drop


def panel(t):
    fmts = [('webp', 'WebP', 'Smallest for the web'), ('jpg', 'JPG', 'Works everywhere'), ('png', 'PNG', 'Lossless, see-through')]
    btns = ''.join(f'<button type="button" data-to="{k}" aria-pressed="{"true" if k == "webp" else "false"}"><b>{n}</b><small>{d}</small></button>' for k, n, d in fmts)
    targets = ''.join(f'<button type="button" data-t="{v}">{n}</button>' for v, n in [(50, '50 KB'), (100, '100 KB'), (200, '200 KB'), (500, '500 KB'), (1024, '1 MB')])
    return f'''
        <div class="t3-calc t3-ic" data-cmp>
          {drop('Drop images, or click to choose', 'JPG, PNG, WebP, GIF or HEIC (Safari). Up to 60 at once.', 'image/*,.heic,.heif')}
          <p class="t3-sub">Save as</p>
          <div class="t3-formats t3-formats--3" role="group" aria-label="Save as">{btns}</div>
          <div class="t3-seg t3-cmp-mode" role="group" aria-label="How to compress"><button type="button" data-mode="q" aria-pressed="true">Set the quality</button><button type="button" data-mode="t" aria-pressed="false">Aim for a file size</button></div>
          <div class="t3-opts">
            <label class="t3-opt t3-cmp-q">Quality<span class="t3-range"><input type="range" min="30" max="100" value="80" data-q aria-label="Quality"><output data-q-out>80%</output></span></label>
            <label class="t3-opt t3-cmp-t">Each image under<span class="t3-suffix"><input type="number" class="t3-input" data-target value="200" min="5"><b>KB</b></span></label>
            <label class="t3-opt">Largest width<select class="t3-input" data-maxw><option value="0">Keep the size</option><option value="3840">3840 px (4K)</option><option value="2560">2560 px</option><option value="1920">1920 px (full HD)</option><option value="1600">1600 px</option><option value="1200">1200 px (blog)</option><option value="800">800 px</option></select></label>
          </div>
          <div class="t3-chips t3-chips--auto t3-cmp-t">{targets}</div>
          <div class="t3-meter" data-meter><i></i><span data-meter-out></span></div>
          <ul class="t3-files" data-list></ul>
          <div class="t3-row t3-rs-bar"><p class="t3-summary" data-summary></p><button type="button" class="t3-link" data-clear>Clear all</button></div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent" data-all disabled>Download</button><span class="t3-safe">Your images never leave this device.</span></div>
        </div>'''


TOOL = {
    'slug': 'image-compressor',
    'name': 'Image Compressor',
    'title': 'Free Image Compressor & WebP Converter | Batch, Private, In Your Browser',
    'desc': 'Compress JPG, PNG and WebP images in your browser: set the quality or aim for a file size like under 200 KB, resize to a maximum width, save as WebP, JPG or PNG, and download up to 60 images as a ZIP. Nothing is uploaded.',
    'eyebrow': 'Images · Compress · Nothing uploaded',
    'h1': ('IMAGE', 'COMPRESSOR'),
    'lead': 'Drop in your photos and choose a quality, or just say how small each file must be. The pictures pass through the 3D ring and come out lighter, with the new size on each one.',
    'badges': ['Aim for a file size', 'WebP, JPG, PNG', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>2 MB</b><i>→</i><b class="is-on">180 KB</b></span>',
    'glow': 'rgba(61, 220, 151, .26)',
    'stage_label': 'Your pictures float through a glowing ring. Before it each shows its old size, after it the smaller new size.',
    'icon': icon_svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v4M15 3v4M9 21v-4M15 21v-4"/><path d="m9 10 3 3 3-3"/>'),
    'card': 'Compress images to a quality or a file size, resize them, and save as WebP.',
    'tag': 'Images',
    'category': 'MultimediaApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>product-1.jpg…</b><small>12 photos · 28 MB</small></div>', 'Drop your images.'),
        (step_table([('Save as', 'WebP'), ('Each under', '200 KB')]), 'Pick a format and a quality or size.'),
        (step_table([('Total', '28 MB → 2.1 MB'), ('Saved', '92%')]), 'Download them one by one or as a ZIP.'),
    ],
    'uses': [
        ('“My Shopify store is slow.”', tile('WebP', '1600 px', '#3ddc97', '#1a1c24'), 'Faster stores', 'Large product photos are the most common reason a store is slow. 1600 px wide WebP at 80% is sharp and small.'),
        ('“The form says under 100 KB.”', tile('100', 'KB max', '#2f5bff'), 'Application forms', 'Choose Aim for a file size and type 100. The tool finds the best quality that fits, and shrinks the picture if it must.'),
        ('“Email won’t send 20 photos.”', tile('ZIP', '× 20', '#ffb01f', '#1a1c24'), 'Sharing', 'Compress them all at once, then download one ZIP that fits in an email.'),
    ],
    'table': {
        'title': 'Good settings for common uses',
        'cols': ['Use', 'Width', 'Format and quality', 'Usual size'],
        'rows': [
            ('Shopify product photo', '2048 px', 'WebP 80% (Shopify serves WebP anyway)', '150–350 KB'),
            ('Blog image', '1200 px', 'WebP 75%', '60–150 KB'),
            ('Hero banner', '1920 px', 'WebP 80%', '150–300 KB'),
            ('Email newsletter', '1200 px', 'JPG 75%', '80–200 KB'),
            ('Government or job form', 'as needed', 'JPG, aim for the limit', 'under the limit'),
        ],
        'note': 'Google suggests keeping pages light; images are usually the biggest part, so this is the quickest speed win.',
    },
    'example': {
        'title': 'A phone photo for a product page',
        'paras': [
            'A 4032 × 3024 phone photo is about 3.2 MB. Resized to 1600 px wide and saved as WebP at 80%, it is about 180 KB.',
            'That is about 94% smaller, and on a product page it looks the same.',
        ],
        'math': '<p><span>3.2 MB, 4032 px</span><b>→ 180 KB, 1600 px</b></p><p><span>Saved</span><b>about 94%</b></p>',
    },
    'mistakes': [
        ('Compressing the same JPG again and again', 'Each save loses a little more. Always start from the original.'),
        ('PNG for photos', 'PNG keeps every pixel, so photos stay huge. Use WebP or JPG for photos and PNG for logos and screenshots.'),
        ('Uploading 4000 px photos', 'Most screens show under 2000 px. Resize first; it saves far more than lowering quality.'),
    ],
    'faq': [
        ('How do I compress an image to under 100 KB?', 'Choose Aim for a file size, type 100 and drop the image. If even low quality is too big, the picture is made smaller until it fits.'),
        ('Are my images uploaded?', 'No. They are compressed in your browser and never leave your device.'),
        ('Is WebP supported everywhere?', 'Yes, in every current browser. Some old desktop apps cannot open it, so use JPG for files people download.'),
        ('Why is my PNG bigger after compressing?', 'PNG is lossless, so there is little to squeeze. Save photos as WebP or JPG instead.'),
        ('Does it remove photo location data?', 'Yes. Redrawing the image drops EXIF data such as GPS location and camera details.'),
        ('Can I compress HEIC photos from an iPhone?', 'In Safari, yes. Other browsers cannot open HEIC.'),
    ],
    'related': ['image-resizer', 'image-converter', 'crop-image', 'shopify-speed-checker'],
}
