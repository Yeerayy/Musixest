from django.db.models import Q


from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from app.utils.enum import Role

from .models import Resource
from .serializers import ResourceSerializer


class ResourceViewSet(viewsets.ModelViewSet):
    """
    Xestiona os metadatos dos recursos didácticos en PostgreSQL.
    """

    serializer_class = ResourceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == Role.ADMIN:
            return (
                Resource.objects.filter(group__organization=user.organization)
                .select_related("group")
                .distinct()
            )
        # Teachers y Students ven lo mismo que ahora
        return (
            Resource.objects.filter(
                Q(group__enrollments__student=user) | Q(group__teacher=user)
            )
            .select_related("group")
            .distinct()
        )

    def get_permissions(self):
        # Solo ADMIN y TEACHER pueden crear/editar/borrar
        if self.action in ["create", "update", "partial_update", "destroy"]:
            from app.media_repo.permissions import ResourceWritePermissionPolicy

            return [IsAuthenticated(), ResourceWritePermissionPolicy()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        user = self.request.user
        group = serializer.validated_data.get("group")

        if user.role == Role.ADMIN:
            if group.organization != user.organization:
                from rest_framework.exceptions import PermissionDenied

                raise PermissionDenied("No tienes permiso sobre ese grupo.")
        elif user.role == Role.TEACHER:
            if group.teacher != user:
                from rest_framework.exceptions import PermissionDenied

                raise PermissionDenied(
                    "Solo puedes crear recursos en tus propios grupos."
                )
        else:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied("No tienes permiso para crear recursos.")

        serializer.save()
