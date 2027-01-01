# Adds every tool in content/ to the tools hub, and updates the tool counts on
# the home page and the older tool pages, sitemap.xml and llms.txt.
# Safe to run again: tools already listed are skipped.
import datetime, json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from gen import load_all, SITE as REPO
from content._existing import EXISTING

BASE = 'https://asrafulhoque25.github.io'
TODAY = datetime.date.today().isoformat()
tools = load_all()
# Hub filter for each tag (new filters are added to the bar when first used)
CATS = {'Converter': ('convert', 'Converters'), 'Images': ('files', 'Images &amp; PDF'), 'PDF': ('files', 'Images &amp; PDF'),
        'Developer': ('developer', 'Developer'), 'Design': ('design', 'Design'), 'Text': ('text', 'Text')}
CAT_OVERRIDE = {'color-converter': 'Design'}
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'


def card(slug):
    t = tools[slug]
    tag = CAT_OVERRIDE.get(slug, t['tag'])
    cat = CATS.get(tag, ('developer', 'Developer'))[0]
    name = t['name'].replace('&', '&amp;')
    return f'<a class="tool-card" href="/tools/{slug}/" data-cat="{cat}"><span class="tool-card__icon">{t["icon"]}</span><h2>{name}</h2><p>{t["card"]}</p><span class="tool-card__foot"><span class="tool-card__tag">{tag}</span><span class="tool-card__go">{ARROW}</span></span></a>'


total = len({**EXISTING, **tools})  # older tools rebuilt in 3D are counted once
hub = REPO / 'tools/index.html'
s = hub.read_text()
new = [slug for slug in tools if f'href="/tools/{slug}/"' not in s]
if new:
    s = s.replace('<div class="tools-grid" id="tools-grid">\n', '<div class="tools-grid" id="tools-grid">\n' + ''.join(f'      {card(x)}\n' for x in new), 1)
    for slug in new:
        cat, label = CATS.get(CAT_OVERRIDE.get(slug, tools[slug]['tag']), ('developer', 'Developer'))
        if f'data-cat="{cat}" aria-pressed' not in s:
            s = s.replace('<button type="button" data-cat="all" aria-pressed="true">All</button>\n        ',
                          f'<button type="button" data-cat="all" aria-pressed="true">All</button>\n        <button type="button" data-cat="{cat}" aria-pressed="false">{label}</button>', 1)
    m = re.search(r'<script type="application/ld\+json">\n(.*?)\n  </script>', s, re.S)
    data = json.loads(m.group(1))
    items = data['@graph'][0]['mainEntity']['itemListElement']
    for x in new:
        items.append({'@type': 'ListItem', 'position': len(items) + 1, 'url': f'{BASE}/tools/{x}/', 'name': tools[x]['name']})
    s = s[:m.start(1)] + json.dumps(data, indent=2, ensure_ascii=False) + s[m.end(1):]
s = re.sub(r'\d+ tools · No sign-up', f'{total} tools · No sign-up', s)
s = re.sub(r'Search \d+ free tools…', f'Search {total} free tools…', s)
s = re.sub(r'content="\d+ free online tools by', f'content="{total} free online tools by', s)
hub.write_text(s)

home = REPO / 'index.html'
home.write_text(re.sub(r'See all \d+ tools', f'See all {total} tools', home.read_text()))
for p in (REPO / 'tools').glob('*/index.html'):
    t = p.read_text()
    u = re.sub(r'See all \d+ →', f'See all {total} →', t)
    if u != t:
        p.write_text(u)

sm = REPO / 'sitemap.xml'
x = sm.read_text()
add = ''.join(f'  <url>\n    <loc>{BASE}/tools/{slug}/</loc>\n    <lastmod>{TODAY}</lastmod>\n  </url>\n' for slug in tools if f'/tools/{slug}/' not in x)
x = x.replace('</urlset>', add + '</urlset>')
# Older tools rebuilt in 3D: bump their lastmod so search engines recrawl them
for slug in set(tools) & set(EXISTING):
    x = re.sub(rf'(<loc>{re.escape(BASE)}/tools/{slug}/</loc>\s*<lastmod>)[^<]*', rf'\g<1>{TODAY}', x)
sm.write_text(x)

ll = REPO / 'llms.txt'
y = ll.read_text()
extra = ''.join(f'- [{tools[slug]["name"]}]({BASE}/tools/{slug}/): {tools[slug]["card"]}\n' for slug in tools if f'/tools/{slug}/' not in y)
if extra:
    anchor = '- [All free tools](https://asrafulhoque25.github.io/tools/)\n'
    # New tools go after the last listed tool line in the Free tools section
    i = y.index(anchor)
    j = i + len(anchor)
    while j < len(y) and y.startswith('- [', j):
        j = y.index('\n', j) + 1
    y = y[:j] + extra + y[j:]
    ll.write_text(y)
print('new on hub:', len(new), 'total', total)
