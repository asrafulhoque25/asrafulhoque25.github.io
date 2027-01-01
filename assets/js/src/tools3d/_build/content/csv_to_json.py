from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn, check

CSV = 'name,city,age,member\nRahim,Dhaka,31,true\nKarima,"Chattogram, Agrabad",27,false\nArif,Sylhet,45,true'


def panel(t):
    return f'''
        <div class="t3-calc" data-csv>
          <div class="t3-seg" role="group" aria-label="Direction" style="margin-top:0"><button type="button" data-dir="csv2json" aria-pressed="true">CSV → JSON</button><button type="button" data-dir="json2csv" aria-pressed="false">JSON → CSV</button></div>
          <div class="t3-out" style="margin-top:14px"><div class="t3-outhead"><span data-in-label>CSV</span><label class="t3-link">Open a file<input type="file" data-file accept=".csv,.json,.txt" hidden></label></div><textarea id="cv-in" class="t3-area t3-code" rows="6" spellcheck="false">{CSV}</textarea></div>
          <div class="t3-row t3-csv-opts"><label class="t3-opt" style="min-width:160px">Delimiter<select class="t3-input" data-delim><option value="auto">Find it</option><option value=",">Comma</option><option value=";">Semicolon</option><option value="tab">Tab</option><option value="|">Pipe</option></select></label>{check('data-head', 'First row is the header', True)}{check('data-types', 'Numbers and true/false as values', True)}{check('data-min', 'One line')}</div>
          <p class="t3-err" data-err hidden></p>
          <p class="t3-stats-line" data-stats></p>
          <div class="t3-out"><label for="cv-out"><span data-out-label>JSON</span><span>{link_btn('data-copy', 'Copy')} · {link_btn('data-save', 'Download')}</span></label><textarea id="cv-out" class="t3-area t3-code" rows="8" readonly></textarea></div>
        </div>'''


TOOL = {
    'slug': 'csv-to-json',
    'name': 'CSV to JSON Converter',
    'title': 'CSV to JSON Converter (and JSON to CSV): Quotes, Delimiters and Headers',
    'desc': 'Convert CSV to JSON and JSON to CSV in your browser. Handles quoted fields, commas inside values, semicolon or tab delimiters, header rows and number types. Open a file or paste, then copy or download.',
    'eyebrow': 'Developer · Data · No sign-up',
    'h1': ('CSV', 'TO JSON'),
    'lead': 'Paste CSV or open a file and get clean JSON, or switch direction to turn JSON into CSV. Each row appears as a strip on the 3D sheet.',
    'badges': ['Both directions', 'Quoted fields', 'Files stay local'],
    'hero_icon': '<span class="t3-conv"><b>CSV</b><i>→</i><b class="is-on">{ }</b></span>',
    'glow': 'rgba(77, 107, 255, .26)',
    'stage_label': 'The rows of your data as strips on a sheet, with the header row in blue.',
    'icon': icon_svg('<path d="M4 4h16v16H4z"/><path d="M4 10h16M10 4v16"/>'),
    'card': 'Convert CSV to JSON and back, with quotes, delimiters and header rows handled.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>name,city,age</span><span>Rahim,Dhaka,31</span></div>', 'Paste CSV or open a .csv file.'),
        ('<div class="m-text"><span>[{"name":"Rahim",…}]</span></div>', 'Get JSON at once: one object per row, keys from the header.'),
        (step_table([('Rows', '3'), ('Columns', '4'), ('Delimiter', 'comma')]), 'Copy or download it, or switch to JSON → CSV.'),
    ],
    'uses': [
        ('“The API wants JSON but I have a spreadsheet.”', tile('.csv', '→ JSON', '#2f5bff'), 'Feeding an API', 'Save the sheet as CSV, open it here, and paste the JSON into your request.'),
        ('“The export uses semicolons.”', tile(';', 'delimiter', '#ffb01f', '#1a1c24'), 'European exports', 'Excel in some regions saves CSV with ; between values. “Find it” spots this on its own.'),
        ('“I need this JSON in Excel.”', tile('{ }', '→ CSV', '#17c3a2'), 'JSON to a spreadsheet', 'Switch to JSON → CSV, download, and open the file in Excel or Google Sheets.'),
    ],
    'table': {
        'title': 'How tricky CSV values are read',
        'cols': ['CSV', 'Value'],
        'rows': [
            ('"Chattogram, Agrabad"', 'Chattogram, Agrabad (the comma stays inside)'),
            ('"She said ""hi"""', 'She said "hi" (doubled quotes)'),
            ('31', '31 as a number (with number types on)'),
            ('true', 'true as a boolean (with number types on)'),
            ('007', '"007" kept as text, so the zeros stay'),
            ('(empty)', 'An empty string'),
        ],
        'note': 'Values with commas, quotes or line breaks must be wrapped in double quotes in CSV.',
    },
    'example': {
        'title': 'One row, two ways',
        'paras': [
            'The CSV row Karima,"Chattogram, Agrabad",27,false has four values, because the comma inside the quotes is part of the city.',
            'As JSON it becomes {"name": "Karima", "city": "Chattogram, Agrabad", "age": 27, "member": false}.',
        ],
        'math': '<p><span>Values</span><b>4</b></p><p><span>age</span><b>27 (number)</b></p><p><span>member</span><b>false (boolean)</b></p>',
    },
    'mistakes': [
        ('Splitting on every comma', 'Commas inside quotes are part of the value. A simple split breaks addresses and names.'),
        ('Losing leading zeros', 'Phone numbers and codes like 007 should stay text. This tool keeps them as text.'),
        ('Nested JSON into CSV', 'CSV is flat. Objects inside objects are written as JSON text in one cell.'),
    ],
    'faq': [
        ('How do I convert CSV to JSON?', 'Paste the CSV or open the file. The JSON appears at once; copy or download it.'),
        ('Does it handle commas inside values?', 'Yes, when the value is in double quotes, as CSV requires.'),
        ('Is my file uploaded?', 'No. Everything happens in your browser.'),
        ('How big can the file be?', 'A few MB is fine; very large files are slow in a browser.'),
        ('Can it turn JSON into CSV?', 'Yes. Pick JSON → CSV at the top.'),
        ('What if my CSV has no header?', 'Untick “First row is the header” to get arrays instead of objects.'),
    ],
    'related': ['json-formatter', 'remove-duplicate-lines', 'markdown-to-html', 'text-diff-checker'],
}
