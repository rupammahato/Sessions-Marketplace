import stripe
from django.conf import settings
from django.db.models import Count, Sum
from rest_framework import generics, permissions, status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import Booking, BookingStatus, Session
from .permissions import IsCreator, IsCreatorOwnerOrReadOnly
from .serializers import BookingSerializer, SessionSerializer

stripe.api_key = settings.STRIPE_SECRET_KEY


class SessionListCreateView(generics.ListCreateAPIView):
    serializer_class = SessionSerializer

    def get_queryset(self):
        queryset = Session.objects.filter(is_active=True).select_related("creator")
        mine = self.request.query_params.get("mine") == "1"
        if mine and self.request.user.is_authenticated and self.request.user.role == "creator":
            return queryset.filter(creator=self.request.user)
        return queryset

    def get_permissions(self):
        if self.request.method == "POST":
            return [permissions.IsAuthenticated(), IsCreator()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(creator=self.request.user)


class SessionDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Session.objects.select_related("creator")
    serializer_class = SessionSerializer

    def get_permissions(self):
        if self.request.method in permissions.SAFE_METHODS:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsCreatorOwnerOrReadOnly()]


class BookingListCreateView(generics.ListCreateAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "booking"

    def get_queryset(self):
        queryset = Booking.objects.select_related("session", "session__creator")
        if self.request.user.role == "creator":
            return queryset.filter(session__creator=self.request.user)
        return queryset.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class UserBookingHistoryView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        scope = self.request.query_params.get("scope", "all")
        queryset = Booking.objects.filter(user=self.request.user).select_related("session", "session__creator")
        if scope == "active":
            return queryset.filter(status=BookingStatus.ACTIVE)
        if scope == "past":
            return queryset.exclude(status=BookingStatus.ACTIVE)
        return queryset


class CreatorDashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCreator]

    def get(self, request: Request) -> Response:
        sessions = Session.objects.filter(creator=request.user)
        bookings = Booking.objects.filter(session__creator=request.user)
        data = {
            "total_sessions": sessions.count(),
            "active_sessions": sessions.filter(is_active=True).count(),
            "total_bookings": bookings.count(),
            "paid_bookings": bookings.filter(paid=True).count(),
            "estimated_revenue_cents": bookings.filter(paid=True).aggregate(
                amount=Sum("session__price_cents")
            )["amount"]
            or 0,
            "bookings_by_session": list(
                bookings.values("session__id", "session__title").annotate(total=Count("id")).order_by("-total")
            ),
        }
        return Response(data)


class CreateCheckoutSessionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request) -> Response:
        if not settings.STRIPE_SECRET_KEY:
            return Response({"detail": "Stripe not configured"}, status=status.HTTP_400_BAD_REQUEST)

        session_id = request.data.get("session_id")
        frontend_url = request.data.get("frontend_url", "http://localhost:3000")

        try:
            market_session = Session.objects.get(id=session_id, is_active=True)
        except Session.DoesNotExist:
            return Response({"detail": "Session not found"}, status=status.HTTP_404_NOT_FOUND)

        checkout = stripe.checkout.Session.create(
            payment_method_types=["card"],
            line_items=[
                {
                    "price_data": {
                        "currency": "usd",
                        "product_data": {"name": market_session.title},
                        "unit_amount": market_session.price_cents,
                    },
                    "quantity": 1,
                }
            ],
            mode="payment",
            success_url=f"{frontend_url}/dashboard?payment=success",
            cancel_url=f"{frontend_url}/sessions?id={market_session.id}&payment=cancel",
            metadata={
                "session_id": str(market_session.id),
                "user_id": str(request.user.id),
            },
        )

        return Response({"checkout_url": checkout.url}, status=status.HTTP_201_CREATED)
