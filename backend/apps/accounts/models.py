from django.contrib.auth.models import AbstractUser
from django.db import models


class UserRole(models.TextChoices):
    USER = "user", "User"
    CREATOR = "creator", "Creator"


class User(AbstractUser):
    role = models.CharField(max_length=16, choices=UserRole.choices, default=UserRole.USER)
    avatar = models.URLField(blank=True, null=True)
    oauth_provider = models.CharField(max_length=32, blank=True, null=True)
    oauth_id = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self) -> str:
        return f"{self.username} ({self.role})"
