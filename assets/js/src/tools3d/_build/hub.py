# Batch 1 only (edit ORDER, CAT and the old count for the next batch). Adds the 3D tools to the hub, home count, old tool pages, sitemap and llms.txt
import re, json, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from gen import load_all, SITE as REPO
BASE = 'https://asrafulhoque25.github.io'
tools = load_all()
ORDER = ['image-resizer', 'merge-pdf', 'image-converter', 'color-converter', 'unix-timestamp-converter', 'base64-encoder-decoder', 'oz-to-ml', 'kg-to-lbs', 'cm-to-inches', 'celsius-to-fahrenheit']
CAT = {'image-resizer': 'files', 'merge-pdf': 'files', 'image-converter': 'files', 'color-converter': 'design',
       'unix-timestamp-converter': 'developer', 'base64-encoder-decoder': 'developer',
       'oz-to-ml': 'convert', 'kg-to-lbs': 'convert', 'cm-to-inches': 'convert', 'celsius-to-fahrenheit': 'convert'}
TAG = {'files': None, 'convert': 'Converter'}
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

def card(slug, level='h2'):
    t = tools[slug]
    tag = TAG.get(CAT[slug]) or t['tag']
    name = t['name'].replace('&', '&amp;')
    return f'<a class="tool-card" href="/tools/{slug}/" data-cat="{CAT[slug]}"><span class="tool-card__icon">{t["icon"]}</span><{level}>{name}</{level}><p>{t["card"]}</p><span class="tool-card__foot"><span class="tool-card__tag">{tag}</span><span class="tool-card__go">{ARROW}</span></span></a>'

total = 17 + len(ORDER)
hub = REPO / 'tools/index.html'
s = hub.read_text()
if 'tools/merge-pdf/' not in s:
    # Cards first in the grid
    s = s.replace('<div class="tools-grid" id="tools-grid">\n', '<div class="tools-grid" id="tools-grid">\n' + ''.join(f'      {card(x)}\n' for x in ORDER), 1)
    # Category buttons
    s = s.replace('<button type="button" data-cat="all" aria-pressed="true">All</button>\n        ',
                  '<button type="button" data-cat="all" aria-pressed="true">All</button>\n        <button type="button" data-cat="files" aria-pressed="false">Images &amp; PDF</button><button type="button" data-cat="convert" aria-pressed="false">Converters</button>', 1)
    # Schema list
    m = re.search(r'<script type="application/ld\+json">\n(.*?)\n  </script>', s, re.S)
    data = json.loads(m.group(1))
    page = data['@graph'][0]
    items = page['mainEntity']['itemListElement']
    for x in ORDER:
        items.append({'@type': 'ListItem', 'position': len(items) + 1, 'url': f'{BASE}/tools/{x}/', 'name': tools[x]['name']})
    page['description'] = page['description'].rstrip('.') + ', plus ' + ', '.join(tools[x]['name'] for x in ORDER) + '.'
    s = s[:m.start(1)] + json.dumps(data, indent=2, ensure_ascii=False) + s[m.end(1):]
    s = s.replace('17 tools · No sign-up', f'{total} tools · No sign-up')
    # Title and description
    old_t = 'Free Tools for Shopify, SEO, Design &amp; Marketing | Md Asraful Hoque'
    new_t = 'Free Online Tools: Image Resizer, Merge PDF, Converters, SEO &amp; Shopify | Md Asraful Hoque'
    s = s.replace(old_t, new_t)
    old_d = 'Free online tools by Md Asraful Hoque: website cost calculator, Shopify CSV checker, schema generator, meta preview, QR codes, image compressor and more.'
    new_d = f'{total} free online tools by Md Asraful Hoque: image resizer, merge PDF, image and colour converters, unit converters with 3D models, Shopify, SEO and developer tools.'
    s = s.replace(old_d, new_d)
    hub.write_text(s)
    print('hub updated')

# Home page count
home = REPO / 'index.html'
h = home.read_text()
h = h.replace('See all 17 tools', f'See all {total} tools')
home.write_text(h)

# "See all" on the older tool pages
for p in (REPO / 'tools').glob('*/index.html'):
    if p.parent.name in tools:
        continue
    t = p.read_text()
    if 'See all 17 →' in t:
        p.write_text(t.replace('See all 17 →', f'See all {total} →'))

# Sitemap
sm = REPO / 'sitemap.xml'
x = sm.read_text()
add = ''.join(f'  <url>\n    <loc>{BASE}/tools/{slug}/</loc>\n    <lastmod>2027-01-01</lastmod>\n  </url>\n' for slug in ORDER if f'/tools/{slug}/' not in x)
x = x.replace('</urlset>', add + '</urlset>')
sm.write_text(x)

# llms.txt
ll = REPO / 'llms.txt'
y = ll.read_text()
if '/tools/merge-pdf/' not in y:
    line = '- [Case Converter & Slug Generator](https://asrafulhoque25.github.io/tools/case-converter/): Convert text to Title Case, sentence case, UPPERCASE, camelCase or a clean URL slug.\n'
    extra = ''.join(f'- [{tools[s]["name"]}]({BASE}/tools/{s}/): {tools[s]["card"]}\n' for s in ORDER)
    assert line in y
    y = y.replace(line, line + extra)
    ll.write_text(y)
print('total', total)
