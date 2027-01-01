"""Build the 3D tool pages for asrafulhoque25.github.io from the content files.

Each content file in content/ defines TOOL (a dict). This script writes
tools/<slug>/index.html, reusing the site's header and footer from an existing page.
"""
import html, importlib, json, pathlib, sys

# This file lives in assets/js/src/tools3d/_build/, five folders below the site root
SITE = pathlib.Path(__file__).resolve().parents[5]
BASE = 'https://asrafulhoque25.github.io'
V = '20270102c'  # cache key for the CSS and JS of these pages

src = (pathlib.Path(__file__).parent / 'shell.html').read_text()  # frozen copy of an older page, for the site header and footer
NAV = src[src.index('<body class="page">') + len('<body class="page">'):src.index('<main id="main"')]
FOOT = src[src.index('</main>') + len('</main>'):src.index('<script src="/assets/js/vendor/lenis.min.js')]

ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
SWAP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"/><path d="M3 8h13a4 4 0 0 1 4 4"/><path d="m17 20 4-4-4-4"/><path d="M21 16H8a4 4 0 0 1-4-4"/></svg>'
LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
DRAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 12h8M8 12l2-2M8 12l2 2M16 12l-2-2M16 12l-2 2"/><circle cx="12" cy="12" r="9"/></svg>'

e = html.escape


def converter_panel(t):
    """The two-box converter used by the unit tools."""
    c = t['conv']
    presets = ''.join(f'<button type="button" data-v="{v}">{lab}</button>' for v, lab in c['presets'])
    extra = c.get('extra', '')
    return f'''
        <div class="t3-calc" data-converter>
          <div class="t3-pair">
            <label class="t3-field" for="t3-a"><span class="t3-field__label" data-a-label>{c['a_label']}</span><span class="t3-field__box"><input id="t3-a" inputmode="decimal" autocomplete="off" spellcheck="false" value="{c['start']}" aria-describedby="t3-answer"><b data-a-unit>{c['a_unit']}</b></span></label>
            <button class="t3-swap" type="button" data-swap aria-label="Swap the two boxes">{SWAP}</button>
            <label class="t3-field" for="t3-b"><span class="t3-field__label" data-b-label>{c['b_label']}</span><span class="t3-field__box"><input id="t3-b" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="t3-answer"><b data-b-unit>{c['b_unit']}</b></span></label>
          </div>
          {extra}
          <div class="t3-chips" data-presets role="group" aria-label="Common amounts">{presets}</div>
          <div class="t3-answer"><p id="t3-answer" data-answer aria-live="polite"></p><button type="button" class="t3-btn" data-copy>Copy answer</button></div>
          <p class="t3-sub">The same in other units</p>
          <ul class="t3-also" data-also></ul>
          <p class="t3-formula" data-formula>{c['formula']}</p>
          <div class="t3-tools">
            <label class="t3-select">Decimals <select data-dp>{''.join(f'<option value="{d}"{" selected" if d == c.get("dp", 2) else ""}>{d}</option>' for d in (0, 1, 2, 3, 4, 6))}</select></label>
            <button type="button" class="t3-link" data-share>Copy a link to this answer</button>
          </div>
          <details class="t3-batch" data-batch>
            <summary><span class="t3-batch__icon" aria-hidden="true">≡</span><span><b>Convert a whole list</b><small>Paste a column of numbers, or open a CSV file</small></span></summary>
            <div class="t3-batch__body">
              <div class="t3-batch__row"><select data-batch-dir aria-label="Direction"><option value="ab">{c['a_unit']} to {c['b_unit']}</option><option value="ba">{c['b_unit']} to {c['a_unit']}</option></select><label class="t3-btn t3-btn--ghost">Open CSV<input type="file" accept=".csv,.txt" hidden></label></div>
              <textarea rows="5" placeholder="{c['batch_hint']}" aria-label="Numbers to convert"></textarea>
              <table class="t3-batch__out"><tbody data-batch-out></tbody></table>
              <div class="t3-batch__row"><button type="button" class="t3-btn" data-batch-copy>Copy all</button><button type="button" class="t3-btn t3-btn--ghost" data-batch-csv>Download CSV</button></div>
            </div>
          </details>
        </div>'''


def stage(t):
    return f'''
        <div class="t3-stage" style="--glow:{t['glow']}"{' data-quiet' if t.get('quiet') else ''}>
          <canvas data-stage role="img" aria-label="{e(t['stage_label'])}"></canvas>
          <span class="t3-stage__tag"></span>
          <span class="t3-stage__hint">{DRAG} Drag to turn</span>
          <span class="t3-stage__load" aria-hidden="true"></span>
        </div>'''


def steps(t):
    items = ''.join(f'''
        <li class="t3-step" data-r style="--i:{i}"><div class="t3-step__art" aria-hidden="true">{art}</div><p><b>{i + 1}</b>{text}</p></li>''' for i, (art, text) in enumerate(t['steps']))
    return f'''
    <section class="t3-sec" aria-labelledby="t3-steps">
      <h2 class="t3-h2" id="t3-steps" data-r>{t.get('steps_title', 'Three steps, and you are done')}</h2>
      <ol class="t3-steps">{items}</ol>
    </section>'''


def uses(t):
    items = ''.join(f'''
        <li class="t3-use" data-r style="--i:{i}"><span class="t3-use__say">{say}</span><div class="t3-use__art" aria-hidden="true">{art}</div><h3>{title}</h3><p>{text}</p></li>''' for i, (say, art, title, text) in enumerate(t['uses']))
    return f'''
    <section class="t3-sec" aria-labelledby="t3-uses">
      <h2 class="t3-h2" id="t3-uses" data-r>When you need it</h2>
      <ul class="t3-uses">{items}</ul>
    </section>'''


def table(t):
    tb = t['table']
    head = ''.join(f'<th scope="col">{h}</th>' for h in tb['cols'])
    rows = ''
    for row in tb['rows']:
        pick = f' data-pick="{row[0]}" tabindex="0" title="Use this value"' if tb.get('pick') else ''
        cells = row[1:] if tb.get('pick') else row
        rows += f'<tr{pick}>' + ''.join(f'<td>{c}</td>' for c in cells) + '</tr>'
    note = f'<p class="t3-note" data-r>{tb["note"]}</p>' if tb.get('note') else ''
    return f'''
    <section class="t3-sec" aria-labelledby="t3-table">
      <h2 class="t3-h2" id="t3-table" data-r>{tb['title']}</h2>
      <div class="t3-table" data-r><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>
      {note}
    </section>'''


def example(t):
    ex = t['example']
    paras = ''.join(f'<p>{p}</p>' for p in ex['paras'])
    math = f'<div class="t3-example__math">{ex["math"]}</div>' if ex.get('math') else ''
    return f'''
    <section class="t3-sec" aria-labelledby="t3-example">
      <h2 class="t3-h2" id="t3-example" data-r>A worked example</h2>
      <div class="t3-example" data-r><div><h3>{ex['title']}</h3>{paras}</div>{math}</div>
    </section>'''


def mistakes(t):
    items = ''.join(f'''
        <li class="t3-mistake" data-r style="--i:{i}"><span class="t3-mistake__x" aria-hidden="true">!</span><h3>{title}</h3><p>{text}</p></li>''' for i, (title, text) in enumerate(t['mistakes']))
    return f'''
    <section class="t3-sec" aria-labelledby="t3-mistakes">
      <h2 class="t3-h2" id="t3-mistakes" data-r>Mistakes that are easy to make</h2>
      <ul class="t3-mistakes">{items}</ul>
    </section>'''


def faq(t):
    items = ''.join(f'''
        <details class="t3-faq__item" data-r style="--i:{i % 2}"{' open' if i < 2 else ''}><summary>{q}</summary><p>{a}</p></details>''' for i, (q, a) in enumerate(t['faq']))
    return f'''
    <section class="t3-sec" aria-labelledby="t3-faq">
      <h2 class="t3-h2" id="t3-faq" data-r>Questions people ask</h2>
      <div class="t3-faq">{items}</div>
    </section>'''


def related(t, all_tools, count_all):
    cards = ''
    for slug in t['related']:
        r = all_tools.get(slug)
        if r is None:
            continue
        cards += f'<a class="tool-card" href="/tools/{slug}/"><span class="tool-card__icon">{r["icon"]}</span><h3>{r["name"]}</h3><p>{r["card"]}</p><span class="tool-card__foot"><span class="tool-card__tag">{r["tag"]}</span><span class="tool-card__go">{ARROW}</span></span></a>'
    return f'''
    <div class="tool-cta" data-r>
      <div><h2>Want this done for you?</h2><p>I build and fix Shopify stores, speed up slow websites and set up SEO the right way. Tell me what you're working on.</p></div>
      <a href="/#contact" class="btn btn--accent"><span>Let's talk</span></a>
    </div>
    <section class="more-tools" aria-labelledby="more-tools">
      <h2 id="more-tools">What next <a href="/tools/" style="float:right;text-transform:none;letter-spacing:0;color:var(--accent-2)">See all {count_all} →</a></h2>
      <div class="tools-grid">{cards}</div>
    </section>'''


def schema(t):
    url = f"{BASE}/tools/{t['slug']}/"
    graph = [
        {
            '@type': 'WebApplication', '@id': url + '#app', 'name': t['name'], 'url': url, 'description': t['desc'],
            'applicationCategory': t.get('category', 'UtilitiesApplication'), 'operatingSystem': 'Any (runs in a web browser)',
            'browserRequirements': 'Requires JavaScript', 'isAccessibleForFree': True,
            'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'},
            'creator': {'@id': f'{BASE}/#person'}, 'author': {'@id': f'{BASE}/#person'},
        },
        {
            '@type': 'BreadcrumbList', 'itemListElement': [
                {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': BASE + '/'},
                {'@type': 'ListItem', 'position': 2, 'name': 'Free tools', 'item': BASE + '/tools/'},
                {'@type': 'ListItem', 'position': 3, 'name': t['name']},
            ],
        },
        {
            '@type': 'FAQPage', '@id': url + '#faq', 'mainEntity': [
                {'@type': 'Question', 'name': strip(q), 'acceptedAnswer': {'@type': 'Answer', 'text': strip(a)}} for q, a in t['faq']
            ],
        },
    ]
    return json.dumps({'@context': 'https://schema.org', '@graph': graph}, indent=2, ensure_ascii=False)


def strip(s):
    import re
    return re.sub(r'<[^>]+>', '', s)


def page(t, all_tools, count_all):
    url = f"{BASE}/tools/{t['slug']}/"
    title = e(t['title'])
    desc = e(t['desc'])
    og = t.get('og', '/assets/images/og-image.jpg?v=20261208')
    h1a, h1b = t['h1']
    panel = t['panel'](t) if callable(t.get('panel')) else converter_panel(t)
    badges = ''.join(f'<li>{b}</li>' for b in t['badges'])
    # Older tools whose checking code is kept as it was (a classic script that fills the panel)
    legacy = ''.join(f'<script src="{src}" defer></script>\n  ' for src in t.get('legacy_js', []))
    body = f'''
  <main id="main" class="wrap wrap--wide tool-page t3" data-tool="{t['slug']}">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/tools/">Free tools</a><span aria-hidden="true">/</span><span>{e(t['name'])}</span></nav>
    <header class="t3-head">
      <div class="t3-head__icon" aria-hidden="true">{t['hero_icon']}</div>
      <div>
        <p class="eyebrow"><span class="num">Free tool</span> {t['eyebrow']}</p>
        <h1 class="t3-title"><span>{h1a}</span> <em>{h1b}</em></h1>
        <p class="lead">{t['lead']}</p>
      </div>
      <ul class="t3-badges">{badges}</ul>
    </header>
    <section class="t3-panel" aria-label="{e(t['name'])}">
      {panel}
      {stage(t)}
      <p class="t3-private">{LOCK} {t.get('private', 'Everything happens in your browser. Nothing you type or open is sent anywhere.')}</p>
    </section>
    {steps(t)}
    {uses(t)}
    {table(t)}
    {example(t)}
    {mistakes(t)}
    {faq(t)}
    {related(t, all_tools, count_all)}
  </main>
'''
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <meta name="author" content="Md Asraful Hoque">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="{url}">
  <link rel="author" href="{BASE}/about/">
  <meta name="theme-color" content="#0b0f17">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Md Asraful Hoque">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{BASE}{og}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="{e(t['name'])}, a free tool by Md Asraful Hoque">
  <meta property="og:locale" content="en_US">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{desc}">
  <meta name="twitter:image" content="{BASE}{og}">
  <link rel="icon" href="/assets/images/favicon.ico" sizes="48x48">
  <link rel="icon" href="/assets/images/favicon.svg" type="image/svg+xml">
  <link rel="icon" type="image/png" sizes="192x192" href="/assets/images/icon.png">
  <link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preload" href="/assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/main.css?v=20261225g">
  <link rel="stylesheet" href="/assets/css/page.css?v=20261229b">
  <link rel="stylesheet" href="/assets/css/tools.css?v=20270101a">
  <link rel="stylesheet" href="/assets/css/t3d.css?v={V}">
  <link rel="stylesheet" href="/assets/css/chat.css?v=20261208b" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="/assets/css/chat.css?v=20261208b"></noscript>
  <link rel="modulepreload" href="/assets/js/t3d/{t['slug']}.js?v={V}">
  <script>!function(d){{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('t3-anim');setTimeout(function(){{if(!window.__t3)d.classList.remove('t3-anim')}},3500)}}(document.documentElement)</script>
  <script type="application/ld+json">
{schema(t)}
  </script>
</head>
<body class="page">{NAV}{body}{FOOT}<script src="/assets/js/vendor/lenis.min.js?v=20261208a" defer></script>
  <script src="/assets/js/page.js?v=20261208a" defer></script>
  <script src="/assets/js/footer-name.js?v=20261208a" defer></script>
  <script src="/assets/js/digi.js?v=20261223a" defer></script>
  <script src="/assets/js/scene.min.js?v=20261225a" defer></script>
{legacy}  <script type="module" src="/assets/js/t3d/{t['slug']}.js?v={V}"></script>
  <script src="/assets/js/chat.js?v=20261208b" defer></script>
  <script src="/assets/js/cal.js?v=20261224b" defer></script>
</body>
</html>
'''


def load_all():
    sys.path.insert(0, str(pathlib.Path(__file__).parent))
    tools = {}
    for f in sorted((pathlib.Path(__file__).parent / 'content').glob('*.py')):
        if f.name.startswith('_'):
            continue
        mod = importlib.import_module(f'content.{f.stem}')
        tools[mod.TOOL['slug']] = mod.TOOL
    return tools


if __name__ == '__main__':
    tools = load_all()
    # Cards for the older tools, so "What next" can point at them too
    from content._existing import EXISTING
    everything = {**EXISTING, **tools}
    count_all = len(everything)
    only = sys.argv[1:]
    for slug, t in tools.items():
        if only and slug not in only:
            continue
        out = SITE / 'tools' / slug / 'index.html'
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page(t, everything, count_all))
        print('wrote', out.relative_to(SITE))
