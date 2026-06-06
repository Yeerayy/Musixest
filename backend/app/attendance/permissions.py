from rest_framework.permissions import BasePermission, SAFE_METHODS

from app.utils.enum import Role


class AttendancePermissionPolicy(BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.user.role == Role.STUDENT:
            return request.method in SAFE_METHODS

        return request.user.role in [Role.ADMIN, Role.TEACHER]

    def has_object_permission(self, request, view, obj):
        user = request.user

        if user.role == Role.ADMIN:
            return True

        if user.role == Role.TEACHER:
            if obj.enrollment:
                return obj.enrollment.group.teacher == user
            elif obj.individual_lesson:
                return obj.individual_lesson.teacher == user
            return False

        if user.role == Role.STUDENT:
            if obj.enrollment:
                return obj.enrollment.student == user
            elif obj.individual_lesson:
                return obj.individual_lesson.student == user
            return False

        return False
