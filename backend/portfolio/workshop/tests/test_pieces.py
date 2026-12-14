from unittest.mock import patch

from django.test import SimpleTestCase

from workshop.pieces import REFRESH_SECONDS, RETRY_SECONDS, pieces
from workshop.tests.helpers import published


class PiecesTestCase(SimpleTestCase):
    def test_lists_the_workshop_pieces_of_the_bundle_by_slug(self) -> None:
        with published() as fetch:
            self.assertEqual(
                pieces("pl"),
                {
                    "intelligence-from-heat": "Intelligence from heat",
                    "does-diffusion-keep-its-character": "Does diffusion keep its character?",
                },
            )
        fetch.assert_called_once_with("pl")

    def test_fetches_again_only_once_the_list_is_stale(self) -> None:
        with published() as fetch, patch("workshop.pieces.time.monotonic", return_value=1000.0) as clock:
            pieces()
            clock.return_value = 1000.0 + REFRESH_SECONDS - 1
            pieces()
            self.assertEqual(fetch.call_count, 1)
            clock.return_value = 1000.0 + REFRESH_SECONDS
            pieces()
            self.assertEqual(fetch.call_count, 2)

    def test_a_bundle_that_cannot_be_had_is_tried_again_sooner(self) -> None:
        with published([]) as fetch, patch("workshop.pieces.time.monotonic", return_value=1000.0) as clock:
            fetch.return_value = None
            self.assertEqual(pieces(), {})
            clock.return_value = 1000.0 + RETRY_SECONDS
            pieces()
            self.assertEqual(fetch.call_count, 2)

    def test_each_locale_keeps_its_own_titles(self) -> None:
        with published() as fetch:
            pieces("pl")
            pieces("en")
        self.assertEqual(fetch.call_count, 2)
