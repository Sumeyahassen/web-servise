from django.utils import timezone
from rest_framework import viewsets

from .filters import TripFilter
from .models import City, Operator, Route, Station, Trip
from .serializers import (
    CitySerializer,
    OperatorSerializer,
    RouteSerializer,
    StationSerializer,
    TripSerializer,
)


class CityViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = City.objects.all()
    serializer_class = CitySerializer
    search_fields = ["name_en", "name_am"]


class StationViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Station.objects.filter(is_active=True).select_related("city")
    serializer_class = StationSerializer
    filterset_fields = ["city"]
    search_fields = ["name_en", "name_am"]


class OperatorViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Operator.objects.filter(is_active=True)
    serializer_class = OperatorSerializer
    search_fields = ["name_en", "name_am"]


class RouteViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Route.objects.filter(is_active=True).select_related(
        "origin_station__city", "destination_station__city"
    )
    serializer_class = RouteSerializer


class TripViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TripSerializer
    filterset_class = TripFilter
    ordering_fields = ["departure_time", "price"]
    ordering = ["departure_time"]

    def get_queryset(self):
        return (
            Trip.objects.filter(
                status=Trip.Status.SCHEDULED,
                departure_time__gte=timezone.now(),
            )
            .select_related(
                "route__origin_station__city",
                "route__destination_station__city",
                "bus__operator",
            )
        )