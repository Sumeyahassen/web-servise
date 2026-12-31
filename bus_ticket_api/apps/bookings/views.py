from django.shortcuts import get_object_or_404
from rest_framework import generics, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.core.permissions import IsAdminRole
from apps.transport.models import Trip

from . import services
from .models import Booking, TripSeat
from .serializers import (
    BookingCreateSerializer,
    BookingSerializer,
    BookingUpdateSerializer,
    TripSeatSerializer,
)


class TripSeatListView(generics.ListAPIView):
    """Public seat map for one trip."""

    serializer_class = TripSeatSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    pagination_class = None
    filter_backends = []

    def get_queryset(self):
        trip = get_object_or_404(Trip, pk=self.kwargs["trip_id"])
        return TripSeat.objects.filter(trip=trip).order_by("id")


class BookingViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    permission_classes = [IsAuthenticated]
    filter_backends = []
    http_method_names = ["get", "post", "patch", "delete", "head", "options"]  # no PUT

    def get_queryset(self):
        # Users only ever see their own bookings (someone else's booking gives 404)
        return (
            Booking.objects.filter(user=self.request.user)
            .select_related("trip")
            .prefetch_related("tickets__trip_seat")
        )

    def get_serializer_class(self):
        if self.action == "create":
            return BookingCreateSerializer
        if self.action == "partial_update":
            return BookingUpdateSerializer
        return BookingSerializer

    def create(self, request, *args, **kwargs):
        serializer = BookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        booking, created = services.create_booking(
            user=request.user,
            trip_id=data["trip"], # type: ignore
            passengers=data["passengers"], # type: ignore
            idempotency_key=data.get("idempotency_key"), # type: ignore
        )
        return Response(
            BookingSerializer(booking).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    def partial_update(self, request, *args, **kwargs):
        """PATCH: edit passenger details on an unpaid booking."""
        booking = self.get_object()
        serializer = BookingUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = services.update_passengers(
            booking_id=booking.pk, passengers=serializer.validated_data["passengers"]
        )
        return Response(BookingSerializer(booking).data)

    def destroy(self, request, *args, **kwargs):
        """DELETE: cancel an unpaid booking and release its seats."""
        booking = self.get_object()
        services.cancel_booking(booking_id=booking.pk)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        booking = services.cancel_booking(booking_id=booking.pk)
        return Response(BookingSerializer(booking).data)

    @action(detail=False, methods=["get"], permission_classes=[IsAdminRole], url_path="all")
    def all_bookings(self, request):
        """Admin-only list of all bookings across users."""
        qs = (
            Booking.objects.all()
            .select_related("trip__route__origin_station__city", "trip__route__destination_station__city")
            .prefetch_related("tickets__trip_seat")
            .order_by("-created_at")
        )
        page = self.paginate_queryset(qs)
        if page is not None:
            return self.get_paginated_response(BookingSerializer(page, many=True).data)
        return Response(BookingSerializer(qs, many=True).data)