
from django.urls import path

from .views import ChapaWebhookView, PaymentInitiateView, PaymentStatusView

urlpatterns = [
    path("payments/initiate/", PaymentInitiateView.as_view(), name="payment-initiate"),
    path("payments/webhook/chapa/", ChapaWebhookView.as_view(), name="chapa-webhook"),
    path("payments/<str:tx_ref>/status/", PaymentStatusView.as_view(), name="payment-status"),
]