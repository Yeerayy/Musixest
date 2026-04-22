from django.urls import path

# Simple JWT
from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenVerifyView,
)

from .views import MyTokenView

urlpatterns = [
    # Login
    path("login/", MyTokenView.as_view(), name="token-obtain-pair"),
    #
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("verify/", TokenVerifyView.as_view(), name="token-verify"),
]
