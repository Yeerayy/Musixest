import logging
import secrets

from rest_framework import viewsets
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from app.utils.enum import Role

from .models import User
from .serializers import UserSerializer
from .services import update_user_password

logger = logging.getLogger("musixest.security")


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == Role.ADMIN:
            return User.objects.filter(organization=user.organization)

        return User.objects.filter(id=user.id)

    def perform_create(self, serializer):
        if self.request.user.role != Role.ADMIN:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied("Só a administración pode crear usuarios.")

        temp_password = secrets.token_urlsafe(12)
        user = serializer.save(
            organization=self.request.user.organization,
            force_password_change=True,
        )
        user.set_password(temp_password)
        user.save(update_fields=["password"])

        self._temp_password = temp_password

        logger.warning(
            f"AUDITORIA: Novo usuario {user.email} creado por {self.request.user.email}",
            extra={
                "admin_email": self.request.user.email,
                "new_user_email": user.email,
                "new_user_id": str(user.id),
                "action": "user_created",
            },
        )

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)

        response_data = {
            **serializer.data,
            "temp_password": self._temp_password,
        }

        return Response(
            response_data,
            status=status.HTTP_201_CREATED,
            headers=headers,
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False
        instance.save()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"], url_path="change-password")
    def change_password(self, request, pk=None):
        user = self.get_object()

        if user.id != request.user.id and request.user.role != Role.ADMIN:
            return Response({"error": "Non tes permiso."}, status=403)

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
            return Response(e, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=["patch"], url_path="change-role")
    def change_role(self, request, pk=None):
        if request.user.role != Role.ADMIN:
            return Response(
                {"error": "Só a administración pode cambiar roles."}, status=403
            )

        user = self.get_object()
        new_role = request.data.get("role")

        if new_role not in [r.value for r in Role]:
            return Response({"error": "Rol non válido."}, status=400)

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

        temp_password = secrets.token_urlsafe(12)

        user_to_reset.set_password(temp_password)
        user_to_reset.force_password_change = True
        user_to_reset.save()

        logger.warning(
            f"AUDITORÍA: O administrador {request.user.email} reseteou o contrasinal "
            f"do usuario {user_to_reset.email} (id={user_to_reset.id})."
        )

        return Response(
            {
                "detail": "Contrasinal reseteado correctamente.",
                "temp_password": temp_password,
            },
            status=status.HTTP_200_OK,
        )
