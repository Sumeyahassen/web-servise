
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models

from apps.core.models import BaseModel

from .managers import UserManager

ethiopian_phone_validator = RegexValidator(
    regex=r"^\+251[79]\d{8}$",
    message="Enter a valid Ethiopian phone number, e.g. +251911223344",
)


class User(AbstractBaseUser, PermissionsMixin, BaseModel):
    class Role(models.TextChoices):
        PASSENGER = "passenger", "Passenger"
        OPERATOR_STAFF = "operator_staff", "Operator staff"
        ADMIN = "admin", "Admin"

    phone = models.CharField(
        max_length=13, unique=True, validators=[ethiopian_phone_validator]
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField(blank=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.PASSENGER)
    is_phone_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = "phone"
    REQUIRED_FIELDS = ["full_name"]

    def __str__(self):
        return f"{self.full_name} ({self.phone})"