from content._art import tile, icon_svg, step_table, step_drop, step_text
from content._img import drop, safe


def panel(t):
    pos = [('tl', 'Top left'), ('tc', 'Top centre'), ('tr', 'Top right'), ('bl', 'Bottom left'), ('bc', 'Bottom centre'), ('br', 'Bottom right')]
    grid = ''.join(f'<button type="button" data-pos="{p}" aria-label="{n}" aria-pressed="{"true" if p == "bc" else "false"}"></button>' for p, n in pos)
    return f'''
        <div class="t3-calc" data-pn>
          {drop('Drop a PDF, or click to choose', 'One PDF file.', 'application/pdf,.pdf', False)}
          <p class="t3-hint" data-name>No file yet</p>
          <div class="t3-pn-grid">
            <div><p class="t3-sub" style="margin-top:0">Position</p><div class="t3-posgrid t3-posgrid--6">{grid}</div></div>
            <div class="t3-opts" style="margin-top:0">
              <label class="t3-opt">Style<select class="t3-input" data-style><option value="n">1</option><option value="page">Page 1</option><option value="of">Page 1 of 12</option><option value="slash">1 / 12</option><option value="dash">- 1 -</option></select></label>
              <label class="t3-opt">Start at<input type="number" class="t3-input" data-start value="1" min="0"></label>
              <label class="t3-opt">Skip first pages<input type="number" class="t3-input" data-skip value="0" min="0"></label>
              <label class="t3-opt">Text size<input type="number" class="t3-input" data-size value="11" min="6" max="40"></label>
              <label class="t3-opt">Margin (pt)<input type="number" class="t3-input" data-margin value="28" min="4" max="120"></label>
            </div>
          </div>
          <p class="t3-sub">Preview of the first numbered page</p>
          <canvas class="t3-wmprev t3-pnprev" data-preview></canvas>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-go disabled>Add numbers and download</button>{safe()}</div>
        </div>'''


TOOL = {
    'slug': 'pdf-page-numbers',
    'name': 'Add Page Numbers to PDF',
    'title': 'Add Page Numbers to PDF: Position, Style, Start Number, Skip the Cover',
    'desc': 'Add page numbers to a PDF: choose the corner or centre, styles like “Page 1 of 12”, the starting number and the text size, and skip the cover pages. Nothing is uploaded.',
    'eyebrow': 'PDF · Page numbers · Nothing uploaded',
    'h1': ('PAGE', 'NUMBERS'),
    'lead': 'Pick where the numbers go and how they look, check the preview and download. The 3D stack shows your PDF, one sheet per page.',
    'badges': ['6 positions, 5 styles', 'Skip the cover', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>PDF</b><i>→</i><b class="is-on">1 / 12</b></span>',
    'glow': 'rgba(255, 79, 123, .26)',
    'stage_label': 'Your PDF as a stack of paper, one sheet for each page, with the number of pages on its label.',
    'icon': icon_svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M10 18h4"/><path d="M12 16v4"/>'),
    'card': 'Number PDF pages, choose the position and style, and skip the cover.',
    'tag': 'PDF',
    'category': 'BusinessApplication',
    'panel': panel,
    'steps': [
        (step_drop('thesis.pdf', '64 pages'), 'Drop a PDF.'),
        (step_text(['Bottom centre', 'Page 1 of 62']), 'Choose the position and style; skip the cover if you need.'),
        (step_table([('Numbered', '62 pages'), ('File', 'thesis-numbered.pdf')]), 'Download the numbered PDF.'),
    ],
    'uses': [
        ('“My thesis needs page numbers, but not on the cover.”', tile('skip 2', 'cover + title', '#2f5bff'), 'Theses and reports', 'Set Skip first pages to 2 and Start at 1, so numbering starts on the first real page.'),
        ('“The printout got shuffled.”', tile('1 / 40', 'print', '#ff4f7b'), 'Printed documents', 'Numbers like 1 / 40 make it easy to put loose sheets back in order.'),
        ('“Reference pages in a meeting.”', tile('p. 12', 'meetings', '#17c3a2'), 'Contracts and packs', 'Everyone can say “page 12” and find the same page.'),
    ],
    'table': {
        'title': 'Styles',
        'cols': ['Style', 'Looks like'],
        'rows': [
            ('Number', '7'),
            ('Page', 'Page 7'),
            ('Page of total', 'Page 7 of 12'),
            ('Slash', '7 / 12'),
            ('Dashes', '- 7 -'),
        ],
        'note': 'The total counts only numbered pages, so skipped cover pages are not included.',
    },
    'example': {
        'title': 'Skipping a cover and contents',
        'paras': [
            'A 64-page thesis has a cover and a contents page. Skip first pages: 2, Start at: 1.',
            'Page 3 of the file shows “1”, and the last page shows “62”.',
        ],
        'math': '<p><span>64 − 2 skipped</span><b>62 numbered</b></p><p><span>File page 3</span><b>shows 1</b></p>',
    },
    'mistakes': [
        ('Numbers on top of footers', 'If your pages already have a footer, put the numbers at the top or raise the margin.'),
        ('Too small to print', 'Keep the size at 10–12 pt for print.'),
        ('Numbering a locked PDF', 'Password-protected PDFs cannot be changed. Remove the password first.'),
    ],
    'faq': [
        ('How do I add page numbers to a PDF?', 'Drop it, choose the position and style, and download.'),
        ('Can I skip the first page?', 'Yes. Set Skip first pages.'),
        ('Can I start at a number other than 1?', 'Yes. Set Start at.'),
        ('Is my PDF uploaded?', 'No. Numbers are added in your browser.'),
        ('Which font is used?', 'Helvetica, which is built into every PDF reader.'),
        ('Can I use Bangla numerals?', 'Not yet: the built-in PDF fonts only have Latin numerals.'),
    ],
    'related': ['organize-pdf', 'merge-pdf', 'split-pdf', 'image-to-pdf'],
}
