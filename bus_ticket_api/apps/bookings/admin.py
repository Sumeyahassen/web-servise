from django.contrib import admin

from .models import Booking, Ticket, TripSeat


class TicketInline(admin.TabularInline):
    model = Ticket
    extra = 0
    readonly_fields = ("trip_seat",)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("reference", "user", "trip", "status", "total_price", "expires_at")
    list_filter = ("status",)
    search_fields = ("reference", "user__phone")
    inlines = [TicketInline]


@admin.register(TripSeat)
class TripSeatAdmin(admin.ModelAdmin):
    list_display = ("trip", "seat_number", "status", "hold_expires_at")
    list_filter = ("status",)