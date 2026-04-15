from django.urls import path

from .views import (
    BookingListCreateView,
    CreateRazorpayOrderView,
    CreatorDashboardView,
    SessionDetailView,
    SessionListCreateView,
    UserBookingHistoryView,
    VerifyRazorpayPaymentView,
)

urlpatterns = [
    path("sessions/", SessionListCreateView.as_view(), name="session-list-create"),
    path("sessions/<int:pk>/", SessionDetailView.as_view(), name="session-detail"),
    path("bookings/", BookingListCreateView.as_view(), name="booking-list-create"),
    path("bookings/history/", UserBookingHistoryView.as_view(), name="booking-history"),
    path("creator/dashboard/", CreatorDashboardView.as_view(), name="creator-dashboard"),
    path("payments/razorpay/order/", CreateRazorpayOrderView.as_view(), name="razorpay-order"),
    path("payments/razorpay/verify/", VerifyRazorpayPaymentView.as_view(), name="razorpay-verify"),
]
