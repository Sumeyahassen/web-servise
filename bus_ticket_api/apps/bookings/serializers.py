from django.utils import timezone
from rest_framework import serializers

from .models import Booking, Ticket, TripSeat


class TripSeatSerializer(serializers.ModelSerializer):
    status = serializers.SerializerMethodField()

    class Meta:
        model = TripSeat
        fields = ["seat_number", "status"]

    def get_status(self, obj):
        if obj.status == TripSeat.Status.BOOKED:
            return "booked"
        if (
            obj.status == TripSeat.Status.HELD
            and obj.hold_expires_at
            and obj.hold_expires_at > timezone.now()
        ):
            return "held"
        return "available"


class PassengerInputSerializer(serializers.Serializer):
    seat_number = serializers.CharField(max_length=5)
    passenger_name = serializers.CharField(max_length=150)
    passenger_phone = serializers.CharField(max_length=15, required=False, allow_blank=True)
    passenger_id_number = serializers.CharField(max_length=50, required=False, allow_blank=True)


class BookingCreateSerializer(serializers.Serializer):
    trip = serializers.IntegerField()
    passengers = PassengerInputSerializer(many=True, min_length=1, max_length=5)
    idempotency_key = serializers.CharField(max_length=64, required=False)


class TicketSerializer(serializers.ModelSerializer):
    seat_number = serializers.CharField(source="trip_seat.seat_number", read_only=True)

    class Meta:
        model = Ticket
        fields = [
            "id",
            "seat_number",
            "passenger_name",
            "passenger_phone",
            "ticket_code",
            "status",
        ]


class BookingSerializer(serializers.ModelSerializer):
    tickets = TicketSerializer(many=True, read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "reference",
            "trip",
            "status",
            "total_price",
            "expires_at",
            "created_at",
            "tickets",
        ]
class PassengerUpdateSerializer(serializers.Serializer):
    seat_number = serializers.CharField(max_length=5)
    passenger_name = serializers.CharField(max_length=150, required=False)
    passenger_phone = serializers.CharField(max_length=15, required=False, allow_blank=True)
    passenger_id_number = serializers.CharField(max_length=50, required=False, allow_blank=True)


class BookingUpdateSerializer(serializers.Serializer):
    passengers = PassengerUpdateSerializer(many=True, min_length=1, max_length=5)