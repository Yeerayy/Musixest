from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from app.users.models import User
from app.utils.enum import Role


# Create your tests here.
class TestUserSecurityTests(APITestCase):
    def setUp(self):
        # 1. Crear un usuario estudiante normal
        self.student_user = User.objects.create_user(
            email="student@test.com",
            password="testpassword123",
            first_name="Alumno",
            last_name="Test",
            role=Role.STUDENT,
        )

        # 2. Generar su token JWT
        refresh = RefreshToken.for_user(self.student_user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

    def test_student_cannot_escalate_role_via_patch(self):
        """
        Verifica que si un estudiante intenta inyectar el campo 'role'
        en su propio perfil, la API lo ignora y no le da permisos de ADMIN.
        """
        url = reverse("users-detail", kwargs={"pk": self.student_user.id})

        # El estudiante intenta hackear su rol
        malicious_data = {"first_name": "Hacker", "role": Role.ADMIN}

        response = self.client.patch(url, malicious_data, format="json")

        # La petición debería ser exitosa (200 OK) porque modificar el first_name es válido
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Recargamos el usuario desde la base de datos
        self.student_user.refresh_from_db()

        # VERIFICACIÓN CRÍTICA: El rol DEBE seguir siendo STUDENT
        self.assertEqual(self.student_user.role, Role.STUDENT)
        self.assertEqual(
            self.student_user.first_name, "Hacker"
        )  # Esto sí debió cambiar
