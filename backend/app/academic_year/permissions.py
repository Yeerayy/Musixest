from rest_framework.permissions import BasePermission, SAFE_METHODS
from app.utils.enum import Role


class AcademicYearPermissionPolicy(BasePermission):
    """Solo el admin puede crear/editar/borrar. Todos los autenticados pueden leer."""

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if request.method in SAFE_METHODS:
            return True
        return request.user.role == Role.ADMIN

    def has_object_permission(self, request, view, obj):
        return obj.organization == request.user.organization
