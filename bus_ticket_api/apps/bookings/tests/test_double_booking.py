from datetime import timedelta

from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.bookings.models import Booking, TripSeat
from apps.transport.models import Bus, City, Operator, Route, Station, Trip


class BookingAPITest(APITestCase):
    def setUp(self):
        addis = City.objects.create(name_en="Addis Ababa")
        bahir = City.objects.create(name_en="Bahir Dar")
        s1 = Station.objects.create(city=addis, name_en="Autobus Tera")
        s2 = Station.objects.create(city=bahir, name_en="Bahir Dar Terminal")
        route = Route.objects.create(origin_station=s1, destination_station=s2)
        operator = Operator.objects.create(name_en="Selam Bus")
        bus = Bus.objects.create(operator=operator, plate_number="AA-12345", total_seats=10)
        self.trip = Trip.objects.create(
            route=route,
            bus=bus,
            departure_time=timezone.now() + timedelta(days=2),
            price=900,
        )
        self.user1 = User.objects.create_user( # type: ignore
            phone="+251911000001", password="StrongPass123", full_name="User One"
        )
        self.user2 = User.objects.create_user( # type: ignore
            phone="+251911000002", password="StrongPass123", full_name="User Two"
        )
        self.url = reverse("booking-list")

    def payload(self, seats, key=None):
        data = {
            "trip": self.trip.id, # type: ignore
            "passengers": [{"seat_number": s, "passenger_name": f"Passenger {s}"} for s in seats],
        }
        if key:
            data["idempotency_key"] = key
        return data

    def test_seats_are_generated_for_trip(self):
        self.assertEqual(TripSeat.objects.filter(trip=self.trip).count(), 10)

    def test_seat_map_is_public(self):
        response = self.client.get(reverse("trip-seats", args=[self.trip.id])) # type: ignore
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 10) # type: ignore

    def test_booking_requires_login(self):
        response = self.client.post(self.url, self.payload(["1"]), format="json")
        self.assertEqual(response.status_code, 401)

    def test_booking_holds_seats_and_sets_price(self):
        self.client.force_authenticate(user=self.user1) # type: ignore
        response = self.client.post(self.url, self.payload(["1", "2"]), format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["status"], "pending") # type: ignore
        self.assertEqual(float(response.data["total_price"]), 1800.0) # type: ignore
        self.assertEqual(len(response.data["tickets"]), 2) # type: ignore
        self.assertEqual(TripSeat.objects.filter(trip=self.trip, status="held").count(), 2)

    def test_same_seat_cannot_be_booked_twice(self):
        self.client.force_authenticate(user=self.user1) # type: ignore
        self.assertEqual(self.client.post(self.url, self.payload(["5"]), format="json").status_code, 201)

        self.client.force_authenticate(user=self.user2) # type: ignore
        response = self.client.post(self.url, self.payload(["5"]), format="json")
        self.assertEqual(response.status_code, 409)

    def test_failed_booking_does_not_hold_other_seats(self):
        self.client.force_authenticate(user=self.user1) # type: ignore
        self.client.post(self.url, self.payload(["5"]), format="json")

        self.client.force_authenticate(user=self.user2) # type: ignore
        response = self.client.post(self.url, self.payload(["4", "5"]), format="json")
        self.assertEqual(response.status_code, 409)
        # seat 4 must still be free: the whole booking is all-or-nothing
        self.assertEqual(TripSeat.objects.get(trip=self.trip, seat_number="4").status, "available")

    def test_expired_hold_can_be_rebooked(self):
        self.client.force_authenticate(user=self.user1) # type: ignore
        first = self.client.post(self.url, self.payload(["3"]), format="json")
        TripSeat.objects.filter(trip=self.trip, seat_number="3").update(
            hold_expires_at=timezone.now() - timedelta(minutes=1)
        )

        self.client.force_authenticate(user=self.user2) # type: ignore
        response = self.client.post(self.url, self.payload(["3"]), format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(Booking.objects.get(pk=first.data["id"]).status, "expired") # type: ignore

    def test_idempotency_key_prevents_duplicate_booking(self):
        self.client.force_authenticate(user=self.user1) # type: ignore
        first = self.client.post(self.url, self.payload(["6"], key="abc-123"), format="json")
        second = self.client.post(self.url, self.payload(["6"], key="abc-123"), format="json")
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(first.data["id"], second.data["id"]) # type: ignore
        self.assertEqual(Booking.objects.count(), 1)

    def test_cancel_releases_seats(self):
        self.client.force_authenticate(user=self.user1) # type: ignore
        booking = self.client.post(self.url, self.payload(["7"]), format="json")
        response = self.client.post(reverse("booking-cancel", args=[booking.data["id"]])) # type: ignore
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["status"], "cancelled") # type: ignore
        self.assertEqual(TripSeat.objects.get(trip=self.trip, seat_number="7").status, "available")

        # the seat can now be booked by someone else
        self.client.force_authenticate(user=self.user2) # type: ignore
        self.assertEqual(self.client.post(self.url, self.payload(["7"]), format="json").status_code, 201)

    def test_user_cannot_see_another_users_booking(self):
        self.client.force_authenticate(user=self.user1) # type: ignore
        booking = self.client.post(self.url, self.payload(["8"]), format="json")

        self.client.force_authenticate(user=self.user2) # type: ignore
        response = self.client.get(reverse("booking-detail", args=[booking.data["id"]])) # type: ignore
        self.assertEqual(response.status_code, 404)

    def test_invalid_seat_number_rejected(self):
        self.client.force_authenticate(user=self.user1) # type: ignore
        response = self.client.post(self.url, self.payload(["99"]), format="json")
        self.assertEqual(response.status_code, 400)