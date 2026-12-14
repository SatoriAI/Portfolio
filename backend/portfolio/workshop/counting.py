"""Adding a visit or a read to a piece's count for the day.

A visitor is known for a while by their address, as an HMAC under the site's secret key, kept in the vex cache (Redis
in production) and nowhere else:

- a visit counts once per visitor and piece an hour;
- a read counts only against a visit counted for that visitor and piece in the last OPEN_SECONDS, and uses it up. So a
  piece never has more reads than visits, whatever the tabs, retries or shared addresses: a read with no visit behind
  it (its report lost, or a second tab within the hour) is not counted.

A request without an address (the proxy's header missing, see utils.functions.client_ip) is counted without either
check, as is any while Redis is down: a count a little high beats none."""

from django.db.models import F
from django.utils import timezone
from django.utils.crypto import salted_hmac

from vex.utils.cache import CacheUnavailable, cache
from workshop.choices import Kinds, Languages
from workshop.models import DailyCount

ONCE_PER_SECONDS = 60 * 60
# How long after a visit its read may come: a tab left open overnight and finished in the morning still counts.
OPEN_SECONDS = 24 * 60 * 60


def count(kind: Kinds, slug: str, language: Languages, ip: str | None) -> bool:
    """Adds one to the day's count, unless the checks above say this visitor's report is not to be counted; returns
    whether it did."""
    if ip is not None and not _counts(kind, slug, ip):
        return False
    row, _ = DailyCount.objects.get_or_create(slug=slug, language=language, day=timezone.now().date())
    # An UPDATE adding to the column, so two requests at once both count.
    DailyCount.objects.filter(pk=row.pk).update(**{kind.value: F(kind.value) + 1})
    return True


def _counts(kind: Kinds, slug: str, ip: str) -> bool:
    visitor = salted_hmac("workshop.counting", ip).hexdigest()
    opened = f"workshop:open:{slug}:{visitor}"
    try:
        if kind is Kinds.VIEWS:
            if not cache.add(f"workshop:views:{slug}:{visitor}", 1, ONCE_PER_SECONDS):
                return False
            cache.set(opened, 1, OPEN_SECONDS)
            return True
        # Deleting is the check: of two reads at once, only one finds the visit.
        return bool(cache.delete(opened))
    except CacheUnavailable:
        return True  # the breaker has logged it
