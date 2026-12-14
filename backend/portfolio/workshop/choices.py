from django.db import models
from django.utils.translation import gettext_lazy as _


class Languages(models.TextChoices):  # pylint: disable=too-many-ancestors
    """The language of the text the visitor was shown, which for a piece written in one language only is that one."""

    PL = "pl", _("Polish")
    EN = "en", _("English")


class Kinds(models.TextChoices):  # pylint: disable=too-many-ancestors
    """What a visitor did with a piece. Each value is the name of the DailyCount field it adds to."""

    VIEWS = "views", _("Views")
    READS = "reads", _("Reads")
