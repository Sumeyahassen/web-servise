from rest_framework import serializers

from .models import Bus, City, Operator, Route, Station, Trip


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ["id", "name_en", "name_am"]


class StationSerializer(serializers.ModelSerializer):
    city = CitySerializer(read_only=True)
    city_id = serializers.PrimaryKeyRelatedField(
        queryset=City.objects.all(), source="city", write_only=True
    )

    class Meta:
        model = Station
        fields = ["id", "name_en", "name_am", "address", "latitude", "longitude", "city", "city_id"]


class OperatorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Operator
        fields = ["id", "name_en", "name_am", "logo", "contact_phone"]


class RouteSerializer(serializers.ModelSerializer):
    origin_station = StationSerializer(read_only=True)
    destination_station = StationSerializer(read_only=True)
    origin_station_id = serializers.PrimaryKeyRelatedField(
        queryset=Station.objects.all(), source="origin_station", write_only=True
    )
    destination_station_id = serializers.PrimaryKeyRelatedField(
        queryset=Station.objects.all(), source="destination_station", write_only=True
    )

    class Meta:
        model = Route
        fields = [
            "id",
            "origin_station",
            "destination_station",
            "origin_station_id",
            "destination_station_id",
            "distance_km",
            "estimated_duration_min",
        ]

    def validate(self, attrs):
        origin = attrs.get("origin_station", getattr(self.instance, "origin_station", None))
        dest = attrs.get("destination_station", getattr(self.instance, "destination_station", None))
        if origin and dest and origin == dest:
            raise serializers.ValidationError("Origin and destination stations must be different.")
        return attrs


class BusSerializer(serializers.ModelSerializer):
    operator = OperatorSerializer(read_only=True)
    operator_id = serializers.PrimaryKeyRelatedField(
        queryset=Operator.objects.all(), source="operator", write_only=True
    )

    class Meta:
        model = Bus
        fields = [
            "id",
            "plate_number",
            "bus_type",
            "total_seats",
            "amenities",
            "operator",
            "operator_id",
        ]


class TripSerializer(serializers.ModelSerializer):
    operator = OperatorSerializer(source="bus.operator", read_only=True)
    origin = StationSerializer(source="route.origin_station", read_only=True)
    destination = StationSerializer(source="route.destination_station", read_only=True)
    bus_type = serializers.CharField(source="bus.bus_type", read_only=True)
    total_seats = serializers.IntegerField(source="bus.total_seats", read_only=True)
    amenities = serializers.CharField(source="bus.amenities", read_only=True)
    route_id = serializers.PrimaryKeyRelatedField(
        queryset=Route.objects.all(), source="route", write_only=True
    )
    bus_id = serializers.PrimaryKeyRelatedField(
        queryset=Bus.objects.all(), source="bus", write_only=True
    )

    class Meta:
        model = Trip
        fields = [
            "id",
            "operator",
            "origin",
            "destination",
            "route_id",
            "bus_id",
            "departure_time",
            "arrival_time",
            "price",
            "bus_type",
            "total_seats",
            "amenities",
            "status",
        ]

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than 0.")
        return value

    def validate(self, attrs):
        dep = attrs.get("departure_time", getattr(self.instance, "departure_time", None))
        arr = attrs.get("arrival_time", getattr(self.instance, "arrival_time", None))
        if dep and arr and arr <= dep:
            raise serializers.ValidationError("Arrival time must be after departure time.")
        return attrs
