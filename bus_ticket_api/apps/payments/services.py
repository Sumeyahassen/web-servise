import logging
import secrets
import string

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import APIException, ValidationError

from apps.bookings.models import Booking, Ticket, TripSeat

from .gateways import chapa
from .gateways.chapa import ChapaError
from .models import Payment

logger = logging.getLogger(__name__)


class PaymentGatewayError(APIException):
    status_code = 502
    default_detail = "The payment provider is not available right now. Please try again."
    default_code = "payment_gateway_error"


def _local_phone(phone):
    """+251911223344 -> 0911223344"""
    return "0" + phone[4:] if phone.startswith("+251") else phone


def _ticket_code():
    alphabet = string.ascii_uppercase + string.digits
    while True:
        code = "BT" + "".join(secrets.choice(alphabet) for _ in range(8))
        if not Ticket.objects.filter(ticket_code=code).exists():
            return code


def initiate_payment(*, booking, user):
    if booking.status != Booking.Status.PENDING or booking.expires_at <= timezone.now():
        raise ValidationError("This booking can no longer be paid. Please book again.")

    # Reuse an unfinished payment instead of creating duplicates
    existing = booking.payments.filter(status=Payment.Status.INITIATED).exclude(
        checkout_url=""
    ).first()
    if existing:
        return existing

    tx_ref = f"BT-{booking.reference}-{secrets.token_hex(4)}"
    names = user.full_name.split()
    first_name = names[0] if names else "Passenger"
    last_name = " ".join(names[1:]) or first_name

    try:
        checkout_url, raw = chapa.initialize(
            tx_ref=tx_ref,
            amount=booking.total_price,
            first_name=first_name,
            last_name=last_name,
            phone_number=_local_phone(user.phone),
            email=user.email,
            description=f"Booking {booking.reference}",
        )
    except ChapaError as exc:
        logger.error("Chapa initialize failed for booking %s: %s", booking.reference, exc)
        raise PaymentGatewayError()

    return Payment.objects.create(
        booking=booking,
        tx_ref=tx_ref,
        amount=booking.total_price,
        checkout_url=checkout_url,
        raw_response=raw,
    )


def confirm_payment(tx_ref):
    """Verify with Chapa, then confirm the booking. Safe to call many times."""
    payment = Payment.objects.get(tx_ref=tx_ref)
    if payment.status != Payment.Status.INITIATED:
        return payment  # already decided

    # Network call happens outside the transaction so no database locks are held
    try:
        verified = chapa.verify(tx_ref)
    except ChapaError as exc:
        logger.error("Chapa verify failed for %s: %s", tx_ref, exc)
        return payment

    if verified["status"] == "pending":
        return payment
    if verified["status"] != "success":
        # Chapa says "failed/cancelled" while a checkout is open but unpaid,
        # so it is only final once the seat hold has ended
        if timezone.now() < payment.booking.expires_at:
            return payment
    with transaction.atomic():
        payment = Payment.objects.select_for_update().get(tx_ref=tx_ref)
        if payment.status != Payment.Status.INITIATED:
            return payment

        payment.raw_response = verified.get("raw")

        if verified["status"] != "success":
            payment.status = Payment.Status.FAILED
            payment.save(update_fields=["status", "raw_response", "updated_at"])
            return payment

        # Money was taken: make sure it is the right amount before giving tickets
        if verified.get("amount") != payment.amount or verified.get("currency") != payment.currency:
            logger.warning("Amount mismatch on %s: %s", tx_ref, verified)
            payment.status = Payment.Status.NEEDS_REVIEW
            payment.save(update_fields=["status", "raw_response", "updated_at"])
            return payment

        booking = Booking.objects.select_for_update().get(pk=payment.booking_id) # type: ignore
        tickets = list(booking.tickets.exclude(status=Ticket.Status.CANCELLED)) # type: ignore
        seats = list(
            TripSeat.objects.select_for_update().filter(
                held_by_booking=booking, status=TripSeat.Status.HELD
            )
        )

        # Paid, but the seats were lost (hold expired and someone else booked them)
        if booking.status != Booking.Status.PENDING or len(seats) != len(tickets):
            logger.warning("Paid booking %s lost its seats", booking.reference)
            payment.status = Payment.Status.NEEDS_REVIEW
            payment.paid_at = timezone.now()
            payment.provider_reference = verified.get("reference", "")
            payment.save()
            return payment

        for seat in seats:
            seat.status = TripSeat.Status.BOOKED
            seat.hold_expires_at = None
        TripSeat.objects.bulk_update(seats, ["status", "hold_expires_at"])

        for ticket in tickets:
            ticket.ticket_code = _ticket_code()
        Ticket.objects.bulk_update(tickets, ["ticket_code"])

        booking.status = Booking.Status.CONFIRMED
        booking.save(update_fields=["status", "updated_at"])

        payment.status = Payment.Status.SUCCESS
        payment.paid_at = timezone.now()
        payment.provider_reference = verified.get("reference", "")
        payment.save()
        return payment