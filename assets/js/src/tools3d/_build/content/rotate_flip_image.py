from content._art import tile, icon_svg, step_table
from content._img import drop, safe


def panel(t):
    return f'''
        <div class="t3-calc" data-rot>
          {drop('Drop images, or click to choose', 'JPG, PNG, WebP. Add several to turn them all the same way.', 'image/*')}
          <ul class="t3-files" data-list></ul>
          <p class="t3-sub">Turn and flip</p>
          <div class="t3-rotbtns">
            <button type="button" class="t3-btn t3-btn--ghost" data-left>⟲ Left 90°</button>
            <button type="button" class="t3-btn t3-btn--ghost" data-right>⟳ Right 90°</button>
            <button type="button" class="t3-btn t3-btn--ghost" data-180>↻ 180°</button>
            <button type="button" class="t3-btn t3-btn--ghost" data-fh>⇋ Mirror</button>
            <button type="button" class="t3-btn t3-btn--ghost" data-fv>⇵ Upside down</button>
            <button type="button" class="t3-link" data-reset>Reset</button>
          </div>
          <p class="t3-status" data-state></p>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-save>Download</button><button type="button" class="t3-link" data-clear>Clear</button>{safe()}</div>
        </div>'''


TOOL = {
    'slug': 'rotate-flip-image',
    'name': 'Rotate and Flip Image',
    'title': 'Rotate Image Online: Turn 90°, 180° or Mirror Photos, Many at Once',
    'desc': 'Rotate images 90° left or right or 180°, mirror them or flip them upside down, one photo or many at once, and download. Phone photos that show sideways are fixed too. Nothing is uploaded.',
    'eyebrow': 'Images · Rotate · Nothing uploaded',
    'h1': ('ROTATE', 'IMAGE'),
    'lead': 'Press a button to turn or mirror your photos; the 3D print turns with each click. Add several images to fix them all at once.',
    'badges': ['90°, 180°, mirror', 'Many at once', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>⟳</b><i>→</i><b class="is-on">90°</b></span>',
    'glow': 'rgba(77, 107, 255, .3)',
    'stage_label': 'Your photo as a print that turns or flips each time you press a button.',
    'icon': icon_svg('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'),
    'card': 'Rotate photos 90° or 180°, mirror or flip them, one or many at once.',
    'tag': 'Images',
    'category': 'MultimediaApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>IMG_2041.jpg</b><small>sideways</small></div>', 'Drop one image or many.'),
        ('<div class="m-text"><span>⟳ Right 90°</span></div>', 'Turn left or right, 180°, or mirror it.'),
        (step_table([('Result', '90° clockwise'), ('Files', '3 (ZIP)')]), 'Download one file or a ZIP of all of them.'),
    ],
    'uses': [
        ('“The photo shows sideways on the website.”', tile('⟳ 90°', 'sideways', '#2f5bff'), 'Sideways phone photos', 'Some sites ignore the phone’s orientation tag. Turn the photo here and the pixels are saved the right way up.'),
        ('“My selfie is back to front.”', tile('⇋', 'mirror', '#ff4f7b'), 'Mirrored selfies', 'Front cameras often mirror the picture, so text reads backwards. Press Mirror.'),
        ('“I scanned 20 pages upside down.”', tile('↻ 180°', '× 20', '#17c3a2'), 'Scans', 'Add all the scans, press 180° once, and download them as a ZIP.'),
    ],
    'table': {
        'title': 'What each button does',
        'cols': ['Button', 'Result'],
        'rows': [
            ('Right 90°', 'Turns clockwise; width and height swap'),
            ('Left 90°', 'Turns anticlockwise; width and height swap'),
            ('180°', 'Upside down and back to front (same as turning twice)'),
            ('Mirror', 'Left and right swap, like a mirror'),
            ('Upside down', 'Top and bottom swap'),
        ],
        'note': 'Turning by 90° never loses detail: every pixel just moves to a new place.',
    },
    'example': {
        'title': 'Why width and height swap',
        'paras': [
            'A photo 4000 px wide and 3000 px tall is turned 90°.',
            'Now it is 3000 px wide and 4000 px tall: the same pixels, standing up.',
        ],
        'math': '<p><span>Before</span><b>4000 × 3000</b></p><p><span>After 90°</span><b>3000 × 4000</b></p>',
    },
    'mistakes': [
        ('Mirroring instead of turning', 'Mirroring makes text read backwards. To fix a sideways photo, turn it.'),
        ('Turning GIFs', 'Animated GIFs lose their animation here; only the first frame is saved, as PNG.'),
        ('Saving JPG over and over', 'Each JPG save loses a little quality. Turn the original and save once.'),
    ],
    'faq': [
        ('How do I rotate an image?', 'Drop it in, press Left or Right 90°, and download.'),
        ('Can I rotate many photos at once?', 'Yes. Every photo you add gets the same turn, and you download them as a ZIP.'),
        ('Does rotating lower the quality?', 'Turning by 90° moves pixels without changing them. JPG files are saved again at high quality.'),
        ('Why do phone photos show sideways?', 'Phones often store the picture sideways with a tag saying which way is up. Some apps ignore the tag.'),
        ('Is my photo uploaded?', 'No. Everything happens in your browser.'),
        ('Can I rotate by a custom angle?', 'Not yet: this tool turns by 90° steps and flips.'),
    ],
    'related': ['crop-image', 'image-resizer', 'image-watermark', 'image-converter'],
}
