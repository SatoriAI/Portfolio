from collections.abc import Mapping

from drf_spectacular.utils import OpenApiResponse, extend_schema, inline_serializer
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from utils.functions import client_ip
from workshop.choices import Kinds, Languages
from workshop.counting import count
from workshop.pieces import pieces

PIECE = inline_serializer(
    "WorkshopPiece",
    {"slug": serializers.CharField(), "language": serializers.ChoiceField(choices=Languages.choices)},
)


@extend_schema(
    tags=["Workshop"],
    request=PIECE,
    responses={
        204: OpenApiResponse(description="Taken: counted, or already counted for this visitor within the hour."),
        400: OpenApiResponse(description="The body names no piece and language."),
        404: OpenApiResponse(description="No such piece is published."),
    },
)
class CountView(APIView):
    """One visit to a workshop piece, or one read of it, sent by the piece's page. The answer says nothing of the
    counts, which only the admin shows; nor whether this one was counted."""

    # No cookies are read here, so none can be ridden: without this, DRF's session authentication would ask a
    # signed-in admin's browser for a CSRF token.
    authentication_classes: list[type] = []
    permission_classes = [AllowAny]
    kind = Kinds.VIEWS

    def post(self, request: Request) -> Response:
        body = request.data if isinstance(request.data, Mapping) else {}
        slug, language = body.get("slug"), body.get("language")
        if not isinstance(slug, str) or not isinstance(language, str) or language not in Languages.values:
            return Response({"code": "invalid_piece"}, status=status.HTTP_400_BAD_REQUEST)
        if slug not in pieces():
            return Response({"code": "unknown_piece"}, status=status.HTTP_404_NOT_FOUND)
        count(self.kind, slug, Languages(language), client_ip(request))
        return Response(status=status.HTTP_204_NO_CONTENT)
