from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.transport.models import Bus, City, Operator, Route, Station, Trip

# city: (Amharic name, station name, approx road km from Addis Ababa, approx minutes)
DESTINATIONS = {
    "Bahir Dar": ("ባሕር ዳር", "Bahir Dar Terminal", 565, 600),
    "Hawassa": ("ሐዋሳ", "Hawassa Terminal", 275, 300),
    "Adama": ("አዳማ", "Adama Terminal", 100, 120),
    "Dire Dawa": ("ድሬ ዳዋ", "Dire Dawa Terminal", 515, 600),
    "Gondar": ("ጎንደር", "Gondar Terminal", 725, 780),
    "Mekelle": ("መቀሌ", "Mekelle Terminal", 780, 840),
    "Jimma": ("ጅማ", "Jimma Terminal", 350, 420),
}
DEPARTURE_HOURS = [6, 13]  # two departures a day, each with its own bus
DAYS_AHEAD = 7


class Command(BaseCommand):
    help = "Create sample cities, routes, buses and upcoming trips (safe to run again)"

    def handle(self, *args, **options):
        operators = [
            Operator.objects.get_or_create(
                name_en="Selam Bus", defaults={"name_am": "ሰላም ባስ"}
            )[0],
            Operator.objects.get_or_create(
                name_en="Sky Bus", defaults={"name_am": "ስካይ ባስ"}
            )[0],
        ]

        addis, _ = City.objects.get_or_create(name_en="Addis Ababa", defaults={"name_am": "አዲስ አበባ"})
        addis_station, _ = Station.objects.get_or_create(city=addis, name_en="Autobus Tera")

        today = timezone.localtime().replace(hour=0, minute=0, second=0, microsecond=0)
        created_trips = 0

        for name, (name_am, station_name, km, minutes) in DESTINATIONS.items():
            city, _ = City.objects.get_or_create(name_en=name, defaults={"name_am": name_am})
            station, _ = Station.objects.get_or_create(city=city, name_en=station_name)

            for origin, dest, direction in (
                (addis_station, station, "out"),
                (station, addis_station, "back"),
            ):
                route, _ = Route.objects.get_or_create(
                    origin_station=origin,
                    destination_station=dest,
                    defaults={"distance_km": km, "estimated_duration_min": minutes},
                )
                price = max(100, round(km * 1.6 / 10) * 10)

                for slot, hour in enumerate(DEPARTURE_HOURS):
                    plate = f"{name[:3].upper()}-{direction[0].upper()}{slot + 1}"
                    bus, _ = Bus.objects.get_or_create(
                        plate_number=plate,
                        defaults={
                            "operator": operators[slot % len(operators)],
                            "bus_type": "vip" if slot else "standard",
                            "total_seats": 45,
                            "amenities": "AC, USB charging",
                        },
                    )
                    for day in range(1, DAYS_AHEAD + 1):
                        departure = today + timedelta(days=day, hours=hour)
                        _, created = Trip.objects.get_or_create(
                            route=route,
                            bus=bus,
                            departure_time=departure,
                            defaults={
                                "arrival_time": departure + timedelta(minutes=minutes),
                                "price": price,
                            },
                        )
                        created_trips += int(created)

        self.stdout.write(self.style.SUCCESS(f"Done. New trips created: {created_trips}"))
        self.stdout.write(f"Total upcoming trips: {Trip.objects.filter(status='scheduled').count()}")