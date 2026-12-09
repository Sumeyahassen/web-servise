from django.conf import settings
from django.db import models
from django.db.models import Q

from apps.core.models import BaseModel
from apps.transport.models import Trip


class TripSeat(BaseModel):
    class Status(models.TextChoices):
        AVAILABLE = "available", "Available"
        HELD = "held", "Held"
        BOOKED = "booked", "Booked"

    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="seats")
    seat_number = models.CharField(max_length=5)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.AVAILABLE)
    held_by_booking = models.ForeignKey(
        "Booking", on_delete=models.SET_NULL, null=True, blank=True, related_name="held_seats"
    )
    hold_expires_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.UniqueConstraint(fields=["trip", "seat_number"], name="unique_seat_per_trip"),
        ]
        indexes = [models.Index(fields=["trip", "status"])]

    def __str__(self):
        return f"Trip {self.trip_id} seat {self.seat_number} ({self.status})" # type: ignore


class Booking(BaseModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        CONFIRMED = "confirmed", "Confirmed"
        EXPIRED = "expired", "Expired"
        CANCELLED = "cancelled", "Cancelled"
        REFUNDED = "refunded", "Refunded"
        COMPLETED = "completed", "Completed"

    reference = models.CharField(max_length=12, unique=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="bookings"
    )
    trip = models.ForeignKey(Trip, on_delete=models.PROTECT, related_name="bookings")
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    idempotency_key = models.CharField(max_length=64, null=True, blank=True)
    expires_at = models.DateTimeField()

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["user", "status"])]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "idempotency_key"],
                condition=Q(idempotency_key__isnull=False),
                name="unique_idempotency_key_per_user",
            ),
        ]

    def __str__(self):
        return f"{self.reference} ({self.status})"


class Ticket(BaseModel):
    class Status(models.TextChoices):
        VALID = "valid", "Valid"
        USED = "used", "Used"
        CANCELLED = "cancelled", "Cancelled"

    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="tickets")
    trip_seat = models.ForeignKey(TripSeat, on_delete=models.PROTECT, related_name="tickets")
    passenger_name = models.CharField(max_length=150)
    passenger_phone = models.CharField(max_length=15, blank=True)
    passenger_id_number = models.CharField(max_length=50, blank=True)
    ticket_code = models.CharField(max_length=20, unique=True, null=True, blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.VALID)
    checked_in_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            # A seat can have only one active ticket; cancelled ones are kept as history
            models.UniqueConstraint(
                fields=["trip_seat"],
                condition=~Q(status="cancelled"),
                name="one_active_ticket_per_seat",
            ),
        ]

    def __str__(self):
        return f"{self.passenger_name} - seat {self.trip_seat.seat_number}"