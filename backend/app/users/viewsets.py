from django.utils.translation import gettext_lazy as _

from rest_framework import viewsets
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from app.utils.enum import Role

from .models import User
from .serializers import UserSerializer
from .services import update_user_password


# Create your views here.
class UserViewSet(viewsets.ModelViewSet):
    """
    Punto de entrada para a xestión de Persoas Usuarias.
    Garante a segregación de datos e accións administrativas seguras.
    """

    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == Role.ADMIN:
            return User.objects.filter(organization=user.organization)

        return User.objects.filter(id=user.id)

    @action(detail=True, methods=["post"], url_path="change-password")
    def change_password(self, request, pk=None):
        """
        Cambio de contrasinal con control de erros de dominio.
        """

        user = self.get_object()

        if user.id != request.user.id and request.user.role != Role.ADMIN:
            return Response({"error": "No tienes permiso."}, status=403)

        old_password = request.data.get("old_password")
        new_password = request.data.get("new_password")

        if not old_password or not new_password:
            return Response(
                {"error": _("Debes proporcionar o contrasinal antigo e o novo.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            update_user_password(
                user, old_password=old_password, new_password=new_password
            )
            return Response(
                {"detail": _("Contrasinal actualizada con éxito.")},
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
        user.save()  # Dispara automáticamente la invalidación de JWT
        return Response({"detail": "Rol actualizado."})
