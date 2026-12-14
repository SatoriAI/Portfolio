from collections.abc import Iterator

import pytest
from django.core.cache import caches

from workshop import pieces


@pytest.fixture(autouse=True)
def forgotten_state() -> Iterator[None]:
    """The list of pieces is held per process, and who was counted this hour in the vex cache: neither may reach the
    next test."""
    pieces._known.clear()  # pylint: disable=protected-access
    caches["vex"].clear()
    yield
    pieces._known.clear()  # pylint: disable=protected-access
