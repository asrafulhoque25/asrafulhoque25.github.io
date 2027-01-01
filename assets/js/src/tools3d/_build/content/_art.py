"""Small HTML and SVG pictures for the step and use-case cards."""


def icon_conv(a, b):
    return f'<span class="t3-conv"><b>{a}</b><i>→</i><b class="is-on">{b}</b></span>'


def step_input(label, value, unit):
    return f'<div class="m-input"><span>{label}</span><b>{value} <i>{unit}</i></b><span class="m-caret"></span></div>'


def step_pair(a, au, b, bu):
    return f'<div class="m-pair"><span class="m-box">{a}<small>{au}</small></span><span class="m-eq">=</span><span class="m-box m-box--on">{b}<small>{bu}</small></span></div>'


def step_table(rows):
    body = ''.join(f'<p><span>{a}</span><b>{b}</b></p>' for a, b in rows)
    return f'<div class="m-table">{body}</div>'


def step_text(lines):
    body = ''.join(f'<span>{l}</span>' for l in lines)
    return f'<div class="m-text">{body}</div>'


def step_drop(label, sub):
    return f'<div class="m-drop"><span class="m-drop__icon">↑</span><b>{label}</b><small>{sub}</small></div>'


def step_button(label):
    return f'<div class="m-button"><span>{label}</span></div>'


def can_svg(label):
    return f'''<svg viewBox="0 0 120 150" class="m-svg"><defs><linearGradient id="gCan" x1="0" x2="1"><stop offset="0" stop-color="#ff5f7e"/><stop offset=".45" stop-color="#ff9aa9"/><stop offset="1" stop-color="#e0405f"/></linearGradient></defs><ellipse cx="60" cy="142" rx="38" ry="5" fill="#000" opacity=".35"/><rect x="26" y="20" width="68" height="118" rx="10" fill="url(#gCan)"/><rect x="30" y="12" width="60" height="12" rx="4" fill="#d9dde6"/><rect x="26" y="52" width="68" height="40" fill="#fff" opacity=".92"/><text x="60" y="79" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="20" fill="#1a1c24">{label}</text></svg>'''


def bottle_svg():
    return '''<svg viewBox="0 0 120 150" class="m-svg"><ellipse cx="60" cy="144" rx="30" ry="4" fill="#000" opacity=".35"/><path d="M52 8h16l2 14H50Z" fill="#ffd3a6"/><rect x="44" y="22" width="32" height="10" rx="3" fill="#8ea2ff"/><rect x="38" y="32" width="44" height="108" rx="12" fill="#e9eefc" opacity=".9"/><rect x="40" y="82" width="40" height="56" rx="10" fill="#fff6e4"/><g stroke="#4d6bff" stroke-width="2"><path d="M40 52h10M40 66h14M40 80h10M40 94h14M40 108h10M40 122h14"/></g><text x="66" y="98" font-family="Inter, sans-serif" font-size="10" font-weight="700" fill="#4d6bff">118</text></svg>'''


def cup_svg():
    return '''<svg viewBox="0 0 120 150" class="m-svg"><ellipse cx="58" cy="140" rx="40" ry="5" fill="#000" opacity=".35"/><path d="M22 40h72l-8 96a6 6 0 0 1-6 5H36a6 6 0 0 1-6-5Z" fill="#f4f2ee"/><path d="M26 62h64l-6 74a5 5 0 0 1-5 4H37a5 5 0 0 1-5-4Z" fill="#cfe3ff"/><path d="M94 58h8a10 10 0 0 1 0 20h-8" fill="none" stroke="#f4f2ee" stroke-width="6"/><text x="58" y="104" text-anchor="middle" font-family="Inter, sans-serif" font-weight="800" font-size="15" fill="#1a1c24">1 cup</text></svg>'''


def svg_box(inner, vb='0 0 120 150'):
    return f'<svg viewBox="{vb}" class="m-svg">{inner}</svg>'


def _label(x, y, text, size=14, color='#1a1c24', weight=800):
    return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="{weight}" font-size="{size}" fill="{color}">{text}</text>'


def suitcase_svg(label):
    return svg_box(f'<ellipse cx="60" cy="143" rx="40" ry="5" fill="#000" opacity=".35"/><rect x="44" y="14" width="32" height="16" rx="6" fill="none" stroke="#c9ccd6" stroke-width="5"/><rect x="22" y="28" width="76" height="108" rx="14" fill="#4d6bff"/><path d="M40 36v92M80 36v92" stroke="#3a55dd" stroke-width="5"/><rect x="30" y="66" width="60" height="30" rx="6" fill="#fff"/>{_label(60, 87, label, 15)}')


def plate_svg(label):
    return svg_box(f'<ellipse cx="60" cy="143" rx="44" ry="5" fill="#000" opacity=".35"/><circle cx="60" cy="80" r="56" fill="#23252d"/><circle cx="60" cy="80" r="44" fill="#2e313b"/><circle cx="60" cy="80" r="11" fill="#c9ccd6"/><circle cx="60" cy="80" r="5" fill="#111"/>{_label(60, 48, label, 14, "#f4f2ee")}')


def baby_svg(label):
    return svg_box(f'<ellipse cx="60" cy="143" rx="40" ry="5" fill="#000" opacity=".35"/><rect x="18" y="112" width="84" height="26" rx="8" fill="#f1f2f5"/><rect x="40" y="118" width="40" height="14" rx="3" fill="#1a1c24"/>{_label(60, 129, label, 11, "#7dffb2", 700)}<ellipse cx="60" cy="96" rx="34" ry="16" fill="#ffd3a6"/><circle cx="60" cy="70" r="20" fill="#ffd3a6"/><circle cx="53" cy="68" r="2.5" fill="#1a1c24"/><circle cx="67" cy="68" r="2.5" fill="#1a1c24"/><path d="M54 77q6 5 12 0" stroke="#1a1c24" stroke-width="2" fill="none"/>')


def tv_svg(label):
    return svg_box(f'<ellipse cx="60" cy="140" rx="36" ry="4" fill="#000" opacity=".35"/><rect x="8" y="30" width="104" height="66" rx="6" fill="#1a1c24"/><rect x="13" y="35" width="94" height="56" rx="3" fill="#4d6bff"/><path d="M13 91 107 35" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><rect x="52" y="96" width="16" height="30" fill="#2a2c33"/><rect x="34" y="124" width="52" height="8" rx="4" fill="#2a2c33"/>{_label(60, 70, label, 15, "#fff")}', '0 0 120 150')


def height_svg(label):
    return svg_box(f'<ellipse cx="50" cy="143" rx="26" ry="4" fill="#000" opacity=".35"/><rect x="86" y="10" width="20" height="132" rx="3" fill="#ffd21f"/><g stroke="#1a1c24" stroke-width="2">' + ''.join(f'<path d="M86 {14 + i * 12}h{10 if i % 2 else 16}"/>' for i in range(11)) + f'</g><circle cx="50" cy="30" r="13" fill="#ffd3a6"/><path d="M32 60q0-16 18-16t18 16v40H32Z" fill="#ff8a5c"/><rect x="36" y="98" width="11" height="42" rx="4" fill="#3a55dd"/><rect x="53" y="98" width="11" height="42" rx="4" fill="#3a55dd"/><path d="M50 14h40" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/>{_label(50, 10, label, 12, "#f4f2ee")}')


def paper_svg(label):
    return svg_box(f'<ellipse cx="60" cy="143" rx="36" ry="4" fill="#000" opacity=".35"/><path d="M24 12h54l18 18v108H24Z" fill="#f4f2ee"/><path d="M78 12v18h18" fill="#d9dbe2"/><g stroke="#c9ccd6" stroke-width="3"><path d="M34 50h52M34 62h52M34 74h40M34 86h52M34 98h30"/></g>{_label(60, 124, label, 14)}')


def oven_svg(label):
    return svg_box(f'<ellipse cx="60" cy="143" rx="44" ry="5" fill="#000" opacity=".35"/><rect x="14" y="20" width="92" height="118" rx="10" fill="#2a2c33"/><rect x="14" y="20" width="92" height="24" rx="10" fill="#1d1f25"/><circle cx="32" cy="32" r="6" fill="#c9ccd6"/><circle cx="50" cy="32" r="6" fill="#c9ccd6"/><rect x="62" y="26" width="36" height="12" rx="3" fill="#0b0c10"/>{_label(80, 36, label, 10, "#ff8a3d", 700)}<rect x="24" y="54" width="72" height="70" rx="6" fill="#ff8a3d" opacity=".85"/><rect x="30" y="92" width="60" height="4" fill="#1d1f25"/><ellipse cx="60" cy="86" rx="20" ry="7" fill="#8a4b1a"/>')


def weather_svg(label):
    return svg_box(f'<circle cx="74" cy="48" r="24" fill="#ffc400"/><g stroke="#ffc400" stroke-width="5" stroke-linecap="round"><path d="M74 12v-6M74 90v-6M110 48h6M32 48h6M99 23l4-4M45 77l4-4M99 73l4 4"/></g><path d="M26 112a22 22 0 0 1 8-42 30 30 0 0 1 56 8 17 17 0 0 1 0 34Z" fill="#f4f2ee"/>{_label(60, 102, label, 16)}')


def tile(big, small, color='#4d6bff', ink='#ffffff'):
    """A simple picture card: a coloured tile with a big value and a caption."""
    return svg_box(f'<rect x="14" y="22" width="92" height="106" rx="16" fill="{color}"/>'
                   + _label(60, 80, big, 24 if len(big) < 7 else 17, ink) + _label(60, 106, small, 11, ink, 700))


def icon_svg(path):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{path}</svg>'
