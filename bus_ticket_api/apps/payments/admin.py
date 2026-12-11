# apps/payments/admin.py
from django.contrib import admin

from .models import Payment, WebhookEvent


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("tx_ref", "booking", "amount", "status", "paid_at")
    list_filter = ("status", "provider")
    search_fields = ("tx_ref", "booking__reference")


@admin.register(WebhookEvent)
class WebhookEventAdmin(admin.ModelAdmin):
    list_display = ("tx_ref", "signature_valid", "processed", "created_at")