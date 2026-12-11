import hashlib
import hmac
import json
import logging

from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.bookings.models import Booking

from . import services
from .models import Payment, WebhookEvent
from .serializers import PaymentInitiateSerializer, PaymentSerializer

logger = logging.getLogger(__name__)


class PaymentInitiateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PaymentInitiateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Only the booking's owner can pay for it
        booking = get_object_or_404(
            Booking, pk=serializer.validated_data["booking"], user=request.user # type: ignore
        )
        payment = services.initiate_payment(booking=booking, user=request.user)
        return Response(PaymentSerializer(payment).data, status=status.HTTP_201_CREATED)


class PaymentStatusView(APIView):
    """Frontend calls this after the user returns from Chapa. It verifies with Chapa."""

    permission_classes = [IsAuthenticated]

    def get(self, request, tx_ref):
        get_object_or_404(Payment, tx_ref=tx_ref, booking__user=request.user)
        payment = services.confirm_payment(tx_ref)
        return Response(PaymentSerializer(payment).data)


class ChapaWebhookView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        raw = request.body  # read the raw body first, it is needed for the signature
        try:
            payload = json.loads(raw or b"{}")
        except ValueError:
            return Response(status=status.HTTP_400_BAD_REQUEST)

        secret = settings.CHAPA_WEBHOOK_SECRET
        signature = request.headers.get("Chapa-Signature") or request.headers.get("x-chapa-signature")
        valid = False
        if secret and signature:
            expected = hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest()
            valid = hmac.compare_digest(signature, expected)

        tx_ref = str(payload.get("tx_ref") or payload.get("trx_ref") or "")
        event = WebhookEvent.objects.create(tx_ref=tx_ref, payload=payload, signature_valid=valid)

        if secret and not valid:
            logger.warning("Rejected Chapa webhook with bad signature for %s", tx_ref)
            return Response(status=status.HTTP_400_BAD_REQUEST)

        # The body is never trusted: confirm_payment asks Chapa directly.
        if tx_ref and Payment.objects.filter(tx_ref=tx_ref).exists():
            services.confirm_payment(tx_ref)
            event.processed = True
            event.save(update_fields=["processed", "updated_at"])
        return Response(status=status.HTTP_200_OK)