from django.db import models
from django.utils.translation import gettext_lazy as _

from workshop.choices import Languages


class DailyCount(models.Model):
    """How many visitors opened one workshop piece on one day (UTC), and how many of them read it, in one language.

    Only the counts are kept: no address, session or browser. The piece itself is a Markdown file in the frontend, so
    the slug is all the backend holds of it (see workshop.pieces for its title)."""

    slug = models.SlugField(_("Piece"), max_length=100)
    language = models.CharField(_("Language"), max_length=2, choices=Languages)
    day = models.DateField(_("Day"))
    views = models.PositiveIntegerField(_("Views"), default=0)
    reads = models.PositiveIntegerField(_("Reads"), default=0)

    class Meta:
        verbose_name = _("Views and reads")
        verbose_name_plural = _("Views and reads")
        ordering = ["-day", "slug", "language"]
        constraints = [
            models.UniqueConstraint(fields=["slug", "language", "day"], name="workshop_one_count_per_piece_day"),
        ]

    def __str__(self) -> str:
        return f"{self.slug} ({self.language}), {self.day}"
