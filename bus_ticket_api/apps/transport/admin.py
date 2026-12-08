
from django.contrib import admin

from .models import Bus, City, Operator, Route, Station, Trip # type: ignore


@admin.register(Operator)
class OperatorAdmin(admin.ModelAdmin):
    list_display = ("name_en", "name_am", "contact_phone", "is_active")
    search_fields = ("name_en", "name_am")


@admin.register(City)
class CityAdmin(admin.ModelAdmin):
    list_display = ("name_en", "name_am")
    search_fields = ("name_en", "name_am")


@admin.register(Station)
class StationAdmin(admin.ModelAdmin):
    list_display = ("name_en", "city", "is_active")
    list_filter = ("city", "is_active")
    search_fields = ("name_en", "name_am")


@admin.register(Route)
class RouteAdmin(admin.ModelAdmin):
    list_display = ("origin_station", "destination_station", "distance_km", "is_active")
    list_filter = ("is_active",)


@admin.register(Bus)
class BusAdmin(admin.ModelAdmin):
    list_display = ("plate_number", "operator", "bus_type", "total_seats", "is_active")
    list_filter = ("operator", "bus_type", "is_active")
    search_fields = ("plate_number",)


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ("route", "bus", "departure_time", "price", "status")
    list_filter = ("status", "bus__operator")
    date_hierarchy = "departure_time"