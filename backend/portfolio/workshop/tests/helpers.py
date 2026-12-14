from typing import Any
from unittest.mock import patch

from vex.ai.knowledge import Source

SITE = [
    Source("site", "Intelligence from heat", "…", "/workshop/intelligence-from-heat"),
    Source("site", "Does diffusion keep its character?", "…", "/workshop/does-diffusion-keep-its-character"),
    Source("site", "Slip", "…", "/#projects"),
]


def published(sources: list[Source] | None = None) -> Any:
    """The site's content bundle, as workshop.pieces fetches it."""
    return patch("workshop.pieces.site_sources", return_value=SITE if sources is None else sources)
