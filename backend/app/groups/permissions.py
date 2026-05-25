from rest_framework import permissions

from app.utils.enum import Role


class GroupPermissionPolicy(permissions.BasePermission):
    """
    - Admin: Pode facer todo
    - Teacher: Pode Ver e Editar grupos
    - Student: Só poden ver os grupos
    """

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.method in permissions.SAFE_METHODS:
            return True

        if request.user.role == Role.ADMIN:
            return True

        if request.user.role == Role.TEACHER:
            return request.method in ["PUT", "PATCH"]

        return False

    def has_object_permission(self, request, view, obj):
        if request.user.role == Role.ADMIN:
            return True

        if request.user.role == Role.TEACHER:
            if request.method in permissions.SAFE_METHODS:
                return True
            return obj.teacher_id == request.user.id

        if (
            request.user.role == Role.STUDENT
            and request.method in permissions.SAFE_METHODS
        ):
            return obj.enrollments.filter(student=request.user, is_active=True).exists()

        return False
