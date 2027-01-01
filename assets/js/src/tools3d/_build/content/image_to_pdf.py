from content._art import tile, icon_svg, step_table
from content._img import drop, safe


def panel(t):
    return f'''
        <div class="t3-calc" data-i2p>
          {drop('Drop images, or click to choose', 'JPG, PNG, WebP. One page per image, in this order.', 'image/*')}
          <ul class="t3-files" data-list></ul>
          <div class="t3-opts">
            <label class="t3-opt">Page size<select class="t3-input" data-page><option value="a4">A4</option><option value="letter">US Letter</option><option value="legal">US Legal</option><option value="fit">Same as the image</option></select></label>
            <label class="t3-opt">Orientation<select class="t3-input" data-orient><option value="auto">Match each image</option><option value="port">Portrait</option><option value="land">Landscape</option></select></label>
            <label class="t3-opt">Margin<select class="t3-input" data-margin><option value="0">None</option><option value="18">Small</option><option value="36" selected>Normal</option><option value="60">Large</option></select></label>
            <label class="t3-opt">File name<input class="t3-input" data-name value="images"></label>
          </div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-go disabled>Make PDF</button>{safe()}</div>
          <p class="t3-hint" data-result></p>
        </div>'''


TOOL = {
    'slug': 'image-to-pdf',
    'name': 'JPG to PDF (Images to PDF)',
    'title': 'JPG to PDF Converter: Turn Images into One PDF, A4 or Letter, No Upload',
    'desc': 'Turn JPG, PNG or WebP images into one PDF, one image per page, on A4, Letter, Legal or the image’s own size, with margins and orientation, in the order you choose.',
    'eyebrow': 'PDF · Images · Nothing uploaded',
    'h1': ('JPG', 'TO PDF'),
    'lead': 'Drop your photos or scans, put them in order and press the button. Each image becomes a page, and the 3D paper stacks come together into one PDF.',
    'badges': ['A4, Letter, fit', 'Set the order', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>JPG</b><i>→</i><b class="is-on">PDF</b></span>',
    'glow': 'rgba(255, 79, 123, .26)',
    'stage_label': 'Each image is a sheet of paper; the sheets fly together into one stack with a clip.',
    'icon': icon_svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3-3-9 9"/>'),
    'card': 'Turn photos and scans into one PDF, one image per page, on A4 or Letter.',
    'tag': 'PDF',
    'category': 'BusinessApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>scan-1.jpg…</b><small>5 images</small></div>', 'Drop your images.'),
        ('<div class="m-table"><p><span>1.</span><b>scan-1.jpg</b></p><p><span>2.</span><b>scan-2.jpg</b></p></div>', 'Move them into order; pick A4 or Letter.'),
        (step_table([('Pages', '5'), ('File', 'images.pdf')]), 'Press Make PDF and it downloads.'),
    ],
    'uses': [
        ('“The form wants my documents as one PDF.”', tile('5 photos', '→ 1 PDF', '#ff4f7b'), 'Applications', 'Photograph each page with your phone, drop them in order, and send one PDF.'),
        ('“Send the receipts to accounts.”', tile('A4', 'receipts', '#2f5bff'), 'Expenses', 'A4 with a normal margin keeps small receipts readable and printable.'),
        ('“Make a simple photo book.”', tile('fit', 'photo size', '#17c3a2'), 'Portfolios', 'Choose “Same as the image” so each page is exactly the photo, with no white border.'),
    ],
    'table': {
        'title': 'Page sizes',
        'cols': ['Size', 'mm', 'Used in'],
        'rows': [
            ('A4', '210 × 297', 'Bangladesh, Europe, most of the world'),
            ('US Letter', '216 × 279', 'USA, Canada'),
            ('US Legal', '216 × 356', 'US legal documents'),
            ('Same as image', 'varies', 'Photos and slides, no border'),
        ],
        'note': 'Images are scaled to fit inside the margins without stretching.',
    },
    'example': {
        'title': 'A landscape photo on A4',
        'paras': [
            'A 4000 × 3000 photo is wider than tall. With orientation on “Match each image” its page turns landscape: 297 × 210 mm.',
            'With a normal margin it is scaled to fill the page width inside the margins, keeping its shape.',
        ],
        'math': '<p><span>4000 × 3000</span><b>landscape</b></p><p><span>A4 landscape</span><b>297 × 210 mm</b></p>',
    },
    'mistakes': [
        ('Dark, tilted phone photos', 'Take document photos in good light and straight on, or the PDF will be hard to read.'),
        ('Huge files', 'Phone photos can make a big PDF. Resize them first with the image resizer if the form has a size limit.'),
        ('Wrong order', 'Check the numbers in the list before making the PDF; use the arrows to move images.'),
    ],
    'faq': [
        ('How do I convert JPG to PDF?', 'Drop the images, set the order and page size, and press Make PDF.'),
        ('Can I put several images in one PDF?', 'Yes. Each image becomes its own page.'),
        ('Are my images uploaded?', 'No. The PDF is made in your browser.'),
        ('Does it reduce quality?', 'JPG images go in as they are. Other formats are turned into PNG first, without loss.'),
        ('Can I add more pages to an existing PDF?', 'Use Merge PDF, which takes PDFs and images together.'),
        ('Is there a limit?', 'Only your device’s memory.'),
    ],
    'related': ['merge-pdf', 'split-pdf', 'image-resizer', 'pdf-to-jpg'],
}
