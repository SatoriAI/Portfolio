from datetime import timedelta
from typing import Any, TypedDict

from django.contrib import admin
from django.db.models import Q, QuerySet, Sum
from django.http import HttpRequest, HttpResponse
from django.utils import timezone, translation

from workshop.choices import Languages
from workshop.models import DailyCount
from workshop.pieces import pieces


class PieceTotals(TypedDict):
    slug: str
    title: str
    views: int
    reads: int
    read_rate: str
    week: int
    month: int
    pl: int
    en: int


def totals(queryset: QuerySet[DailyCount], titles: dict[str, str]) -> list[PieceTotals]:
    """One line per piece over every day: views and reads, the share of views that were reads, the views of the last
    7 and 30 days (today included) and the views in each language; most viewed first."""
    today = timezone.now().date()
    rows = (
        queryset.values("slug")
        .annotate(
            total_views=Sum("views"),
            total_reads=Sum("reads"),
            week=Sum("views", filter=Q(day__gt=today - timedelta(days=7)), default=0),
            month=Sum("views", filter=Q(day__gt=today - timedelta(days=30)), default=0),
            pl=Sum("views", filter=Q(language=Languages.PL), default=0),
            en=Sum("views", filter=Q(language=Languages.EN), default=0),
        )
        .order_by("-total_views", "slug")
    )
    return [
        {
            "slug": row["slug"],
            "title": titles.get(row["slug"], row["slug"]),
            "views": row["total_views"],
            "reads": row["total_reads"],
            "read_rate": f"{row['total_reads'] / row['total_views']:.0%}" if row["total_views"] else "—",
            "week": row["week"],
            "month": row["month"],
            "pl": row["pl"],
            "en": row["en"],
        }
        for row in rows
    ]


@admin.register(DailyCount)
class DailyCountAdmin(admin.ModelAdmin):
    """Headed by every piece's totals; below them, the day-by-day rows, which choosing a piece narrows to it. The
    rows are written only by the site's counting (workshop.counting), so here they can be read and deleted, not
    edited."""

    change_list_template = "admin/workshop/dailycount/change_list.html"
    list_display = ("day", "slug", "language", "views", "reads")
    list_filter = ("slug", "language")
    date_hierarchy = "day"

    def has_add_permission(self, request: HttpRequest) -> bool:
        return False

    def has_change_permission(self, request: HttpRequest, obj: DailyCount | None = None) -> bool:
        return False

    def changelist_view(self, request: HttpRequest, extra_context: dict[str, Any] | None = None) -> HttpResponse:
        locale = Languages.PL if translation.get_language() == Languages.PL else Languages.EN
        context = {"piece_totals": totals(DailyCount.objects.all(), pieces(locale))}
        return super().changelist_view(request, {**(extra_context or {}), **context})
