from content._art import tile, icon_svg, step_table, step_text
from content._img import drop


def panel(t):
    return '''
        <div class="t3-calc t3-legacy" id="csv-app">
          <div id="csv-start">
            <div class="t3-drop" id="csv-drop" role="button" tabindex="0" aria-label="Choose a product CSV file to check"><span class="t3-drop__icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg></span><strong>Drop your product CSV here</strong><span>or click to choose a file · up to 20 MB</span><input type="file" id="csv-file" accept=".csv,text/csv" tabindex="-1" hidden></div>
            <div class="t3-row"><button type="button" class="t3-btn t3-btn--ghost" id="csv-sample">No file handy? Try a sample with mistakes</button><span class="t3-safe">Your file is checked on your device.</span></div>
          </div>
          <div id="csv-out" aria-live="polite"></div>
        </div>'''


TOOL = {
    'slug': 'shopify-csv-checker',
    'name': 'Shopify Product CSV Checker',
    'title': 'Free Shopify Product CSV Checker | Find Import Errors Before You Upload',
    'desc': 'Check a Shopify product CSV before you import it: old and new column names, handles, variants, prices, stock, Excel damage like 8.9E+12 SKUs, image links and SEO limits, with the line number of every problem. Nothing is uploaded.',
    'eyebrow': 'E-commerce · Shopify · Nothing uploaded',
    'h1': ('SHOPIFY', 'CSV CHECK'),
    'lead': 'Drop your product file and get every problem with its line and column before Shopify rejects it or imports it wrong. On the 3D sheet each issue is a strip: red for errors, amber for warnings.',
    'badges': ['Old and new formats', 'Line-by-line report', 'Nothing uploaded'],
    'hero_icon': '<span class="t3-conv"><b>.csv</b><i>→</i><b class="is-on">✓</b></span>',
    'glow': 'rgba(149, 191, 71, .26)',
    'stage_label': 'Your CSV check as strips on a sheet: a summary line on top, errors in red and warnings in amber, with the line and column of each.',
    'icon': icon_svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="m9 15 2 2 4-4"/>'),
    'card': 'Find the mistakes in a product CSV before Shopify imports it: prices, handles, variants, image links and Excel damage.',
    'tag': 'E-commerce',
    'category': 'BusinessApplication',
    'panel': panel,
    'legacy_js': ['/assets/js/tools/csv-checker.js?v=20261230a'],
    'private': 'Your file is read and checked in your browser. It is never uploaded, so supplier prices and stock stay private.',
    'steps': [
        ('<div class="m-drop"><span class="m-drop__icon">↑</span><b>products.csv</b><small>1,240 rows</small></div>', 'Drop your product CSV.'),
        (step_table([('Errors', '3'), ('Warnings', '7')]), 'Read the problems, with line numbers.'),
        (step_text(['Fix · import 3 products · check']), 'Fix them, test a few, then import the rest.'),
    ],
    'uses': [
        ('“Half my variants didn’t import.”', tile('Opt1', 'variants', '#ff4f7b'), 'Variants', 'Rows of one product must sit together with the same handle, and each variant needs a unique option value. The check finds the rows that break this.'),
        ('“The SKUs turned into 8.9E+12.”', tile('E+12', 'Excel', '#ffb01f', '#1a1c24'), 'Excel damage', 'Excel turns long numbers into scientific notation. The check spots them so you can format the column as text and export again.'),
        ('“The supplier’s image links don’t show.”', tile('img', 'links', '#2f5bff'), 'Images', 'Google Drive and Dropbox share links open a page, not the picture. The check flags them and http links.'),
    ],
    'table': {
        'title': 'Old and new column names',
        'cols': ['Old export', 'Current template'],
        'rows': [
            ('Handle', 'URL handle'),
            ('Body (HTML)', 'Description'),
            ('Variant Price', 'Price'),
            ('Variant Compare At Price', 'Compare-at price'),
            ('Variant SKU', 'SKU'),
            ('Variant Inventory Qty', 'Inventory quantity'),
            ('Image Src', 'Product image URL'),
            ('Published', 'Published on online store'),
        ],
        'note': 'Shopify reads both, but not a mix of the two in one file. The checker warns you when a file mixes them.',
    },
    'example': {
        'title': 'A typical supplier file',
        'paras': [
            'A 1,240-row file had prices like “৳2,450”, two products sharing the handle “linen-shirt”, and barcodes shown as 8.90123E+12.',
            'The check listed each with its line number: 3 errors to fix before importing and 7 warnings to look at.',
        ],
        'math': '<p><span>Errors</span><b>3 · block the import</b></p><p><span>Warnings</span><b>7 · worth a look</b></p>',
    },
    'mistakes': [
        ('Saving as plain CSV from Excel', 'Choose CSV UTF-8, or letters like é and ৳ break.'),
        ('Importing everything at once', 'Import two or three products first and check them in the admin and on the storefront.'),
        ('Symbols in prices', 'Prices are numbers only: 2450, not ৳2,450.'),
    ],
    'faq': [
        ('Is my product file uploaded anywhere?', 'No. It is read and checked in your own browser. Nothing is sent to a server.'),
        ('Does a clean result guarantee the import will work?', 'It catches the most common problems, but Shopify has the final say. Always import a few products first.'),
        ('Does it work with the old Shopify CSV format?', 'Yes. It understands the older headers and the current ones, and warns when a file mixes the two.'),
        ('Can it fix my file automatically?', 'Not yet. It tells you exactly which line and column to fix. For a big catalogue, I can do the upload for you.'),
        ('How big a file can it check?', 'Up to 20 MB, which is tens of thousands of rows; the check takes a second or two.'),
        ('Can I download the report?', 'Yes. Download report (CSV) lists every issue with its line and column.'),
    ],
    'related': ['shopify-speed-checker', 'profit-margin-calculator', 'csv-to-json', 'website-cost-calculator'],
}
