from content._art import tile, icon_svg, step_table, step_drop, step_text
from content._img import drop, safe


def panel(t):
    fmts = [('jpg', 'JPG'), ('png', 'PNG'), ('webp', 'WebP')]
    seg = ''.join(f'<button type="button" data-to="{k}" aria-pressed="{"true" if k == "jpg" else "false"}">{n}</button>' for k, n in fmts)
    return f'''
        <div class="t3-calc" data-p2j>
          {drop('Drop a PDF, or click to choose', 'One PDF file. Every page becomes an image.', 'application/pdf,.pdf', False)}
          <p class="t3-hint" data-name>No file yet</p>
          <div class="t3-seg" role="group" aria-label="Save pages as">{seg}</div>
          <div class="t3-opts">
            <label class="t3-opt">Sharpness<select class="t3-input" data-dpi><option value="72">72 dpi (screen, small)</option><option value="150" selected>150 dpi (good)</option><option value="300">300 dpi (print)</option></select></label>
            <label class="t3-opt t3-p2j-q">Quality<span class="t3-range"><input type="range" min="50" max="100" value="88" data-q><output data-q-out>88</output></span></label>
          </div>
          <p class="t3-hint" data-progress></p>
          <ul class="t3-files t3-p2j-list" data-list></ul>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-all disabled>Download all (ZIP)</button>{safe()}</div>
        </div>'''


TOOL = {
    'slug': 'pdf-to-jpg',
    'name': 'PDF to JPG',
    'title': 'PDF to JPG Converter: Every Page as a JPG, PNG or WebP Image, up to 300 dpi',
    'desc': 'Turn each page of a PDF into a JPG, PNG or WebP image at 72, 150 or 300 dpi. Download single pages or all of them as a ZIP. Nothing is uploaded.',
    'eyebrow': 'PDF · Images · Nothing uploaded',
    'h1': ('PDF', 'TO JPG'),
    'lead': 'Drop a PDF and every page turns into a picture you can post, send or put in slides. The pages pass through the 3D ring and come out as images.',
    'badges': ['JPG, PNG, WebP', 'Up to 300 dpi', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>PDF</b><i>→</i><b class="is-on">JPG</b></span>',
    'glow': 'rgba(230, 51, 41, .26)',
    'stage_label': 'Your PDF pages float through a glowing ring and come out as images, with their file sizes.',
    'icon': icon_svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><circle cx="10" cy="13" r="1.5"/><path d="m20 17-3-3-6 6"/>'),
    'card': 'Turn every PDF page into a JPG, PNG or WebP image, up to 300 dpi.',
    'tag': 'PDF',
    'category': 'MultimediaApplication',
    'panel': panel,
    'steps': [
        (step_drop('brochure.pdf', '6 pages'), 'Drop a PDF.'),
        (step_text(['JPG · 150 dpi']), 'Pick the format and sharpness.'),
        (step_table([('Images', '6'), ('File', 'brochure-jpg.zip')]), 'Download one page or all of them.'),
    ],
    'uses': [
        ('“Post the flyer on Facebook.”', tile('JPG', 'social post', '#e63329'), 'Social media', 'Social sites do not show PDFs in the feed. Turn the page into a JPG at 150 dpi.'),
        ('“Put a page of the report in my slides.”', tile('PNG', 'slides', '#2f5bff'), 'Slides and documents', 'Choose PNG to keep charts and text crisp.'),
        ('“Send the certificate on WhatsApp.”', tile('p. 1', 'one image', '#17c3a2'), 'Messaging', 'Download just the page you need; images open faster on phones than PDFs.'),
    ],
    'table': {
        'title': 'Which sharpness?',
        'cols': ['dpi', 'A4 page becomes', 'Good for'],
        'rows': [
            ('72', '595 × 842 px', 'Quick previews, small messages'),
            ('150', '1240 × 1754 px', 'Screens, social posts, slides'),
            ('300', '2480 × 3508 px', 'Printing, zooming into detail'),
        ],
        'note': 'dpi here means how many pixels go in each inch of the page; PDF pages are measured in inches (A4 is 8.27 × 11.69 in).',
    },
    'example': {
        'title': 'An A4 page at 150 dpi',
        'paras': [
            'A4 is 8.27 inches wide and 11.69 inches tall.',
            'At 150 dpi the image is 8.27 × 150 ≈ 1240 px wide and 11.69 × 150 ≈ 1754 px tall.',
        ],
        'math': '<p><span>8.27 in × 150</span><b>1240 px</b></p><p><span>11.69 in × 150</span><b>1754 px</b></p>',
    },
    'mistakes': [
        ('Using 300 dpi for everything', '300 dpi files are four times bigger than 150 dpi. Use it only for print.'),
        ('JPG for text-heavy pages', 'JPG can blur small text. Use PNG for pages with lots of text or charts.'),
        ('Locked PDFs', 'Password-protected PDFs cannot be opened here. Remove the password first.'),
    ],
    'faq': [
        ('How do I convert PDF to JPG?', 'Drop the PDF; every page becomes a JPG. Download one or all.'),
        ('Can I get PNG instead?', 'Yes. Pick PNG or WebP.'),
        ('Is my PDF uploaded?', 'No. Pages are drawn in your browser with pdf.js.'),
        ('How many pages can it do?', 'As many as your device’s memory allows. Big PDFs at 300 dpi take a while.'),
        ('Will fonts look right?', 'Yes. Fonts inside the PDF are used to draw the pages.'),
        ('How do I turn the images back into a PDF?', 'Use JPG to PDF.'),
    ],
    'related': ['image-to-pdf', 'split-pdf', 'image-converter', 'image-resizer'],
}
