from django.urls import path

from .views import (
    BookingListCreateView,
    CreateCheckoutSessionView,
    CreatorDashboardView,
    SessionDetailView,
    SessionListCreateView,
    UserBookingHistoryView,
)

urlpatterns = [
    path("sessions/", SessionListCreateView.as_view(), name="session-list-create"),
    path("sessions/<int:pk>/", SessionDetailView.as_view(), name="session-detail"),
    path("bookings/", BookingListCreateView.as_view(), name="booking-list-create"),
    path("bookings/history/", UserBookingHistoryView.as_view(), name="booking-history"),
    path("creator/dashboard/", CreatorDashboardView.as_view(), name="creator-dashboard"),
    path("payments/checkout/", CreateCheckoutSessionView.as_view(), name="stripe-checkout"),
]
