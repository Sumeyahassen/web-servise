from django.core.cache import cache
from django.urls import reverse
from rest_framework.test import APITestCase

from apps.accounts.models import User


class AuthAPITest(APITestCase):
    def setUp(self):
        cache.clear()  # reset rate limits between tests
        self.register_url = reverse("register")
        self.login_url = reverse("login")
        self.me_url = reverse("me")
        self.payload = {
            "phone": "+251911223344",
            "full_name": "Abebe Kebede",
            "password": "StrongPass123",
        }

    def test_register_success(self):
        response = self.client.post(self.register_url, self.payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertIn("access", response.data["tokens"]) # type: ignore
        self.assertEqual(response.data["user"]["role"], "passenger") # type: ignore
        self.assertNotIn("password", response.data["user"]) # type: ignore

    def test_register_cannot_set_role(self):
        data = {**self.payload, "role": "admin"}
        self.client.post(self.register_url, data, format="json")
        self.assertEqual(User.objects.get(phone=self.payload["phone"]).role, "passenger")

    def test_register_invalid_phone(self):
        data = {**self.payload, "phone": "0911223344"}
        response = self.client.post(self.register_url, data, format="json")
        self.assertEqual(response.status_code, 400)

    def test_register_duplicate_phone(self):
        self.client.post(self.register_url, self.payload, format="json")
        response = self.client.post(self.register_url, self.payload, format="json")
        self.assertEqual(response.status_code, 400)

    def test_login_success(self):
        User.objects.create_user(**self.payload) # type: ignore
        response = self.client.post(
            self.login_url,
            {"phone": self.payload["phone"], "password": self.payload["password"]},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data) # type: ignore

    def test_login_wrong_password(self):
        User.objects.create_user(**self.payload) # type: ignore
        response = self.client.post(
            self.login_url,
            {"phone": self.payload["phone"], "password": "wrong"},
            format="json",
        )
        self.assertEqual(response.status_code, 401)

    def test_me_requires_login(self):
        response = self.client.get(self.me_url)
        self.assertEqual(response.status_code, 401)

    def test_me_returns_own_profile(self):
        user = User.objects.create_user(**self.payload) # type: ignore
        self.client.force_authenticate(user=user) # type: ignore
        response = self.client.get(self.me_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["phone"], self.payload["phone"]) # type: ignore

    def test_me_cannot_change_role(self):
        user = User.objects.create_user(**self.payload) # type: ignore
        self.client.force_authenticate(user=user) # type: ignore
        self.client.patch(self.me_url, {"role": "admin", "full_name": "New Name"}, format="json")
        user.refresh_from_db()
        self.assertEqual(user.role, "passenger")
        self.assertEqual(user.full_name, "New Name")