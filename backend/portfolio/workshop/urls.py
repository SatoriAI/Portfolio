from django.urls import path

from workshop.api.views import CountView, ReadTotalsView
from workshop.choices import Kinds

app_name = "workshop"

urlpatterns = [
    path("views/", CountView.as_view(kind=Kinds.VIEWS), name="views"),
    path("reads/", CountView.as_view(kind=Kinds.READS), name="reads"),
    path("reads/totals/", ReadTotalsView.as_view(), name="read-totals"),
]
