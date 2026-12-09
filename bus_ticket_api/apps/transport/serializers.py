
from rest_framework import serializers

from .models import Bus, City, Operator, Route, Station, Trip


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ["id", "name_en", "name_am"]


class StationSerializer(serializers.ModelSerializer):
    city = CitySerializer(read_only=True)

    class Meta:
        model = Station
        fields = ["id", "name_en", "name_am", "address", "latitude", "longitude", "city"]


class OperatorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Operator
        fields = ["id", "name_en", "name_am", "logo", "contact_phone"]


class RouteSerializer(serializers.ModelSerializer):
    origin_station = StationSerializer(read_only=True)
    destination_station = StationSerializer(read_only=True)

    class Meta:
        model = Route
        fields = [
            "id",
            "origin_station",
            "destination_station",
            "distance_km",
            "estimated_duration_min",
        ]


class BusSerializer(serializers.ModelSerializer):
    operator = OperatorSerializer(read_only=True)

    class Meta:
        model = Bus
        fields = ["id", "plate_number", "bus_type", "total_seats", "amenities", "operator"]


class TripSerializer(serializers.ModelSerializer):
    operator = OperatorSerializer(source="bus.operator", read_only=True)
    origin = StationSerializer(source="route.origin_station", read_only=True)
    destination = StationSerializer(source="route.destination_station", read_only=True)
    bus_type = serializers.CharField(source="bus.bus_type", read_only=True)
    total_seats = serializers.IntegerField(source="bus.total_seats", read_only=True)
    amenities = serializers.CharField(source="bus.amenities", read_only=True)

    class Meta:
        model = Trip
        fields = [
            "id",
            "operator",
            "origin",
            "destination",
            "departure_time",
            "arrival_time",
            "price",
            "bus_type",
            "total_seats",
            "amenities",
            "status",
        ]