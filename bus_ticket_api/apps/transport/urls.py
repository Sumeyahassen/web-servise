from rest_framework.routers import DefaultRouter

from .views import BusViewSet, CityViewSet, OperatorViewSet, RouteViewSet, StationViewSet, TripViewSet

router = DefaultRouter()
router.register("cities", CityViewSet, basename="city")
router.register("stations", StationViewSet, basename="station")
router.register("operators", OperatorViewSet, basename="operator")
router.register("routes", RouteViewSet, basename="route")
router.register("buses", BusViewSet, basename="bus")
router.register("trips", TripViewSet, basename="trip")

urlpatterns = router.urls
