from django.db.models import Q

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from app.utils.enum import Role

from .models import Resource
from .serializers import ResourceSerializer


class ResourceViewSet(viewsets.ModelViewSet):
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
        return (
            Resource.objects.filter(
                Q(group__enrollments__student=user) | Q(group__teacher=user)
            )
            .select_related("group")
            .distinct()
        )

    def get_permissions(self):

        if self.action in ["create", "update", "partial_update", "destroy"]:
            from app.media_repo.permissions import ResourceWritePermissionPolicy

            return [IsAuthenticated(), ResourceWritePermissionPolicy()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        user = self.request.user
        group = serializer.validated_data.get("group")

        if not group:
            raise PermissionDenied("Es necesario seleccionar un grupo.")

        if user.role == Role.ADMIN:
            if group.organization != user.organization:
                raise PermissionDenied("No tienes permiso sobre ese grupo.")
        elif user.role == Role.TEACHER:
            if group.teacher != user:
                raise PermissionDenied(
                    "Solo puedes crear recursos en tus propios grupos."
                )
        else:
            raise PermissionDenied("No tienes permiso para crear recursos.")

        serializer.save()

    def perform_update(self, serializer):
        serializer.save()
