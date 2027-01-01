from content._art import svg_box, _label

UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>'


def panel(t):
    return f'''
        <div class="t3-calc t3-mp" data-mp>
          <label class="t3-drop"><input type="file" data-file accept="application/pdf,.pdf,image/jpeg,image/png,image/webp" multiple aria-label="Choose PDF files or images to merge"><span class="t3-drop__icon">{UP}</span><b>Drop PDF files, or click to choose</b><small>Add two or more. JPG, PNG and WebP images become pages.</small></label>
          <div class="t3-row t3-rs-bar"><p class="t3-summary" data-summary></p><span class="t3-mp-tools"><button type="button" class="t3-link" data-sort>Sort A–Z</button> · <button type="button" class="t3-link" data-reverse>Reverse</button> · <button type="button" class="t3-link" data-clear>Clear</button></span></div>
          <ul class="t3-files" data-list aria-label="Files, in the order they will be merged"></ul>
          <p class="t3-hint t3-mp-hint">Drag the rows, or use the arrows, to set the order. The first file comes first in the PDF.</p>
          <div class="t3-opts">
            <label class="t3-opt">File name<span class="t3-suffix"><input class="t3-input" data-name value="merged" spellcheck="false" aria-label="Name of the merged file"><b>.pdf</b></span></label>
            <label class="t3-opt t3-mp-img">Image pages<select class="t3-input" data-imgsize><option value="a4">On A4, with a margin</option><option value="image">Same size as the image</option></select></label>
          </div>
          <div class="t3-row"><button type="button" class="t3-btn t3-btn--accent t3-btn--big" data-merge disabled>Merge PDF</button><span class="t3-safe">Your files never leave this device.</span></div>
          <div class="t3-answer t3-mp-done" data-result hidden><p data-result-text></p><button type="button" class="t3-btn" data-again>Download again</button></div>
        </div>'''


apply = svg_box('<rect x="22" y="18" width="70" height="92" rx="6" fill="#d9d6cf"/><rect x="30" y="26" width="70" height="92" rx="6" fill="#f4f2ee"/><rect x="30" y="26" width="70" height="14" rx="6" fill="#4d6bff"/><rect x="38" y="50" width="50" height="6" rx="3" fill="#c9ccd6"/><rect x="38" y="62" width="40" height="6" rx="3" fill="#c9ccd6"/><rect x="38" y="84" width="30" height="24" rx="3" fill="#ffd29a"/>' + _label(64, 140, 'CV + letters', 11, '#c9ccd6'))
bills = svg_box('<rect x="16" y="30" width="60" height="80" rx="6" fill="#f4f2ee" transform="rotate(-8 46 70)"/><rect x="44" y="28" width="60" height="80" rx="6" fill="#f4f2ee" transform="rotate(7 74 68)"/><rect x="52" y="40" width="40" height="6" rx="3" fill="#ff4f7b" transform="rotate(7 74 68)"/><rect x="52" y="54" width="30" height="5" rx="2.5" fill="#c9ccd6" transform="rotate(7 74 68)"/>' + _label(60, 138, '12 receipts', 11, '#c9ccd6'))
scan = svg_box('<rect x="30" y="14" width="60" height="110" rx="12" fill="#1a1c24"/><rect x="36" y="26" width="48" height="66" rx="4" fill="#f4f2ee"/><rect x="42" y="34" width="36" height="5" rx="2.5" fill="#c9ccd6"/><rect x="42" y="44" width="30" height="5" rx="2.5" fill="#c9ccd6"/><rect x="42" y="54" width="34" height="5" rx="2.5" fill="#c9ccd6"/><circle cx="60" cy="108" r="8" fill="#4d6bff"/>')

TOOL = {
    'slug': 'merge-pdf',
    'name': 'Merge PDF',
    'title': 'Merge PDF Files Online Free: Combine PDFs and Images, Pick Pages, No Upload',
    'desc': 'Combine PDF files into one in the order you want. Pick pages from each file, add JPG or PNG images as pages, and download. Files stay on your device.',
    'eyebrow': 'PDF · Free · Nothing uploaded',
    'h1': ('MERGE', 'PDF'),
    'lead': 'Drop in your PDFs, drag them into order, and pick the pages you need. The 3D stacks of paper fly together into one document.',
    'badges': ['Pick pages', 'Images as pages', 'Nothing uploaded'],
    'hero_icon': '<svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/></svg>',
    'glow': 'rgba(255, 79, 123, .26)',
    'stage_label': 'Each file is a stack of paper, one sheet for each page. The stacks fly together, in your order, into one stack with a clip on top.',
    'icon': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6"/><path d="M12 12v6"/></svg>',
    'card': 'Combine PDFs in any order, pick pages from each, and add images as pages. Files stay on your device.',
    'tag': 'PDF',
    'category': 'BusinessApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>cv.pdf, letter.pdf</b><small>2 files · 5 pages</small></div>', 'Drop two or more PDFs. Photos and scans can go in too.'),
        ('<div class="m-table"><p><span>1. letter.pdf</span><b>1</b></p><p><span>2. cv.pdf</span><b>1-3</b></p><p><span>3. id.jpg</span><b>1</b></p></div>', 'Drag them into order and type the pages you want from each.'),
        ('<div class="m-pair"><span class="m-box">3 files</span><span class="m-eq">→</span><span class="m-box m-box--on">1 PDF<small>5 pages</small></span></div>', 'Press Merge and the single PDF downloads.'),
    ],
    'uses': [
        ('“The job form takes one file only.”', apply, 'Job and visa applications', 'Put the cover letter, CV and certificates in one PDF, in the order the reader expects.'),
        ('“Finance wants all the receipts together.”', bills, 'Expense claims', 'Add PDF invoices and phone photos of receipts. Images become pages, so it all goes in one file.'),
        ('“I scanned each page as its own file.”', scan, 'Scanned documents', 'Join the scans into one document, then use Sort A–Z if the files are named page-1, page-2 and so on.'),
    ],
    'table': {
        'title': 'What comes across when you merge',
        'cols': ['Part of the PDF', 'Kept?', 'Notes'],
        'rows': [
            ('Pages, text, pictures', 'Yes', 'Exactly as they were, not re-compressed'),
            ('Links inside the pages', 'Usually', 'Links to websites keep working'),
            ('Bookmarks (outline)', 'No', 'The merged file has no bookmark list'),
            ('Fillable form fields', 'Not always', 'Fill in and save each form first'),
            ('Password-protected files', 'No', 'Unlock them first, then merge'),
            ('Digital signatures', 'No', 'Any change to a signed PDF breaks the signature'),
        ],
        'note': 'The merged file is usually about as big as all the files together, because the pages are copied as they are.',
    },
    'example': {
        'title': 'Picking pages with a page range',
        'paras': [
            'A 12-page report has the summary on pages 1 to 3 and a chart on page 7. You only need those.',
            'Type 1-3, 7 in its Pages box. That takes pages 1, 2, 3 and 7, in that order: 4 pages instead of 12. 10- would take page 10 to the end, and 5 on its own takes just page 5.',
        ],
        'math': '<p><span>1-3</span><b>pages 1, 2, 3</b></p><p><span>7</span><b>page 7</b></p><p><span>Total</span><b>4 of 12</b></p>',
    },
    'mistakes': [
        ('Merging in the wrong order', 'Files go in the order you added them. Check the list before you merge, and drag rows to fix it.'),
        ('Adding a locked PDF', 'Password-protected PDFs may come out blank. Open the file, remove the password, save, then add it again.'),
        ('Merging signed documents', 'A merge changes the file, so a digital signature stops being valid. Send signed PDFs on their own.'),
    ],
    'faq': [
        ('How do I merge PDF files for free?', 'Drop the PDFs in, put them in order, and press Merge. There is no sign-up, no watermark and no limit on the number of files.'),
        ('Are my files uploaded?', 'No. The merge happens in your browser. The files never leave your device, which is why it also works for private documents.'),
        ('Can I choose which pages to include?', 'Yes. Type pages in each file’s Pages box, like 1-3, 5 or 10-. Leave it empty for all pages.'),
        ('Can I add JPG or PNG images?', 'Yes. Each image becomes one page, either on A4 with a margin or at the size of the image.'),
        ('Is there a file size limit?', 'Only your device’s memory. Very large files, hundreds of MB, may be slow on a phone.'),
        ('Will it reduce the quality?', 'No. Pages are copied exactly, without re-compressing pictures or text.'),
    ],
    'related': ['image-converter', 'image-resizer', 'word-counter', 'qr-code-generator'],
}
