from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "role", "avatar"]
        read_only_fields = ["id", "email"]


class OAuthLoginSerializer(serializers.Serializer):
    provider = serializers.ChoiceField(choices=["google", "github"])
    access_token = serializers.CharField()
    role = serializers.ChoiceField(choices=["user", "creator"], required=False)
