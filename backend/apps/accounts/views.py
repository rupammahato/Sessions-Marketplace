from typing import Any

import requests
from django.conf import settings
from django.contrib.auth import get_user_model
from rest_framework import permissions, status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import OAuthLoginSerializer, ProfileSerializer

User = get_user_model()


class OAuthLoginView(APIView):
    authentication_classes = []
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "oauth"

    def post(self, request: Request) -> Response:
        serializer = OAuthLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        provider = serializer.validated_data["provider"]
        access_token = serializer.validated_data["access_token"]
        role = serializer.validated_data.get("role", "user")

        identity = self._fetch_identity(provider, access_token)
        if not identity:
            return Response({"detail": "Invalid OAuth token"}, status=status.HTTP_400_BAD_REQUEST)

        email = identity.get("email")
        oauth_id = str(identity.get("id"))
        name = identity.get("name", "")
        avatar = identity.get("avatar", "")

        if not email:
            return Response({"detail": "Email not returned by provider"}, status=status.HTTP_400_BAD_REQUEST)

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "username": self._build_username(email),
                "first_name": name.split(" ")[0] if name else "",
                "last_name": " ".join(name.split(" ")[1:]) if name and " " in name else "",
                "role": role,
                "oauth_provider": provider,
                "oauth_id": oauth_id,
                "avatar": avatar,
            },
        )

        if not created:
            user.oauth_provider = provider
            user.oauth_id = oauth_id
            if avatar and not user.avatar:
                user.avatar = avatar
            user.save(update_fields=["oauth_provider", "oauth_id", "avatar"])

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": ProfileSerializer(user).data,
            },
            status=status.HTTP_200_OK,
        )

    def _fetch_identity(self, provider: str, access_token: str) -> dict[str, Any] | None:
        try:
            if provider == "google":
                resp = requests.get(
                    settings.GOOGLE_USERINFO_URL,
                    headers={"Authorization": f"Bearer {access_token}"},
                    timeout=10,
                )
                if resp.status_code != 200:
                    return None
                data = resp.json()
                return {
                    "id": data.get("sub"),
                    "email": data.get("email"),
                    "name": data.get("name"),
                    "avatar": data.get("picture"),
                }
            if provider == "github":
                resp = requests.get(
                    settings.GITHUB_USER_URL,
                    headers={"Authorization": f"Bearer {access_token}", "Accept": "application/json"},
                    timeout=10,
                )
                if resp.status_code != 200:
                    return None
                data = resp.json()
                email = data.get("email")
                if not email:
                    email_resp = requests.get(
                        "https://api.github.com/user/emails",
                        headers={"Authorization": f"Bearer {access_token}", "Accept": "application/json"},
                        timeout=10,
                    )
                    if email_resp.status_code == 200:
                        emails = email_resp.json()
                        primary = next((e for e in emails if e.get("primary")), None)
                        email = (primary or emails[0]).get("email") if emails else None
                return {
                    "id": data.get("id"),
                    "email": email,
                    "name": data.get("name") or data.get("login"),
                    "avatar": data.get("avatar_url"),
                }
        except requests.RequestException:
            return None
        return None

    def _build_username(self, email: str) -> str:
        base = email.split("@")[0]
        username = base
        suffix = 1
        while User.objects.filter(username=username).exists():
            suffix += 1
            username = f"{base}{suffix}"
        return username


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request: Request) -> Response:
        return Response(ProfileSerializer(request.user).data)

    def put(self, request: Request) -> Response:
        serializer = ProfileSerializer(instance=request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
