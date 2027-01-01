from content._art import tile, icon_svg, step_table, step_drop, step_text
from content._img import drop, safe


def panel(t):
    modes = [('ranges', 'By page ranges'), ('each', 'Every page'), ('pick', 'Pick pages')]
    seg = ''.join(f'<button type="button" data-mode="{k}" aria-pressed="{"true" if k == "ranges" else "false"}">{n}</button>' for k, n in modes)
    return f'''
        <div class="t3-calc" data-split>
          {drop('Drop a PDF, or click to choose', 'One PDF file.', 'application/pdf,.pdf', False)}
          <p class="t3-hint" data-name>No file yet</p>
          <div class="t3-seg" role="group" aria-label="How to split">{seg}</div>
          <label class="t3-opt t3-split-ranges" style="margin-top:14px">Page ranges (each range becomes one PDF)<input class="t3-input" data-ranges value="1-2, 3-5" spellcheck="false" placeholder="1-3, 4, 5-8"></label>
          <p class="t3-hint" data-plan></p>
          <div class="t3-pages" data-pages aria-label="Pages"></div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-go disabled>Split PDF</button>{safe()}</div>
        </div>'''


TOOL = {
    'slug': 'split-pdf',
    'name': 'Split PDF',
    'title': 'Split PDF Online: By Page Ranges, Every Page, or Pick Pages, No Upload',
    'desc': 'Split a PDF into several files by page ranges like 1-3, 4-8, into one file per page, or pull out just the pages you pick. Page pictures help you choose. Nothing is uploaded.',
    'eyebrow': 'PDF · Split · Nothing uploaded',
    'h1': ('SPLIT', 'PDF'),
    'lead': 'Drop a PDF, type the ranges or tap the pages you want, and download. The 3D stack of paper splits into the new files as you type.',
    'badges': ['Ranges or single pages', 'Page pictures', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>PDF</b><i>→</i><b class="is-on">1 · 2 · 3</b></span>',
    'glow': 'rgba(255, 79, 123, .26)',
    'stage_label': 'Your PDF as a stack of paper that splits into one stack for each new file.',
    'icon': icon_svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M4 13h16" stroke-dasharray="2 2"/>'),
    'card': 'Split a PDF by page ranges, into single pages, or pull out the pages you pick.',
    'tag': 'PDF',
    'category': 'BusinessApplication',
    'panel': panel,
    'steps': [
        (step_drop('report.pdf', '24 pages'), 'Drop a PDF.'),
        (step_text(['1-3, 4-10, 11-24']), 'Type the ranges, or tap the pages you want.'),
        (step_table([('Files', '3 (ZIP)'), ('Pages', '3 · 7 · 14')]), 'Press Split PDF.'),
    ],
    'uses': [
        ('“The form wants only page 3 of my certificate.”', tile('p. 3', 'one page', '#ff4f7b'), 'Send one page', 'Pick the page, or type 3, and send just that page.'),
        ('“Each chapter should be its own file.”', tile('1-12', '13-30', '#2f5bff'), 'Chapters', 'Type each chapter’s pages as a range, separated by commas, and get one PDF per chapter.'),
        ('“The scan has 40 invoices in one file.”', tile('× 40', 'every page', '#17c3a2'), 'Batch scans', 'Choose Every page to get 40 single-page PDFs in a ZIP.'),
    ],
    'table': {
        'title': 'How to write ranges',
        'cols': ['You type', 'You get'],
        'rows': [
            ('1-3', 'One PDF with pages 1, 2, 3'),
            ('1-3, 4-6', 'Two PDFs'),
            ('5', 'One PDF with page 5'),
            ('8-', 'Page 8 to the end'),
            ('1-2, 2-3', 'Pages can appear in more than one file'),
        ],
        'note': 'Pick pages puts all the pages you tap into one new PDF, in page order.',
    },
    'example': {
        'title': 'Splitting a 24-page report',
        'paras': [
            'Typing 1-3, 4-10, 11- makes three PDFs: the summary (3 pages), the main part (7 pages) and the appendix (14 pages).',
            'The original file is not changed; you download new files.',
        ],
        'math': '<p><span>1-3 · 4-10 · 11-</span><b>3 files</b></p><p><span>Pages</span><b>3 + 7 + 14 = 24</b></p>',
    },
    'mistakes': [
        ('Password-protected PDFs', 'Locked PDFs cannot be split. Open it with the password and save a copy without one first.'),
        ('Counting printed page numbers', 'Ranges use the PDF’s own page order, starting at 1, not the numbers printed on the pages.'),
        ('Expecting smaller pages to be lighter', 'Fonts and images shared across pages may be copied into each new file, so files do not shrink evenly.'),
    ],
    'faq': [
        ('How do I split a PDF?', 'Drop it, type the page ranges or tap the pages, and press Split PDF.'),
        ('Can I get every page as its own PDF?', 'Yes. Choose Every page.'),
        ('Is my PDF uploaded?', 'No. It is split in your browser.'),
        ('Does splitting change quality?', 'No. Pages are copied as they are.'),
        ('How do I join them again?', 'Use Merge PDF.'),
        ('Is there a page limit?', 'Only your device’s memory.'),
    ],
    'related': ['merge-pdf', 'organize-pdf', 'pdf-to-jpg', 'image-to-pdf'],
}
