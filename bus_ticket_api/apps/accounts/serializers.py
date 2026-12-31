from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True, min_length=8, style={"input_type": "password"}
    )

    class Meta:
        model = User
        fields = ["id", "phone", "full_name", "email", "password"]

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data) # type: ignore


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "phone", "full_name", "email", "role", "is_admin", "is_phone_verified"]
        read_only_fields = ["id", "phone", "role", "is_admin", "is_phone_verified"]

    def get_is_admin(self, obj):
        return obj.role == User.Role.ADMIN or obj.is_superuser or obj.is_staff