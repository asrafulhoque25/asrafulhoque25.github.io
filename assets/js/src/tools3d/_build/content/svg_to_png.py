from content._art import tile, icon_svg, step_table
from content._img import drop, safe

SVG = '&lt;svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"&gt;&lt;circle cx="60" cy="60" r="54" fill="#4d6bff"/&gt;&lt;path d="M36 64l16 16 32-38" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/&gt;&lt;/svg&gt;'


def panel(t):
    fmts = [('png', 'PNG'), ('jpg', 'JPG'), ('webp', 'WebP')]
    btns = ''.join(f'<button type="button" data-to="{k}" aria-pressed="{"true" if k == "png" else "false"}">{n}</button>' for k, n in fmts)
    return f'''
        <div class="t3-calc" data-svg>
          {drop('Drop SVG files, or click to choose', 'One or many .svg files.', '.svg,image/svg+xml')}
          <div class="t3-out"><label for="sv-code">Or paste SVG code <button type="button" class="t3-link" data-paste>Add this SVG</button></label><textarea id="sv-code" class="t3-area t3-code" rows="4" spellcheck="false">{SVG}</textarea></div>
          <div class="t3-seg" role="group" aria-label="Save as">{btns}</div>
          <div class="t3-opts">
            <label class="t3-opt">Size<select class="t3-input" data-size><option value="1">1× (as drawn)</option><option value="2" selected>2× (sharp on phones)</option><option value="4">4×</option><option value="8">8×</option><option value="w">A set width…</option></select></label>
            <label class="t3-opt t3-svg-w">Width (px)<input type="number" class="t3-input" data-w value="1024" min="1" max="16000"></label>
            <label class="t3-opt">Background<span class="t3-colorbox"><input type="color" data-bg value="#ffffff"><label class="t3-check" style="font-size:12px"><input type="checkbox" data-bg-on> Fill (JPG always fills)</label></span></label>
          </div>
          <ul class="t3-files" data-list></ul>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent" data-save disabled>Download</button>{safe()}</div>
        </div>'''


TOOL = {
    'slug': 'svg-to-png',
    'name': 'SVG to PNG Converter',
    'title': 'SVG to PNG Converter: High-Resolution PNG, JPG or WebP from SVG Files or Code',
    'desc': 'Convert SVG files or pasted SVG code to PNG, JPG or WebP at 1×, 2×, 4× or any width, with a see-through or coloured background. Many files at once, downloaded as a ZIP.',
    'eyebrow': 'Images · SVG · Nothing uploaded',
    'h1': ('SVG', 'TO PNG'),
    'lead': 'Drop SVG icons or logos, or paste the code, and get sharp PNG files at the size you need. They fly through the 3D ring and come out as PNG.',
    'badges': ['Any size, stays sharp', 'See-through background', 'Many at once'],
    'hero_icon': '<span class="t3-conv"><b>SVG</b><i>→</i><b class="is-on">PNG</b></span>',
    'glow': 'rgba(230, 180, 34, .26)',
    'stage_label': 'Your SVG pictures float through a glowing ring and come out as PNG images, with their file sizes.',
    'icon': icon_svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 15h8M8 18h5"/>'),
    'card': 'Turn SVG files or code into sharp PNG, JPG or WebP at any size.',
    'tag': 'Images',
    'category': 'MultimediaApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>logo.svg</b><small>vector</small></div>', 'Drop SVG files or paste SVG code.'),
        ('<div class="m-text"><span>2× · transparent</span></div>', 'Pick PNG, JPG or WebP, the size and the background.'),
        (step_table([('Size', '240 × 240'), ('File', 'logo.png')]), 'Download one file or a ZIP.'),
    ],
    'uses': [
        ('“The upload form doesn’t accept SVG.”', tile('SVG', '→ PNG', '#e6b422', '#1a1c24'), 'Upload forms', 'Many sites and apps only take PNG or JPG. Convert the logo at 2× or 4× so it stays sharp.'),
        ('“I need the icon at 512 px for an app.”', tile('512 px', 'app icon', '#2f5bff'), 'App icons', 'Choose “A set width” and type 512. SVG scales without going blurry.'),
        ('“The logo needs a white box for print.”', tile('white', 'background', '#17c3a2'), 'Print and email', 'Tick Fill with white, or choose JPG, which always has a background.'),
    ],
    'table': {
        'title': 'SVG or PNG?',
        'cols': ['', 'SVG', 'PNG'],
        'rows': [
            ('Made of', 'Shapes and paths (vector)', 'Pixels (raster)'),
            ('Scaling', 'Sharp at any size', 'Blurry if made bigger'),
            ('Best for', 'Logos, icons, simple drawings', 'Screenshots, photos with see-through parts'),
            ('Supported', 'Browsers and design tools', 'Almost everywhere'),
        ],
        'note': '2× means twice the drawn size, which looks sharp on high-density phone and laptop screens.',
    },
    'example': {
        'title': 'Choosing a size',
        'paras': [
            'An icon is drawn 120 × 120 in its SVG. At 1× the PNG is 120 px; on a phone screen with 3× density it would look soft.',
            'At 4× the PNG is 480 × 480, sharp on any screen, and you can scale it down in your page.',
        ],
        'math': '<p><span>120 px at 1×</span><b>120 × 120</b></p><p><span>At 4×</span><b>480 × 480</b></p>',
    },
    'mistakes': [
        ('Fonts that are not embedded', 'If the SVG uses a font your device does not have, the text changes. Turn text into outlines in your design tool first.'),
        ('External images inside the SVG', 'Images linked from other sites may not draw. Embed them in the SVG.'),
        ('Converting at 1× for print', 'Print needs more pixels. Use 4× or a large width.'),
    ],
    'faq': [
        ('How do I convert SVG to PNG?', 'Drop the SVG, pick PNG and the size, and download.'),
        ('Will the PNG have a see-through background?', 'Yes, unless you tick Fill or choose JPG.'),
        ('Can I convert many SVGs at once?', 'Yes. They download together as a ZIP.'),
        ('Is my file uploaded?', 'No. It is drawn in your browser.'),
        ('How big can the PNG be?', 'Up to about 16,000 px on a side, depending on your device’s memory.'),
        ('Can I paste SVG code from Figma?', 'Yes. Copy as SVG in Figma and paste it in the box.'),
    ],
    'related': ['image-converter', 'favicon-generator', 'image-resizer', 'color-converter'],
}
