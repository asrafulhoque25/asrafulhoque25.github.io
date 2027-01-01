from content._art import tile, icon_svg, step_table, step_drop, step_text
from content._img import drop, safe


def panel(t):
    return f'''
        <div class="t3-calc" data-org>
          {drop('Drop a PDF, or click to choose', 'One PDF file.', 'application/pdf,.pdf', False)}
          <div class="t3-row t3-rs-bar"><p class="t3-summary" data-name>No file yet</p><span class="t3-mp-tools"><button type="button" class="t3-link" data-reverse>Reverse</button> · <button type="button" class="t3-link" data-reset>Reset</button></span></div>
          <p class="t3-hint">Drag the pages to change the order, or use ‹ and › on each page. ⟲ ⟳ turn a page and × removes it.</p>
          <div class="t3-pages t3-pages--org" data-pages aria-label="Pages, in their new order"></div>
          <p class="t3-hint" data-info></p>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-go disabled>Save PDF</button>{safe()}</div>
        </div>'''


TOOL = {
    'slug': 'organize-pdf',
    'name': 'Organize PDF Pages',
    'title': 'Organize PDF Pages: Reorder, Rotate and Delete Pages Online, No Upload',
    'desc': 'Drag PDF pages into a new order, rotate sideways pages, delete pages you don’t need, and save a new PDF. Page pictures make it easy. Nothing is uploaded.',
    'eyebrow': 'PDF · Reorder · Nothing uploaded',
    'h1': ('ORGANIZE', 'PDF'),
    'lead': 'See every page, drag them into order, turn the sideways ones and remove the extras. The 3D stack follows your changes.',
    'badges': ['Drag to reorder', 'Rotate and delete', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>3 1 2</b><i>→</i><b class="is-on">1 2 3</b></span>',
    'glow': 'rgba(255, 79, 123, .26)',
    'stage_label': 'Your pages as a stack of paper in the new order, with turned and removed pages shown.',
    'icon': icon_svg('<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="9" rx="1"/><rect x="3" y="15" width="7" height="6" rx="1"/><rect x="14" y="15" width="7" height="6" rx="1"/>'),
    'card': 'Reorder, rotate and delete PDF pages, with page pictures.',
    'tag': 'PDF',
    'category': 'BusinessApplication',
    'panel': panel,
    'steps': [
        (step_drop('scan.pdf', '8 pages'), 'Drop a PDF.'),
        (step_text(['Drag p. 6 → first', '⟳ p. 3']), 'Drag pages, turn them, or remove them.'),
        (step_table([('Pages', '7'), ('File', 'scan-organized.pdf')]), 'Press Save PDF.'),
    ],
    'uses': [
        ('“The scanner mixed up the page order.”', tile('1 2 3', 'order', '#2f5bff'), 'Fix scans', 'Drag the pages into the right order, or press Reverse if the whole stack came out backwards.'),
        ('“Two pages are sideways.”', tile('⟳', 'rotate', '#ff4f7b'), 'Sideways pages', 'Turn just those pages, and the rest stay as they are.'),
        ('“Remove the blank pages before sending.”', tile('✕', 'blank pages', '#17c3a2'), 'Clean up', 'Remove blank and unneeded pages so the file is shorter and looks finished.'),
    ],
    'table': {
        'title': 'What you can do',
        'cols': ['Action', 'How'],
        'rows': [
            ('Move a page', 'Drag it, or use ‹ and › on the page'),
            ('Turn a page', 'The ⟲ and ⟳ buttons on the page (90° each)'),
            ('Remove a page', 'The × button on the page'),
            ('Reverse all', 'Reverse, above the pages'),
            ('Start over', 'Reset'),
        ],
        'note': 'Pages are copied as they are, so text stays sharp and searchable.',
    },
    'example': {
        'title': 'Tidying an 8-page scan',
        'paras': [
            'Page 6 should come first, page 3 is sideways and page 8 is blank.',
            'Drag page 6 to the start, turn page 3 once, remove page 8, and save a 7-page PDF.',
        ],
        'math': '<p><span>Before</span><b>8 pages</b></p><p><span>After</span><b>7 pages</b></p>',
    },
    'mistakes': [
        ('Locked PDFs', 'Password-protected PDFs cannot be changed. Save a copy without the password first.'),
        ('Deleting by accident', 'Press Reset to bring every page back, then make your changes again.'),
        ('Forgetting to save', 'Nothing changes in your file until you press Save PDF and keep the new file.'),
    ],
    'faq': [
        ('How do I change the order of PDF pages?', 'Drop the PDF, drag the pages into order, and press Save PDF.'),
        ('Can I rotate only one page?', 'Yes. Use the buttons on that page.'),
        ('Can I delete pages?', 'Yes. Press × on the page.'),
        ('Is my PDF uploaded?', 'No. It all happens in your browser.'),
        ('Will links and text stay?', 'Text and images stay. Some links inside the PDF may not survive reordering.'),
        ('Can I add pages from another PDF?', 'Use Merge PDF first, then organize the result here.'),
    ],
    'related': ['merge-pdf', 'split-pdf', 'pdf-page-numbers', 'pdf-to-jpg'],
}
