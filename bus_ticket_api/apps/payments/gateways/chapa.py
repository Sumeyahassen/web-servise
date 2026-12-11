from decimal import Decimal, InvalidOperation

import requests
from django.conf import settings

TIMEOUT = 15


class ChapaError(Exception):
    pass


def _headers():
    return {
        "Authorization": f"Bearer {settings.CHAPA_SECRET_KEY}",
        "Content-Type": "application/json",
    }


def initialize(*, tx_ref, amount, first_name, last_name, phone_number="", email="",
               title="Bus Ticket", description=""):
    """Start a payment. Returns (checkout_url, raw_response)."""
    payload = {
        "amount": str(amount),
        "currency": "ETB",
        "first_name": first_name,
        "last_name": last_name,
        "tx_ref": tx_ref,
        "return_url": settings.CHAPA_RETURN_URL,
        "customization": {"title": title, "description": description},
    }
    if email:
        payload["email"] = email
    if phone_number:
        payload["phone_number"] = phone_number
    if settings.PUBLIC_BASE_URL:
        payload["callback_url"] = f"{settings.PUBLIC_BASE_URL}/api/v1/payments/webhook/chapa/"

    try:
        response = requests.post(
            f"{settings.CHAPA_BASE_URL}/transaction/initialize",
            json=payload, headers=_headers(), timeout=TIMEOUT,
        )
        data = response.json()
    except (requests.RequestException, ValueError) as exc:
        raise ChapaError("Could not reach Chapa") from exc

    if response.status_code != 200 or data.get("status") != "success":
        raise ChapaError(f"Chapa rejected the request: {data.get('message')}")
    return data["data"]["checkout_url"], data


def verify(tx_ref):
    """Ask Chapa what really happened. Returns a plain dict."""
    try:
        response = requests.get(
            f"{settings.CHAPA_BASE_URL}/transaction/verify/{tx_ref}",
            headers=_headers(), timeout=TIMEOUT,
        )
        data = response.json()
    except (requests.RequestException, ValueError) as exc:
        raise ChapaError("Could not reach Chapa") from exc

    if response.status_code in (401, 403):
        raise ChapaError("Chapa rejected our API key")
    if response.status_code != 200:
        # Not paid yet, or unknown to Chapa
        return {"status": "pending", "raw": data}

    info = data.get("data") or {}
    try:
        amount = Decimal(str(info.get("amount")))
    except (InvalidOperation, TypeError):
        amount = None
    return {
        "status": info.get("status", "pending"),
        "amount": amount,
        "currency": info.get("currency"),
        "reference": info.get("reference") or "",
        "raw": data,
    }