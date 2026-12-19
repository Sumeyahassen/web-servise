# Test settings
from .base import *  # noqa: F403

# Fast hasher, tests only. Never use in dev or production.
PASSWORD_HASHERS = ["django.contrib.auth.hashers.MD5PasswordHasher"]