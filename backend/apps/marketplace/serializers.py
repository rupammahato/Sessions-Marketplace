from rest_framework import serializers

from .models import Booking, Session


class SessionSerializer(serializers.ModelSerializer):
    creator_name = serializers.CharField(source="creator.username", read_only=True)

    class Meta:
        model = Session
        fields = [
            "id",
            "creator",
            "creator_name",
            "title",
            "description",
            "image",
            "price_cents",
            "starts_at",
            "duration_minutes",
            "capacity",
            "is_active",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "creator", "creator_name", "created_at", "updated_at"]


class BookingSerializer(serializers.ModelSerializer):
    session = SessionSerializer(read_only=True)
    session_id = serializers.PrimaryKeyRelatedField(
        queryset=Session.objects.filter(is_active=True),
        source="session",
        write_only=True,
    )

    class Meta:
        model = Booking
        fields = ["id", "session", "session_id", "status", "paid", "stripe_payment_intent", "created_at"]
        read_only_fields = ["id", "status", "paid", "stripe_payment_intent", "created_at"]

    def validate_session_id(self, session):
        if not session.is_active:
            raise serializers.ValidationError("Session is not available")
        return session
