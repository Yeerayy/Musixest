from rest_framework import viewsets
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated

from app.utils.enum import Role

from .models import User
from .serializers import UserSerializer
from .services import update_user_password


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == Role.ADMIN:
            return User.objects.filter(organization=user.organization)

        return User.objects.filter(id=user.id)

    @action(detail=True, methods=["post"], url_path="change-password")
    def change_password(self, request, pk=None):
        user = self.get_object()

        if user.id != request.user.id and request.user.role != Role.ADMIN:
            return Response({"error": "No tienes permiso."}, status=403)

        old_password = request.data.get("old_password")
        new_password = request.data.get("new_password")

        if not old_password or not new_password:
            return Response(
                {"error": "Debes proporcionar o contrasinal antigo e o novo."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            update_user_password(
                user, old_password=old_password, new_password=new_password
            )
            return Response(
                {"detail": "Contrasinal actualizada con éxito."},
                status=status.HTTP_200_OK,
            )
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=["patch"], url_path="change-role")
    def change_role(self, request, pk=None):
        if request.user.role != Role.ADMIN:
            return Response(
                {"error": "Solo los admins pueden cambiar roles."}, status=403
            )

        user = self.get_object()
        new_role = request.data.get("role")

        if new_role not in [r.value for r in Role]:
            return Response({"error": "Rol no válido."}, status=400)

        user.role = new_role
        user.save()
        return Response({"detail": "Rol actualizado."})

    @action(detail=True, methods=["post"], url_path="admin-reset-password")
    def admin_reset_password(self, request, pk=None):
        if request.user.role != Role.ADMIN:
            return Response(
                {"error": "Só a administración pode resetear contrasinais."},
                status=status.HTTP_403_FORBIDDEN,
            )

        user_to_reset = self.get_object()

        user_to_reset.set_password("Changeme123.")
        user_to_reset.force_password_change = True
        user_to_reset.save()

        import logging

        logger = logging.getLogger("musixest.security")
        logger.warning(
            f"AUDITORÍA: O administrador {request.user.email} reseteou o contrasinal do usuario {user_to_reset.email}.",
            extra={
                "admin_id": str(request.user.id),
                "reset_user_id": str(user_to_reset.id),
            },
        )

        return Response(
            {
                "detail": "Contrasinal reseteado a Changeme123. O usuario deberá cambialo ao entrar."
            }
        )

    @action(
        detail=False,
        methods=["post"],
        url_path="request-password-reset",
        permission_classes=[AllowAny],
    )
    def request_password_reset(self, request):
        email = request.data.get("email")
        if not email:
            return Response({"error": "Email necesario."}, status=400)

        import logging

        logger = logging.getLogger("musixest.security")
        logger.error(
            f"⚠️ SOLICITUDE DE RESETEO: O usuario {email} solicitou un cambio de contrasinal."
        )

        return Response(
            {"detail": "Solicitude enviada. O administrador recibiraa en breve."}
        )
