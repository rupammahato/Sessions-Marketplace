from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Marketplace", {"fields": ("role", "avatar", "oauth_provider", "oauth_id")}),
    )
    list_display = ("username", "email", "role", "is_staff")
