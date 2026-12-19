from datetime import timedelta
from decimal import Decimal
from unittest.mock import patch

from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase, override_settings

from apps.accounts.models import User
from apps.bookings import services as booking_services
from apps.bookings.models import Booking, TripSeat
from apps.payments.models import Payment
from apps.transport.models import Bus, City, Operator, Route, Station, Trip

CHECKOUT = ("https://checkout.chapa.co/test", {"status": "success"})


def verified(amount="900.00", status="success"):
    return {"status": status, "amount": Decimal(amount), "currency": "ETB",
            "reference": "CHREF1", "raw": {}}


class PaymentFlowTest(APITestCase):
    def setUp(self):
        a, b = City.objects.create(name_en="Addis Ababa"), City.objects.create(name_en="Bahir Dar")
        s1 = Station.objects.create(city=a, name_en="Autobus Tera")
        s2 = Station.objects.create(city=b, name_en="Terminal")
        route = Route.objects.create(origin_station=s1, destination_station=s2)
        bus = Bus.objects.create(
            operator=Operator.objects.create(name_en="Selam Bus"),
            plate_number="AA-1", total_seats=10,
        )
        self.trip = Trip.objects.create(
            route=route, bus=bus, price=900,
            departure_time=timezone.now() + timedelta(days=2),
        )
        self.user = User.objects.create_user(
            phone="+251911000001", password="StrongPass123", full_name="Abebe Kebede")
        self.other = User.objects.create_user(
            phone="+251911000002", password="StrongPass123", full_name="Other User")
        self.booking, _ = booking_services.create_booking(
            user=self.user, trip_id=self.trip.id,
            passengers=[{"seat_number": "1", "passenger_name": "Abebe"}],
        )
        self.client.force_authenticate(user=self.user)

    def initiate(self):
        with patch("apps.payments.services.chapa.initialize", return_value=CHECKOUT):
            return self.client.post(
                reverse("payment-initiate"), {"booking": self.booking.id}, format="json")

    def status_url(self, tx_ref):
        return reverse("payment-status", args=[tx_ref])

    def test_initiate_creates_payment(self):
        response = self.initiate()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["status"], "initiated")
        self.assertTrue(response.data["checkout_url"].startswith("https://"))

    def test_initiate_reuses_open_payment(self):
        self.initiate()
        self.initiate()
        self.assertEqual(Payment.objects.count(), 1)

    def test_cannot_pay_for_someone_elses_booking(self):
        self.client.force_authenticate(user=self.other)
        self.assertEqual(self.initiate().status_code, 404)

    def test_success_confirms_booking_and_issues_ticket_codes(self):
        tx_ref = self.initiate().data["tx_ref"]
        with patch("apps.payments.services.chapa.verify", return_value=verified()):
            response = self.client.get(self.status_url(tx_ref))
        self.assertEqual(response.data["status"], "success")
        self.booking.refresh_from_db()
        self.assertEqual(self.booking.status, "confirmed")
        self.assertEqual(TripSeat.objects.get(trip=self.trip, seat_number="1").status, "booked")
        self.assertTrue(self.booking.tickets.first().ticket_code.startswith("BT"))

    def test_wrong_amount_does_not_confirm(self):
        tx_ref = self.initiate().data["tx_ref"]
        with patch("apps.payments.services.chapa.verify", return_value=verified("10.00")):
            response = self.client.get(self.status_url(tx_ref))
        self.assertEqual(response.data["status"], "needs_review")
        self.booking.refresh_from_db()
        self.assertEqual(self.booking.status, "pending")
        self.assertIsNone(self.booking.tickets.first().ticket_code)

    def test_pending_payment_stays_initiated(self):
        tx_ref = self.initiate().data["tx_ref"]
        with patch("apps.payments.services.chapa.verify",
                   return_value={"status": "pending", "raw": {}}):
            response = self.client.get(self.status_url(tx_ref))
        self.assertEqual(response.data["status"], "initiated")

    def test_unpaid_checkout_stays_initiated_while_hold_active(self):
        tx_ref = self.initiate().data["tx_ref"]
        with patch("apps.payments.services.chapa.verify",
                   return_value=verified(status="failed/cancelled")):
            response = self.client.get(self.status_url(tx_ref))
        self.assertEqual(response.data["status"], "initiated")

    def test_unpaid_payment_marked_failed_after_hold_expires(self):
        tx_ref = self.initiate().data["tx_ref"]
        Booking.objects.filter(pk=self.booking.pk).update(
            expires_at=timezone.now() - timedelta(minutes=1)
        )
        with patch("apps.payments.services.chapa.verify",
                   return_value=verified(status="failed/cancelled")):
            response = self.client.get(self.status_url(tx_ref))
        self.assertEqual(response.data["status"], "failed")

    def test_confirming_twice_is_harmless(self):
        tx_ref = self.initiate().data["tx_ref"]
        with patch("apps.payments.services.chapa.verify", return_value=verified()) as mock_verify:
            self.client.get(self.status_url(tx_ref))
            self.client.get(self.status_url(tx_ref))
        self.assertEqual(mock_verify.call_count, 1)
        self.assertEqual(self.booking.tickets.exclude(ticket_code=None).count(), 1)

    @override_settings(CHAPA_WEBHOOK_SECRET="")
    def test_webhook_confirms_payment(self):
        tx_ref = self.initiate().data["tx_ref"]
        self.client.force_authenticate(user=None)  # Chapa's server is not logged in
        with patch("apps.payments.services.chapa.verify", return_value=verified()):
            response = self.client.post(
                reverse("chapa-webhook"), {"tx_ref": tx_ref}, format="json")
        self.assertEqual(response.status_code, 200)
        self.booking.refresh_from_db()
        self.assertEqual(self.booking.status, "confirmed")

    @override_settings(CHAPA_WEBHOOK_SECRET="top-secret")
    def test_webhook_with_bad_signature_is_rejected(self):
        tx_ref = self.initiate().data["tx_ref"]
        self.client.force_authenticate(user=None)
        with patch("apps.payments.services.chapa.verify", return_value=verified()):
            response = self.client.post(
                reverse("chapa-webhook"), {"tx_ref": tx_ref}, format="json",
                HTTP_X_CHAPA_SIGNATURE="forged")
        self.assertEqual(response.status_code, 400)
        self.booking.refresh_from_db()
        self.assertEqual(self.booking.status, "pending")

    def test_payment_after_seat_was_lost_needs_review(self):
        tx_ref = self.initiate().data["tx_ref"]
        # hold expires and another user takes the seat
        TripSeat.objects.filter(trip=self.trip, seat_number="1").update(
            hold_expires_at=timezone.now() - timedelta(minutes=1))
        booking_services.create_booking(
            user=self.other, trip_id=self.trip.id,
            passengers=[{"seat_number": "1", "passenger_name": "Other"}],
        )
        with patch("apps.payments.services.chapa.verify", return_value=verified()):
            response = self.client.get(self.status_url(tx_ref))
        self.assertEqual(response.data["status"], "needs_review")
        self.assertEqual(Booking.objects.get(pk=self.booking.pk).status, "expired")