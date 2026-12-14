from datetime import UTC, date, datetime
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import Client, TestCase, override_settings
from django.urls import reverse
from rest_framework.response import Response
from rest_framework.test import APIClient

from vex.utils.cache import CacheUnavailable
from workshop.api.views import READ_TOTALS_MAX_AGE
from workshop.models import DailyCount
from workshop.tests.helpers import published

PIECE = {"slug": "intelligence-from-heat", "language": "pl"}


@override_settings(TRUSTED_CLIENT_IP_HEADER="X-Real-IP")
class CountViewTestCase(TestCase):
    def setUp(self) -> None:
        self.client = APIClient()
        patcher = published()
        patcher.start()
        self.addCleanup(patcher.stop)

    def post(self, kind: str = "views", body: object = None, ip: str | None = "203.0.113.1") -> Response:
        return self.client.post(
            reverse(f"workshop:{kind}"),
            PIECE if body is None else body,
            format="json",
            headers={"X-Real-IP": ip} if ip else {},
        )

    def counts(self) -> list[tuple[str, str, int, int]]:
        return list(DailyCount.objects.values_list("slug", "language", "views", "reads"))

    def test_a_visit_is_counted_and_nothing_is_answered(self) -> None:
        response = self.post()
        self.assertEqual(response.status_code, 204)
        self.assertEqual(response.content, b"")
        self.assertEqual(self.counts(), [("intelligence-from-heat", "pl", 1, 0)])

    def test_a_read_is_counted_beside_the_visit(self) -> None:
        self.post("views")
        self.post("reads")
        self.assertEqual(self.counts(), [("intelligence-from-heat", "pl", 1, 1)])

    def test_counts_are_kept_per_day(self) -> None:
        for day, ip in ((1, "203.0.113.1"), (2, "203.0.113.2")):
            with patch("workshop.counting.timezone.now", return_value=datetime(2026, 12, day, 23, 59, tzinfo=UTC)):
                self.post(ip=ip)
        self.assertEqual(list(DailyCount.objects.values_list("day", flat=True)), [date(2026, 12, 2), date(2026, 12, 1)])

    def test_a_visitor_counts_once_an_hour_per_piece(self) -> None:
        self.assertEqual(self.post().status_code, 204)
        self.assertEqual(self.post().status_code, 204)  # answered alike: the visitor learns nothing
        self.post(body={**PIECE, "language": "en"})  # the same piece in the other language: the same visitor
        self.post(body={"slug": "does-diffusion-keep-its-character", "language": "pl"})
        self.post(ip="203.0.113.2")
        self.assertEqual(
            sorted(self.counts()),
            [("does-diffusion-keep-its-character", "pl", 1, 0), ("intelligence-from-heat", "pl", 2, 0)],
        )

    def test_a_read_counts_only_against_a_counted_visit(self) -> None:
        self.post("reads")  # no visit behind it
        self.post("views")
        self.post("views")  # a second tab within the hour: not a visit
        self.post("reads")
        self.post("reads")  # that tab's read: no visit left for it
        self.post("reads", ip="203.0.113.2")  # another visitor's read, with no visit of theirs
        self.assertEqual(self.counts(), [("intelligence-from-heat", "pl", 1, 1)])

    def test_a_read_may_come_long_after_its_visit(self) -> None:
        self.post("views")
        with patch("workshop.counting.cache.add", return_value=True):  # the hour is over: a second visit
            self.post("views")
        self.post("reads")
        self.post("reads")
        self.assertEqual(self.counts(), [("intelligence-from-heat", "pl", 2, 1)])

    def test_without_the_visitors_address_every_request_counts(self) -> None:
        for kind in ("views", "views", "reads"):
            self.post(kind, ip=None)
        self.assertEqual(self.counts(), [("intelligence-from-heat", "pl", 2, 1)])

    def test_without_redis_every_request_counts(self) -> None:
        with (
            patch("workshop.counting.cache.add", side_effect=CacheUnavailable("down")),
            patch("workshop.counting.cache.delete", side_effect=CacheUnavailable("down")),
        ):
            for kind in ("views", "views", "reads"):
                self.post(kind)
        self.assertEqual(self.counts(), [("intelligence-from-heat", "pl", 2, 1)])

    def test_a_piece_that_is_not_published_is_not_counted(self) -> None:
        response = self.post(body={"slug": "a-draft", "language": "pl"})
        self.assertEqual((response.status_code, response.json()), (404, {"code": "unknown_piece"}))
        self.assertEqual(self.counts(), [])

    def test_nothing_is_counted_while_the_site_cannot_say_what_is_published(self) -> None:
        with published([]):
            self.assertEqual(self.post().status_code, 404)
        self.assertEqual(self.counts(), [])

    def test_a_body_that_names_no_piece_is_refused(self) -> None:
        for body in (
            {"slug": "intelligence-from-heat"},
            {"slug": "intelligence-from-heat", "language": "de"},
            {"slug": 7, "language": "pl"},
            {"slug": "intelligence-from-heat", "language": ["pl"]},
            ["intelligence-from-heat", "pl"],
        ):
            with self.subTest(body=body):
                response = self.post(body=body)
                self.assertEqual((response.status_code, response.json()), (400, {"code": "invalid_piece"}))
        self.assertEqual(self.counts(), [])

    def test_nothing_reads_the_counts(self) -> None:
        self.post()
        for kind in ("views", "reads"):
            with self.subTest(kind=kind):
                self.assertEqual(self.client.get(reverse(f"workshop:{kind}")).status_code, 405)

    def test_a_signed_in_admins_browser_needs_no_csrf_token(self) -> None:
        client = Client(enforce_csrf_checks=True)
        client.force_login(get_user_model().objects.create_superuser("admin", "admin@example.com", "pw"))
        response = client.post(reverse("workshop:views"), PIECE, content_type="application/json")
        self.assertEqual(response.status_code, 204)


@override_settings(WORKSHOP_READS_SHOWN_FROM=20)
class ReadTotalsViewTestCase(TestCase):
    def setUp(self) -> None:
        patcher = published()
        patcher.start()
        self.addCleanup(patcher.stop)

    def totals(self) -> dict[str, int]:
        response = APIClient().get(reverse("workshop:read-totals"))
        self.assertEqual(response.status_code, 200)
        return response.json()  # type: ignore[no-any-return]

    def add(self, slug: str, language: str, day: date, reads: int) -> None:
        # Views are never sent, so any number of them will do: more than the reads, as the counting keeps them.
        DailyCount.objects.create(slug=slug, language=language, day=day, views=reads * 3, reads=reads)

    def test_adds_up_every_language_and_day(self) -> None:
        self.add("intelligence-from-heat", "pl", date(2026, 12, 1), reads=12)
        self.add("intelligence-from-heat", "en", date(2026, 12, 1), reads=5)
        self.add("intelligence-from-heat", "pl", date(2026, 12, 2), reads=3)
        self.assertEqual(self.totals(), {"intelligence-from-heat": 20})

    def test_a_piece_read_fewer_times_than_the_threshold_is_not_sent(self) -> None:
        self.add("intelligence-from-heat", "pl", date(2026, 12, 1), reads=19)
        self.add("does-diffusion-keep-its-character", "pl", date(2026, 12, 1), reads=25)
        self.assertEqual(self.totals(), {"does-diffusion-keep-its-character": 25})

    def test_the_threshold_comes_from_the_settings(self) -> None:
        self.add("intelligence-from-heat", "pl", date(2026, 12, 1), reads=3)
        with override_settings(WORKSHOP_READS_SHOWN_FROM=3):
            self.assertEqual(self.totals(), {"intelligence-from-heat": 3})
        with override_settings(WORKSHOP_READS_SHOWN_FROM=4):
            self.assertEqual(self.totals(), {})

    def test_a_piece_no_longer_published_is_not_sent(self) -> None:
        self.add("a-withdrawn-piece", "pl", date(2026, 12, 1), reads=50)
        self.assertEqual(self.totals(), {})

    def test_sends_reads_only(self) -> None:
        self.add("intelligence-from-heat", "pl", date(2026, 12, 1), reads=30)
        self.assertEqual(self.totals(), {"intelligence-from-heat": 30})

    def test_may_be_reused_for_a_few_minutes(self) -> None:
        response = APIClient().get(reverse("workshop:read-totals"))
        self.assertEqual(response["Cache-Control"], f"public, max-age={READ_TOTALS_MAX_AGE}")
