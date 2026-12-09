from django.shortcuts import get_object_or_404
from rest_framework import generics, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from apps.transport.models import Trip

from . import services
from .models import Booking, TripSeat
from .serializers import BookingCreateSerializer, BookingSerializer, TripSeatSerializer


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

    def get_queryset(self):
        # Users only ever see their own bookings
        return (
            Booking.objects.filter(user=self.request.user)
            .select_related("trip")
            .prefetch_related("tickets__trip_seat")
        )

    def get_serializer_class(self):
        if self.action == "create":
            return BookingCreateSerializer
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

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        booking = self.get_object()  # 404 if it is not the user's booking
        booking = services.cancel_booking(booking_id=booking.pk)
        return Response(BookingSerializer(booking).data)