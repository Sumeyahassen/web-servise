#tripe search
import django_filters

from .models import Trip


class TripFilter(django_filters.FilterSet):
    from_city = django_filters.CharFilter(
        field_name="route__origin_station__city__name_en", lookup_expr="iexact"
    )
    to_city = django_filters.CharFilter(
        field_name="route__destination_station__city__name_en", lookup_expr="iexact"
    )
    date = django_filters.DateFilter(field_name="departure_time", lookup_expr="date")
    operator = django_filters.NumberFilter(field_name="bus__operator_id")
    bus_type = django_filters.CharFilter(field_name="bus__bus_type")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")

    class Meta:
        model = Trip
        fields = ["from_city", "to_city", "date", "operator", "bus_type", "min_price", "max_price"]