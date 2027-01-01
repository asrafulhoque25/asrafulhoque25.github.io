from content._art import tile, icon_svg, step_table
from content._dev import area, link_btn

CSS = '/* Buttons */\n.btn {\n  color: #ffffff;\n  padding: 0px 16px;\n  margin: 0.5rem auto;\n  background: url("img/bg.png");\n}\n\n.btn:hover {\n  color: #4d6bff;\n  width: calc(100% - 20px);\n}\n\n@media (max-width: 600px) {\n  .btn { padding: 8px; }\n}'


def panel(t):
    return f'''
        <div class="t3-calc" data-css>
          <div class="t3-seg" role="group" aria-label="What to do" style="margin-top:0"><button type="button" data-mode="min" aria-pressed="true">Minify</button><button type="button" data-mode="pretty" aria-pressed="false">Beautify</button></div>
          <div class="t3-out" style="margin-top:14px"><div class="t3-outhead"><span>Your CSS</span><label class="t3-link">Open a .css file<input type="file" data-file accept=".css,text/css" hidden></label></div><textarea id="cs-in" class="t3-area t3-code" rows="9" spellcheck="false">{CSS}</textarea></div>
          <p class="t3-stats-line" data-stats></p>
          {area('cs-out', 'Result', '', 7, link_btn('data-copy', 'Copy') + ' · ' + link_btn('data-save', 'Download'), code=True, readonly=True)}
        </div>'''


TOOL = {
    'slug': 'css-minifier',
    'name': 'CSS Minifier and Beautifier',
    'title': 'CSS Minifier and Beautifier: Compress or Format CSS Online',
    'desc': 'Minify CSS to make it smaller (remove comments and spaces, shorten colours and zero units) or beautify it into neat, indented rules. Strings, url() and calc() stay safe. See how much you save.',
    'eyebrow': 'Developer · CSS · No sign-up',
    'h1': ('CSS', 'MINIFIER'),
    'lead': 'Paste CSS and get a smaller file at once, or switch to Beautify to make messy CSS readable. On the 3D sheet the lines collapse into one, or spread back out.',
    'badges': ['Minify and beautify', 'Shows the saving', 'Files stay local'],
    'hero_icon': '<span class="t3-conv"><b>{ }</b><i>→</i><b class="is-on">{}</b></span>',
    'glow': 'rgba(77, 107, 255, .26)',
    'stage_label': 'The lines of the result as strips on a sheet: many for beautified CSS, one for minified CSS.',
    'icon': icon_svg('<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>'),
    'card': 'Minify CSS for speed or beautify it to read, and see the saving.',
    'tag': 'Developer',
    'category': 'DeveloperApplication',
    'panel': panel,
    'steps': [
        ('<div class="m-text"><span>.btn {</span><span>  color: #ffffff;</span></div>', 'Paste your CSS or open a file.'),
        ('<div class="m-text"><span>.btn{color:#fff}</span></div>', 'Minify strips comments and spaces and shortens values.'),
        (step_table([('Before', '412 B'), ('After', '238 B'), ('Saved', '42%')]), 'See the saving, then copy or download.'),
    ],
    'uses': [
        ('“PageSpeed says to minify CSS.”', tile('−40%', 'smaller', '#2f5bff'), 'Faster pages', 'Minified CSS downloads faster. Keep the readable version for editing and ship the minified one.'),
        ('“This theme CSS is one giant line.”', tile('1 line', '→ readable', '#17c3a2'), 'Reading someone’s CSS', 'Beautify lays it out rule by rule so you can find what to change.'),
        ('“I only need a quick fix on a WordPress site.”', tile('.min.css', 'by hand', '#ffb01f', '#1a1c24'), 'Small sites without a build step', 'Minify here and paste the result, no build tools needed.'),
    ],
    'table': {
        'title': 'What minifying changes',
        'cols': ['Before', 'After'],
        'rows': [
            ('/* comments */', '(removed)'),
            ('color: #ffffff;', 'color:#fff'),
            ('padding: 0px 16px;', 'padding:0 16px'),
            ('margin: 0.5rem;', 'margin:.5rem'),
            ('last ; before }', '(removed)'),
            ('calc(100% - 20px)', 'calc(100% - 20px) (spaces kept, they are needed)'),
        ],
        'note': 'Minifying never changes what the CSS does. Gzip or Brotli on the server saves even more on top.',
    },
    'example': {
        'title': 'Minifying one rule',
        'paras': [
            'The rule “.btn { color: #ffffff; padding: 0px 16px; }” with its comment is 60 or so bytes.',
            'Minified it becomes .btn{color:#fff;padding:0 16px}: the same styles in about half the space.',
        ],
        'math': '<p><span>#ffffff</span><b>#fff</b></p><p><span>0px</span><b>0</b></p><p><span>spaces and comments</span><b>gone</b></p>',
    },
    'mistakes': [
        ('Editing the minified file', 'Keep the readable file as the one you edit, and minify again after each change.'),
        ('Removing spaces in calc()', 'calc(100%-20px) is invalid; the spaces around + and - are needed. This tool keeps them.'),
        ('Expecting it to remove unused CSS', 'Minifying makes the same CSS smaller; it does not know which rules your pages use.'),
    ],
    'faq': [
        ('What does minifying CSS do?', 'It removes what the browser does not need (comments, spaces, some zeros) so the file is smaller and loads faster.'),
        ('Will it break my CSS?', 'It keeps strings, url() and calc() safe. Check the result on your site as always.'),
        ('How much smaller does it get?', 'Usually 15–40%, depending on how many comments and spaces there were.'),
        ('Can it minify JavaScript?', 'Not this tool; it is made for CSS.'),
        ('Is my code uploaded?', 'No. It runs in your browser.'),
        ('What does Beautify do?', 'It puts each rule and property on its own line with indents, so the CSS is easy to read.'),
    ],
    'related': ['box-shadow-generator', 'css-gradient-generator', 'px-to-rem-converter', 'json-formatter'],
}
