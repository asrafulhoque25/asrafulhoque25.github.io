from content._art import tile, icon_svg, step_table, step_text
from content._dev import check


def panel(t):
    pres = ''.join(f'<button type="button" data-pre="{k}">{n}</button>' for k, n in [('facebook', 'Facebook ads'), ('instagram', 'Instagram'), ('google', 'Google Ads'), ('newsletter', 'Email'), ('whatsapp', 'WhatsApp'), ('linkedin', 'LinkedIn'), ('tiktok', 'TikTok'), ('youtube', 'YouTube')])
    fields = [('source', 'Source *', 'facebook', 'Where the visit comes from'), ('medium', 'Medium *', 'paid_social', 'The kind of link'), ('campaign', 'Campaign *', 'eid_sale_2027', 'Which campaign'), ('term', 'Term', '', 'Paid keyword (optional)'), ('content', 'Content', 'red_banner', 'Which ad or link (optional)')]
    f = ''.join(f'<label class="t3-opt">{n}<input class="t3-input" data-f="{k}" value="{v}" placeholder="{ph}" spellcheck="false" autocomplete="off"></label>' for k, n, v, ph in fields)
    chans = ''.join(f'<label class="t3-check"><input type="checkbox" data-ch value="{k}"> {n}</label>' for k, n in [('facebook', 'Facebook'), ('instagram', 'Instagram'), ('newsletter', 'Email'), ('whatsapp', 'WhatsApp'), ('linkedin', 'LinkedIn'), ('tiktok', 'TikTok')])
    return f'''
        <div class="t3-calc" data-utm>
          <label class="t3-opt">Page address<input class="t3-input" data-url value="https://maisonatelier.com/collections/linen" spellcheck="false" autocomplete="off"></label>
          <div class="t3-chips t3-chips--auto" style="margin-top:12px">{pres}</div>
          <div class="t3-opts">{f}</div>
          <div class="t3-row">{check('data-lower', 'Lower case and underscores as I type', True)}</div>
          <div class="t3-answer"><p class="t3-linkout" data-out aria-live="polite"></p><button type="button" class="t3-btn" data-copy>Copy link</button></div>
          <ul class="t3-notes" data-notes></ul>
          <p class="t3-sub">Same campaign, one link per channel</p>
          <div class="t3-row" style="margin-top:0">{chans}</div>
          <div data-multi-wrap hidden><div class="t3-tablewrap"><table class="t3-kvtable"><tbody data-multi></tbody></table></div><button type="button" class="t3-link" data-csv>Download all as CSV</button></div>
        </div>'''


TOOL = {
    'slug': 'utm-link-builder',
    'name': 'UTM Link Builder',
    'title': 'UTM Link Builder | Free Campaign URL Builder for Google Analytics 4',
    'desc': 'Build UTM links for Google Analytics 4 with source, medium, campaign, term and content. Use presets for Facebook, Instagram, Google Ads, email and WhatsApp, get warnings for mistakes, and make one link per channel as a CSV.',
    'eyebrow': 'Marketing · Analytics · No sign-up',
    'h1': ('UTM', 'BUILDER'),
    'lead': 'Paste your page address, pick a channel and name the campaign. The split-flap board flips to each tag as you type, and you can make a whole set of links, one per channel, in one go.',
    'badges': ['GA4-ready', 'Channel presets', 'One link per channel'],
    'hero_icon': '<span class="t3-conv"><b>URL</b><i>→</i><b class="is-on">?utm</b></span>',
    'glow': 'rgba(255, 176, 31, .24)',
    'stage_label': 'A split-flap board showing your utm_source, utm_medium, utm_campaign and utm_content values, flipping as you type.',
    'icon': icon_svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),
    'card': 'Build tagged campaign links for Google Analytics 4, one per channel.',
    'tag': 'Marketing',
    'panel': panel,
    'steps': [
        (step_text(['maisonatelier.com/', 'collections/linen']), 'Paste your page address.'),
        (step_table([('Source', 'facebook'), ('Campaign', 'eid_sale_2027')]), 'Pick a channel and name the campaign.'),
        (step_text(['…?utm_source=facebook&utm_…']), 'Copy the link, or one per channel.'),
    ],
    'uses': [
        ('“Which ad brought the sales?”', tile('ad', 'content', '#2f5bff'), 'Comparing ads', 'Give each ad a different content value (red_banner, video_15s) and compare them in GA4.'),
        ('“Did the newsletter work?”', tile('email', 'medium', '#ffb01f', '#1a1c24'), 'Email campaigns', 'Tag the links in your email so the visits show under Email, not Direct.'),
        ('“Same sale on every channel.”', tile('×6', 'channels', '#3ddc97', '#1a1c24'), 'Launches', 'Tick the channels to get one link each with the same campaign, and download them as a CSV.'),
    ],
    'table': {
        'title': 'Sources and mediums GA4 understands',
        'cols': ['Channel', 'utm_source', 'utm_medium'],
        'rows': [
            ('Facebook ads', 'facebook', 'paid_social (or cpc)'),
            ('Instagram post', 'instagram', 'social'),
            ('Google Ads', 'google', 'cpc'),
            ('Newsletter', 'newsletter', 'email'),
            ('WhatsApp', 'whatsapp', 'messaging (shows as Referral unless set up)'),
            ('YouTube description', 'youtube', 'video'),
        ],
        'note': 'GA4 sorts visits into channels from the medium. “email”, “cpc”, “social” and “paid_social” land in the right place by default.',
    },
    'example': {
        'title': 'An Eid sale on Facebook',
        'paras': [
            'Page https://maisonatelier.com/collections/linen, source facebook, medium paid_social, campaign eid_sale_2027, content red_banner.',
            'In GA4, visits from that ad show under Paid Social, campaign eid_sale_2027, and you can split them by ad.',
        ],
        'math': '<p><span>utm_source</span><b>facebook</b></p><p><span>utm_campaign</span><b>eid_sale_2027</b></p>',
    },
    'mistakes': [
        ('Tagging links on your own site', 'UTM tags on internal links start a new session and hide where the visitor really came from. Use them only on outside links.'),
        ('Mixed capitals', 'Facebook, facebook and FB become three sources. Pick one spelling and keep it.'),
        ('Tagging a short link', 'Add tags first, then shorten the long link, or the tags are lost.'),
    ],
    'faq': [
        ('What are UTM parameters?', 'Tags added to a link (utm_source, utm_medium, utm_campaign…) that tell Google Analytics where a visit came from.'),
        ('Which UTM fields are required?', 'Source, medium and campaign. Term and content are optional.'),
        ('Do UTM tags hurt SEO?', 'No, if you use them only on outside links (ads, emails, posts). Your page’s canonical tag keeps Google on the clean address.'),
        ('Where do I see the results?', 'In GA4: Reports → Acquisition → Traffic acquisition, then choose Session campaign or Session source / medium.'),
        ('Can I tag WhatsApp links?', 'Yes. Tag the page address you share, then send that link.'),
        ('Is anything saved?', 'No. Links are built in your browser.'),
    ],
    'related': ['whatsapp-link-generator', 'qr-code-generator', 'url-encoder-decoder', 'meta-tag-preview'],
}
