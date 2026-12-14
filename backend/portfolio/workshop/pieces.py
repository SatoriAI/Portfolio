"""Which workshop pieces exist, and their titles. The pieces are Markdown files in the frontend, so the backend learns
of them from the content bundle the frontend's build publishes for Vex (vex.ai.knowledge.site_sources), where each
piece is a source at /workshop/<slug>. Every bundle holds every piece, in its own language where it has one.

A piece is published by deploying the frontend, so the list is fetched again every REFRESH_SECONDS; a fetch with
nothing to show is tried again after RETRY_SECONDS rather than on every request, which would each wait on it."""

import time

from vex.ai.knowledge import site_sources

PREFIX = "/workshop/"
REFRESH_SECONDS = 10 * 60
RETRY_SECONDS = 60

# Per locale: until when (time.monotonic) the list holds, and the list itself, slug to title.
_known: dict[str, tuple[float, dict[str, str]]] = {}


def pieces(locale: str = "en") -> dict[str, str]:
    """Every published piece, slug to title in `locale`; empty while the site's bundle cannot be had."""
    now = time.monotonic()
    if (held := _known.get(locale)) and now < held[0]:
        return held[1]
    sources = site_sources(locale)
    found = {
        source.path.removeprefix(PREFIX): source.title for source in sources or () if source.path.startswith(PREFIX)
    }
    _known[locale] = (now + (REFRESH_SECONDS if found else RETRY_SECONDS), found)
    return found
