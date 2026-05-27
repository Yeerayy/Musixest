from rest_framework.permissions import BasePermission, SAFE_METHODS
from app.utils.enum import Role


class AttendancePermissionPolicy(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        # El alumno solo puede leer
        if request.user.role == Role.STUDENT:
            return request.method in SAFE_METHODS

        return request.user.role in [Role.ADMIN, Role.TEACHER]

    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.role == Role.ADMIN:
            return obj.enrollment.group.organization == user.organization
        if user.role == Role.TEACHER:
            return obj.enrollment.group.teacher == user
        if user.role == Role.STUDENT:
            # El alumno solo puede ver su propia asistencia
            return obj.enrollment.student == user

        return False
