from datetime import timedelta

from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.bookings.models import Booking, TripSeat
from apps.transport.models import Bus, City, Operator, Route, Station, Trip


class BookingUpdateDeleteTest(APITestCase):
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
        self.user = User.objects.create_user( # type: ignore
            phone="+251911000001", password="StrongPass123", full_name="User One")
        self.other = User.objects.create_user( # pyright: ignore[reportAttributeAccessIssue]
            phone="+251911000002", password="StrongPass123", full_name="User Two")
        self.client.force_authenticate(user=self.user) # type: ignore
        response = self.client.post(
            reverse("booking-list"),
            {"trip": self.trip.id, # type: ignore
             "passengers": [{"seat_number": "1", "passenger_name": "Old Name"}]},
            format="json",
        )
        self.booking_id = response.data["id"] # type: ignore
        self.url = reverse("booking-detail", args=[self.booking_id])

    def patch_name(self, seat="1", name="New Name"):
        return self.client.patch(
            self.url, {"passengers": [{"seat_number": seat, "passenger_name": name}]},
            format="json")

    # ----- PATCH -----
    def test_patch_updates_passenger_name(self):
        response = self.patch_name()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["tickets"][0]["passenger_name"], "New Name") # type: ignore

    def test_patch_unknown_seat_returns_400(self):
        self.assertEqual(self.patch_name(seat="9").status_code, 400)

    def test_patch_empty_name_returns_400(self):
        self.assertEqual(self.patch_name(name="").status_code, 400)

    def test_patch_other_users_booking_returns_404(self):
        self.client.force_authenticate(user=self.other) # type: ignore
        self.assertEqual(self.patch_name().status_code, 404)

    def test_patch_expired_booking_returns_400(self):
        Booking.objects.filter(pk=self.booking_id).update(
            expires_at=timezone.now() - timedelta(minutes=1))
        self.assertEqual(self.patch_name().status_code, 400)

    def test_patch_confirmed_booking_returns_400(self):
        Booking.objects.filter(pk=self.booking_id).update(status="confirmed")
        self.assertEqual(self.patch_name().status_code, 400)

    def test_put_is_not_allowed(self):
        self.assertEqual(self.client.put(self.url, {}, format="json").status_code, 405)

    # ----- DELETE -----
    def test_delete_cancels_booking_and_releases_seat(self):
        response = self.client.delete(self.url)
        self.assertEqual(response.status_code, 204)
        # soft delete: the record is kept, marked cancelled
        self.assertEqual(Booking.objects.get(pk=self.booking_id).status, "cancelled")
        self.assertEqual(
            TripSeat.objects.get(trip=self.trip, seat_number="1").status, "available")

    def test_delete_twice_returns_400(self):
        self.client.delete(self.url)
        self.assertEqual(self.client.delete(self.url).status_code, 400)

    def test_delete_other_users_booking_returns_404(self):
        self.client.force_authenticate(user=self.other) # type: ignore
        self.assertEqual(self.client.delete(self.url).status_code, 404)

    def test_delete_confirmed_booking_returns_400(self):
        Booking.objects.filter(pk=self.booking_id).update(status="confirmed")
        self.assertEqual(self.client.delete(self.url).status_code, 400)

    def test_delete_requires_login(self):
        self.client.force_authenticate(user=None) # type: ignore
        self.assertEqual(self.client.delete(self.url).status_code, 401)