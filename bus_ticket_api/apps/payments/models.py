from django.db import models

from apps.bookings.models import Booking
from apps.core.models import BaseModel


class Payment(BaseModel):
    class Provider(models.TextChoices):
        CHAPA = "chapa", "Chapa"
        TELEBIRR = "telebirr", "Telebirr"
        MPESA = "mpesa", "M-Pesa"
        CBE_BIRR = "cbe_birr", "CBE Birr"

    class Status(models.TextChoices):
        INITIATED = "initiated", "Initiated"
        SUCCESS = "success", "Success"
        FAILED = "failed", "Failed"
        NEEDS_REVIEW = "needs_review", "Needs manual review (refund?)"
        REFUNDED = "refunded", "Refunded"

    booking = models.ForeignKey(Booking, on_delete=models.PROTECT, related_name="payments")
    provider = models.CharField(max_length=20, choices=Provider.choices, default=Provider.CHAPA)
    tx_ref = models.CharField(max_length=100, unique=True)
    provider_reference = models.CharField(max_length=100, blank=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="ETB")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.INITIATED)
    checkout_url = models.CharField(max_length=500, blank=True)
    raw_response = models.JSONField(null=True, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["booking", "status"])]

    def __str__(self):
        return f"{self.tx_ref} ({self.status})"


class WebhookEvent(BaseModel):
    provider = models.CharField(max_length=20, default="chapa")
    tx_ref = models.CharField(max_length=100, blank=True)
    payload = models.JSONField(default=dict)
    signature_valid = models.BooleanField(default=False)
    processed = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.provider} webhook {self.tx_ref}"