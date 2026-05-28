from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from app.users.models import User
from app.utils.enum import Role


class TestUserSecurityTests(APITestCase):
    def setUp(self):

        self.student_user = User.objects.create_user(
            email="student@test.com",
            password="testpassword123",
            first_name="Alumno",
            last_name="Test",
            role=Role.STUDENT,
        )

        refresh = RefreshToken.for_user(self.student_user)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {refresh.access_token}")

    def test_student_cannot_escalate_role_via_patch(self):
        url = reverse("users-detail", kwargs={"pk": self.student_user.id})

        malicious_data = {"first_name": "Hacker", "role": Role.ADMIN}

        response = self.client.patch(url, malicious_data, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.student_user.refresh_from_db()

        self.assertEqual(self.student_user.role, Role.STUDENT)
        self.assertEqual(self.student_user.first_name, "Hacker")
