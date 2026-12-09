
from datetime import timedelta

from django.urls import reverse
from django.utils import timezone
from rest_framework.test import APITestCase

from apps.transport.models import Bus, City, Operator, Route, Station, Trip


class TripSearchTest(APITestCase):
    def setUp(self):
        addis = City.objects.create(name_en="Addis Ababa")
        bahir = City.objects.create(name_en="Bahir Dar")
        s1 = Station.objects.create(city=addis, name_en="Autobus Tera")
        s2 = Station.objects.create(city=bahir, name_en="Bahir Dar Terminal")
        route = Route.objects.create(origin_station=s1, destination_station=s2)
        operator = Operator.objects.create(name_en="Selam Bus")
        bus = Bus.objects.create(operator=operator, plate_number="AA-12345", total_seats=45)
        Trip.objects.create(
            route=route,
            bus=bus,
            departure_time=timezone.now() + timedelta(days=2),
            price=900,
        )

    def test_search_by_cities(self):
        url = reverse("trip-list")
        response = self.client.get(url, {"from_city": "Addis Ababa", "to_city": "Bahir Dar"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1) # type: ignore

    def test_search_wrong_city_returns_empty(self):
        url = reverse("trip-list")
        response = self.client.get(url, {"from_city": "Hawassa"})
        self.assertEqual(response.data["count"], 0) # type: ignore