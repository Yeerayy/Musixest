from rest_framework import permissions


class GroupPermissionPolicy(permissions.BasePermission):
    """
    - Admin: Pode facer todo
    - Teacher: Pode Ver e Editar grupos
    - Student: Só poden ver os grupos
    """

    def has_permission(self, request, view):
        # As accións de lectura (GET, HEAD, OPTIONS) están permitidas para calquera
        if request.method in permissions.SAFE_METHODS:
            return True

        # Para crear ou borrar groupos, comprobamos se é ADMIN
        if request.user.role == "ADMIN":
            return True

        # Un profe pode editar os grupos
        if request.user.role == "TEACHER":
            return request.method in ["PUT", "PATCH"]

        return False
