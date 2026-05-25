from rest_framework.permissions import BasePermission
from app.utils.enum import Role


class AttendancePermissionPolicy(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return request.user.role in [Role.ADMIN, Role.TEACHER]

    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.role == Role.ADMIN:
            return obj.enrollment.group.organization == user.organization
        if user.role == Role.TEACHER:
            return obj.enrollment.group.teacher == user
        return False
