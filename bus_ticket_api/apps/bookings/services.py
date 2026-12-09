#tripe search
import secrets
import string
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.transport.models import Trip

from .exceptions import SeatUnavailable
from .models import Booking, Ticket, TripSeat


def _generate_reference():
    alphabet = string.ascii_uppercase + string.digits
    while True:
        ref = "".join(secrets.choice(alphabet) for _ in range(10))
        if not Booking.objects.filter(reference=ref).exists():
            return ref


def _is_free(seat, now):
    if seat.status == TripSeat.Status.AVAILABLE:
        return True
    return (
        seat.status == TripSeat.Status.HELD
        and seat.hold_expires_at is not None
        and seat.hold_expires_at <= now
    )


@transaction.atomic
def create_booking(*, user, trip_id, passengers, idempotency_key=None):
    """Hold the requested seats for the user. Returns (booking, created)."""
    now = timezone.now()

    # A retried request must not create a second booking
    if idempotency_key:
        existing = Booking.objects.filter(user=user, idempotency_key=idempotency_key).first()
        if existing:
            return existing, False

    try:
        trip = Trip.objects.get(pk=trip_id, status=Trip.Status.SCHEDULED, departure_time__gt=now)
    except Trip.DoesNotExist:
        raise ValidationError({"trip": "Trip not found or no longer open for booking."})

    seat_numbers = [p["seat_number"] for p in passengers]
    if len(set(seat_numbers)) != len(seat_numbers):
        raise ValidationError({"passengers": "Each seat can appear only once."})

    # Lock the seat rows. Anyone else booking these seats waits here until we finish.
    # Ordering by id keeps the lock order the same for everyone (avoids deadlocks).
    seats = list(
        TripSeat.objects.select_for_update()
        .filter(trip=trip, seat_number__in=seat_numbers)
        .order_by("id")
    )
    if len(seats) != len(seat_numbers):
        raise ValidationError({"passengers": "One or more seat numbers do not exist on this trip."})

    unavailable = [s.seat_number for s in seats if not _is_free(s, now)]
    if unavailable:
        raise SeatUnavailable(f"Seats not available: {', '.join(unavailable)}")

    # Clean up the old, expired holds we are taking over
    old_booking_ids = {
        s.held_by_booking_id
        for s in seats
        if s.status == TripSeat.Status.HELD and s.held_by_booking_id
    }
    if old_booking_ids:
        Booking.objects.filter(pk__in=old_booking_ids, status=Booking.Status.PENDING).update(
            status=Booking.Status.EXPIRED
        )
        Ticket.objects.filter(booking_id__in=old_booking_ids).update(
            status=Ticket.Status.CANCELLED
        )

    expires_at = now + timedelta(minutes=settings.SEAT_HOLD_MINUTES)
    booking = Booking.objects.create(
        reference=_generate_reference(),
        user=user,
        trip=trip,
        total_price=trip.price * len(seats),
        idempotency_key=idempotency_key or None,
        expires_at=expires_at,
    )

    for seat in seats:
        seat.status = TripSeat.Status.HELD
        seat.held_by_booking = booking
        seat.hold_expires_at = expires_at
    TripSeat.objects.bulk_update(seats, ["status", "held_by_booking", "hold_expires_at"])

    seat_by_number = {s.seat_number: s for s in seats}
    Ticket.objects.bulk_create(
        [
            Ticket(
                booking=booking,
                trip_seat=seat_by_number[p["seat_number"]],
                passenger_name=p["passenger_name"],
                passenger_phone=p.get("passenger_phone", ""),
                passenger_id_number=p.get("passenger_id_number", ""),
            )
            for p in passengers
        ]
    )
    return booking, True


@transaction.atomic
def cancel_booking(*, booking_id):
    """Cancel an unpaid booking and release its seats."""
    booking = Booking.objects.select_for_update().get(pk=booking_id)
    if booking.status != Booking.Status.PENDING:
        raise ValidationError("Only unpaid (pending) bookings can be cancelled for now.")

    TripSeat.objects.filter(held_by_booking=booking).update(
        status=TripSeat.Status.AVAILABLE, held_by_booking=None, hold_expires_at=None
    )
    booking.tickets.update(status=Ticket.Status.CANCELLED) # type: ignore
    booking.status = Booking.Status.CANCELLED
    booking.save(update_fields=["status", "updated_at"])
    return booking