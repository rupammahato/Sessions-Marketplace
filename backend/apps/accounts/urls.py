from django.urls import path

from .views import OAuthLoginView, ProfileView

urlpatterns = [
    path("oauth/", OAuthLoginView.as_view(), name="oauth-login"),
    path("profile/", ProfileView.as_view(), name="profile"),
]
