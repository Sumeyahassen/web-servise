from django.test import TestCase

from apps.accounts.models import User


class UserModelTest(TestCase):
    def test_create_user_with_phone(self):
        user = User.objects.create_user( # type: ignore
            phone="+251911223344", password="StrongPass123", full_name="Abebe Kebede"
        )
        self.assertEqual(user.phone, "+251911223344")
        self.assertTrue(user.check_password("StrongPass123"))
        self.assertEqual(user.role, "passenger")