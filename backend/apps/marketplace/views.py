import hashlib
import hmac

import razorpay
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


class CreateRazorpayOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request) -> Response:
        if not settings.RAZORPAY_KEY_ID or not settings.RAZORPAY_KEY_SECRET:
            return Response({"detail": "Razorpay not configured"}, status=status.HTTP_400_BAD_REQUEST)

        session_id = request.data.get("session_id")

        try:
            market_session = Session.objects.get(id=session_id, is_active=True)
        except Session.DoesNotExist:
            return Response({"detail": "Session not found"}, status=status.HTTP_404_NOT_FOUND)

        booking, _ = Booking.objects.get_or_create(
            user=request.user,
            session=market_session,
            defaults={"status": BookingStatus.ACTIVE},
        )

        try:
            client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
            order = client.order.create(
                {
                    "amount": market_session.price_cents,
                    "currency": "INR",
                    "receipt": f"booking_{booking.id}_{market_session.id}",
                    "payment_capture": 1,
                    "notes": {
                        "booking_id": str(booking.id),
                        "session_id": str(market_session.id),
                        "user_id": str(request.user.id),
                    },
                }
            )
        except Exception:
            return Response({"detail": "Failed to create Razorpay order"}, status=status.HTTP_502_BAD_GATEWAY)

        return Response(
            {
                "order_id": order["id"],
                "amount": order["amount"],
                "currency": order["currency"],
                "key_id": settings.RAZORPAY_KEY_ID,
                "booking_id": booking.id,
                "name": "Ahoum SpiritualTech Sessions",
                "description": market_session.title,
                "prefill": {
                    "name": request.user.get_full_name() or request.user.username,
                    "email": request.user.email or "",
                },
            },
            status=status.HTTP_201_CREATED,
        )


class VerifyRazorpayPaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request: Request) -> Response:
        required = ["razorpay_order_id", "razorpay_payment_id", "razorpay_signature", "booking_id"]
        missing = [field for field in required if not request.data.get(field)]
        if missing:
            return Response({"detail": f"Missing fields: {', '.join(missing)}"}, status=status.HTTP_400_BAD_REQUEST)

        booking_id = request.data["booking_id"]
        order_id = request.data["razorpay_order_id"]
        payment_id = request.data["razorpay_payment_id"]
        signature = request.data["razorpay_signature"]

        try:
            booking = Booking.objects.get(id=booking_id, user=request.user)
        except Booking.DoesNotExist:
            return Response({"detail": "Booking not found"}, status=status.HTTP_404_NOT_FOUND)

        payload = f"{order_id}|{payment_id}".encode()
        generated_signature = hmac.new(
            settings.RAZORPAY_KEY_SECRET.encode(),
            payload,
            hashlib.sha256,
        ).hexdigest()

        if not hmac.compare_digest(generated_signature, signature):
            return Response({"detail": "Invalid payment signature"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
            order = client.order.fetch(order_id)
        except Exception:
            return Response({"detail": "Failed to validate payment order"}, status=status.HTTP_502_BAD_GATEWAY)
        order_booking_id = (order.get("notes") or {}).get("booking_id")
        if str(order_booking_id) != str(booking.id):
            return Response({"detail": "Payment order does not match booking"}, status=status.HTTP_400_BAD_REQUEST)

        booking.paid = True
        booking.payment_reference = payment_id
        booking.save(update_fields=["paid", "payment_reference"])

        return Response({"detail": "Payment verified", "booking_id": booking.id}, status=status.HTTP_200_OK)
