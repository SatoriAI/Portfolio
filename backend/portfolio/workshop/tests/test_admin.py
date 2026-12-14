from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse
from django.utils import timezone

from workshop.admin import totals
from workshop.models import DailyCount
from workshop.tests.helpers import published


class TotalsTestCase(TestCase):
    def test_adds_up_every_day_and_language_per_piece(self) -> None:
        today = timezone.now().date()
        for days_ago, language, views, reads in [(0, "pl", 4, 2), (6, "en", 2, 1), (7, "pl", 3, 0), (30, "pl", 1, 1)]:
            DailyCount.objects.create(
                slug="heat", language=language, day=today - timedelta(days=days_ago), views=views, reads=reads
            )
        DailyCount.objects.create(slug="quiet", language="en", day=today, views=0, reads=0)

        self.assertEqual(
            totals(DailyCount.objects.all(), {"heat": "Intelligence from heat"}),
            [
                {
                    "slug": "heat",
                    "title": "Intelligence from heat",
                    "views": 10,
                    "reads": 4,
                    "read_rate": "40%",
                    "week": 6,
                    "month": 9,
                    "pl": 8,
                    "en": 2,
                },
                # No title once the piece is gone from the site, and no rate without views.
                {
                    "slug": "quiet",
                    "title": "quiet",
                    "views": 0,
                    "reads": 0,
                    "read_rate": "—",
                    "week": 0,
                    "month": 0,
                    "pl": 0,
                    "en": 0,
                },
            ],
        )


# Without DEBUG the admin's CSS is looked up in collectstatic's manifest, which a test run has not built.
@override_settings(
    STORAGES={
        **settings.STORAGES,
        "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"},
    }
)
class DailyCountAdminTestCase(TestCase):
    def setUp(self) -> None:
        self.client.force_login(get_user_model().objects.create_superuser("admin", "admin@example.com", "pw"))
        self.row = DailyCount.objects.create(
            slug="intelligence-from-heat", language="pl", day=timezone.now().date(), views=5, reads=2
        )

    def test_the_list_opens_with_each_pieces_totals_under_its_title(self) -> None:
        with published():
            response = self.client.get(reverse("admin:workshop_dailycount_changelist"))
        self.assertContains(response, '<a href="?slug=intelligence-from-heat">Intelligence from heat</a>', html=True)
        self.assertContains(response, "<td>40%</td>", html=True)

    def test_choosing_a_piece_lists_its_days(self) -> None:
        DailyCount.objects.create(slug="other", language="en", day=self.row.day, views=1)
        with published():
            response = self.client.get(reverse("admin:workshop_dailycount_changelist"), {"slug": "other"})
        self.assertEqual(list(response.context["cl"].result_list), list(DailyCount.objects.filter(slug="other")))

    def test_counts_can_be_read_and_deleted_but_not_written(self) -> None:
        change = self.client.get(reverse("admin:workshop_dailycount_change", args=[self.row.pk]))
        self.assertEqual(change.status_code, 200)
        self.assertNotContains(change, 'name="_save"')
        self.assertEqual(self.client.get(reverse("admin:workshop_dailycount_add")).status_code, 403)
        self.assertEqual(
            self.client.get(reverse("admin:workshop_dailycount_delete", args=[self.row.pk])).status_code, 200
        )
