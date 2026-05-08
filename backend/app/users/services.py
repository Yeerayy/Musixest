from rest_framework import status
from rest_framework.response import Response


# Create your views here.
def change_password(self, request, pk=None):
    user = self.get_object()
    old_password = request.data.get("old_password")
    new_password = request.data.get("new_password")

    if not user.check_password(old_password):
        return Response(
            {"old_password": ["Contrasinal incorrecta."]},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not new_password:
        return Response(
            {"error": "Nova contrasinal obrigatoria"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if new_password == old_password:
        return Response(
            {"error": "A nova contrasinal debe ser diferente da anterior."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.set_password(new_password)
    user.save()
    return Response({"detail": "Contrasinal actualizada con éxito"}, status.HTTP_200_OK)
