import logging

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status, serializers

from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User
from .serializers import MyTokenObtainPairSerializer
from .throttles import LoginRateThrottle

logger = logging.getLogger("musixest.security")


class MyTokenView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer
    throttle_classes = [LoginRateThrottle]


class RequestPasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField()


class RequestPasswordResetView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [LoginRateThrottle]

    def post(self, request):
        serializer = RequestPasswordResetSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"detail": "Se o email existe, a administración recibirá un aviso."},
                status=status.HTTP_200_OK,
            )

        email = serializer.validated_data["email"]

        try:
            user = User.objects.get(email=email, is_active=True)
            logger.warning(
                "password_reset_requested",
                extra={
                    "email": email,
                    "user_id": str(user.id),
                    "ip": request.META.get("REMOTE_ADDR", "descoñecida"),
                },
            )
        except User.DoesNotExist:
            logger.info(
                "password_reset_requested_unknown_email",
                extra={
                    "email": email,
                    "ip": request.META.get("REMOTE_ADDR", "descoñecida"),
                },
            )

        return Response(
            {"detail": "Se o email existe, a administración recibirá un aviso."},
            status=status.HTTP_200_OK,
        )
