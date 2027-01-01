"""Shared pieces for the image and PDF tool panels."""
from content._dev import UP


def drop(label, sub, accept, multiple=True):
    return f'<label class="t3-drop"><input type="file" data-file accept="{accept}"{" multiple" if multiple else ""} aria-label="{label}"><span class="t3-drop__icon">{UP}</span><b>{label}</b><small>{sub}</small></label>'


def safe(text='Your files never leave this device.'):
    return f'<span class="t3-safe">{text}</span>'
