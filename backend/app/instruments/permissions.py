from rest_framework import permissions

from app.utils.enum import Role


class InstrumentPermissionPolicy(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.method in permissions.SAFE_METHODS:
            return True

        return request.user.role == Role.ADMIN
