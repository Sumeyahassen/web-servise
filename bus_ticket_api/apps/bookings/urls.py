# apps/bookings/urls.py
from django.urls import path
from rest_framework.routers import SimpleRouter

from .views import BookingViewSet, TripSeatListView

router = SimpleRouter()
router.register("bookings", BookingViewSet, basename="booking")

urlpatterns = [
    path("trips/<int:trip_id>/seats/", TripSeatListView.as_view(), name="trip-seats"),
    *router.urls,
]