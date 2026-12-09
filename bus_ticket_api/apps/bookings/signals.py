from django.db.models.signals import post_save
from django.dispatch import receiver

from apps.transport.models import Trip

from .models import TripSeat


@receiver(post_save, sender=Trip)
def create_trip_seats(sender, instance, created, **kwargs):
    if created:
        TripSeat.objects.bulk_create(
            [
                TripSeat(trip=instance, seat_number=str(n))
                for n in range(1, instance.bus.total_seats + 1)
            ]
        )