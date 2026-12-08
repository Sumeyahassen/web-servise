from django.db import models
from django.db.models import F, Q

from apps.core.models import BaseModel


class Operator(BaseModel):
    name_en = models.CharField(max_length=150)
    name_am = models.CharField(max_length=150, blank=True)
    logo = models.ImageField(upload_to="operators/", blank=True, null=True)
    contact_phone = models.CharField(max_length=15, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name_en"]

    def __str__(self):
        return self.name_en


class City(BaseModel):
    name_en = models.CharField(max_length=100, unique=True)
    name_am = models.CharField(max_length=100, blank=True)

    class Meta:
        verbose_name_plural = "cities"
        ordering = ["name_en"]

    def __str__(self):
        return self.name_en


class Station(BaseModel):
    city = models.ForeignKey(City, on_delete=models.PROTECT, related_name="stations")
    name_en = models.CharField(max_length=150)
    name_am = models.CharField(max_length=150, blank=True)
    address = models.CharField(max_length=255, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["city__name_en", "name_en"]
        constraints = [
            models.UniqueConstraint(fields=["city", "name_en"], name="unique_station_per_city"),
        ]

    def __str__(self):
        return f"{self.name_en}, {self.city.name_en}"


class Route(BaseModel):
    origin_station = models.ForeignKey(
        Station, on_delete=models.PROTECT, related_name="routes_from"
    )
    destination_station = models.ForeignKey(
        Station, on_delete=models.PROTECT, related_name="routes_to"
    )
    distance_km = models.PositiveIntegerField(null=True, blank=True)
    estimated_duration_min = models.PositiveIntegerField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["origin_station", "destination_station"], name="unique_route"
            ),
            models.CheckConstraint(
                condition=~Q(origin_station=F("destination_station")),
                name="route_origin_differs_from_destination",
            ),
        ]

    def __str__(self):
        return f"{self.origin_station} -> {self.destination_station}"


class Bus(BaseModel):
    class BusType(models.TextChoices):
        STANDARD = "standard", "Standard"
        VIP = "vip", "VIP"
        MINIBUS = "minibus", "Minibus"

    operator = models.ForeignKey(Operator, on_delete=models.PROTECT, related_name="buses")
    plate_number = models.CharField(max_length=20, unique=True)
    bus_type = models.CharField(max_length=20, choices=BusType.choices, default=BusType.STANDARD)
    total_seats = models.PositiveSmallIntegerField()
    amenities = models.CharField(max_length=255, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "buses"

    def __str__(self):
        return f"{self.plate_number} ({self.operator})"


class Trip(BaseModel):
    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        BOARDING = "boarding", "Boarding"
        DEPARTED = "departed", "Departed"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    route = models.ForeignKey(Route, on_delete=models.PROTECT, related_name="trips")
    bus = models.ForeignKey(Bus, on_delete=models.PROTECT, related_name="trips")
    departure_time = models.DateTimeField()
    arrival_time = models.DateTimeField(null=True, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, help_text="Price per seat in ETB")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SCHEDULED)

    class Meta:
        ordering = ["departure_time"]
        indexes = [
            models.Index(fields=["route", "departure_time"]),
            models.Index(fields=["bus", "departure_time"]),
        ]

    def __str__(self):
        return f"{self.route} at {self.departure_time:%Y-%m-%d %H:%M}"