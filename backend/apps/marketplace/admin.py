from django.contrib import admin

from .models import Booking, Session


@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ("title", "creator", "starts_at", "price_cents", "is_active")
    search_fields = ("title", "creator__username")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("user", "session", "status", "paid", "created_at")
    search_fields = ("user__username", "session__title")
