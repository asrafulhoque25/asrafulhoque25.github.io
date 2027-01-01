"""Shared bits for the text and developer tool panels."""

COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>'
SWAP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"/><path d="M3 8h13a4 4 0 0 1 4 4"/><path d="m17 20 4-4-4-4"/><path d="M21 16H8a4 4 0 0 1-4-4"/></svg>'
UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/></svg>'


def area(id_, label, value='', rows=5, acts='', code=False, readonly=False, ph=''):
    return (f'<div class="t3-out" style="margin-top:14px"><label for="{id_}">{label} <span>{acts}</span></label>'
            f'<textarea id="{id_}" class="t3-area{" t3-code" if code else ""}" rows="{rows}" spellcheck="false"{" readonly" if readonly else ""}{f" placeholder=\"{ph}\"" if ph else ""}>{value}</textarea></div>')


def link_btn(attr, text):
    return f'<button type="button" class="t3-link" {attr}>{text}</button>'


def check(attr, text, on=False):
    return f'<label class="t3-check"><input type="checkbox" {attr}{" checked" if on else ""}> {text}</label>'
