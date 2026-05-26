from rest_framework.permissions import BasePermission
from app.utils.enum import Role


class ResourceWritePermissionPolicy(BasePermission):
    """
    Solo ADMIN y TEACHER pueden crear/editar/borrar recursos.
    Además, para update/partial_update/destroy, verificamos que el objeto
    pertenece a un grupo al que el usuario tiene acceso.
    """

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in [
            Role.ADMIN,
            Role.TEACHER,
        ]

    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.role == Role.ADMIN:
            return obj.group.organization == user.organization
        if user.role == Role.TEACHER:
            return obj.group.teacher == user
        return False
