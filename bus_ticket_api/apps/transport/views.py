from django.utils import timezone
from rest_framework import viewsets

from apps.core.permissions import IsAdminOrReadOnly, is_admin_user

from .filters import TripFilter
from .models import Bus, City, Operator, Route, Station, Trip
from .serializers import (
    BusSerializer,
    CitySerializer,
    OperatorSerializer,
    RouteSerializer,
    StationSerializer,
    TripSerializer,
)


class CityViewSet(viewsets.ModelViewSet):
    queryset = City.objects.all()
    serializer_class = CitySerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ["name_en", "name_am"]


class StationViewSet(viewsets.ModelViewSet):
    queryset = Station.objects.filter(is_active=True).select_related("city")
    serializer_class = StationSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["city"]
    search_fields = ["name_en", "name_am"]


class OperatorViewSet(viewsets.ModelViewSet):
    queryset = Operator.objects.filter(is_active=True)
    serializer_class = OperatorSerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ["name_en", "name_am"]


class RouteViewSet(viewsets.ModelViewSet):
    queryset = Route.objects.filter(is_active=True).select_related(
        "origin_station__city", "destination_station__city"
    )
    serializer_class = RouteSerializer
    permission_classes = [IsAdminOrReadOnly]


class BusViewSet(viewsets.ModelViewSet):
    queryset = Bus.objects.filter(is_active=True).select_related("operator")
    serializer_class = BusSerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ["plate_number", "operator__name_en"]


class TripViewSet(viewsets.ModelViewSet):
    serializer_class = TripSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_class = TripFilter
    ordering_fields = ["departure_time", "price"]
    ordering = ["departure_time"]

    def get_queryset(self):
        base = Trip.objects.select_related(
            "route__origin_station__city",
            "route__destination_station__city",
            "bus__operator",
        )
        if is_admin_user(self.request.user) and (
            self.action != "list" or self.request.query_params.get("include_all") == "true"
        ):
            return base
        return base.filter(
            status=Trip.Status.SCHEDULED,
            departure_time__gte=timezone.now(),
        )
