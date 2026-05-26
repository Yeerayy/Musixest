from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from app.users.models import User
from app.groups.models import AcademicGroup
from app.organization.models import Organization
from app.utils.enum import Role
from app.enrollment.models import Enrollment


# Create your tests here.
class EnrollmentIntegrityTests(APITestCase):
    def setUp(self):
        self.org = Organization.objects.create(name="Escola Test")
        self.admin = User.objects.create_user(
            email="admin@test.com",
            password="pwd",
            first_name="A",
            last_name="1",
            role=Role.ADMIN,
            organization=self.org,
        )
        self.student = User.objects.create_user(
            email="student@test.com",
            password="pwd",
            first_name="S",
            last_name="1",
            role=Role.STUDENT,
            organization=self.org,
        )
        self.group = AcademicGroup.objects.create(
            name="Linguaxe", subject="LM", schedule="Luns", organization=self.org
        )

        # Matriculamos al alumno por primera vez
        Enrollment.objects.create(student=self.student, group=self.group)

        token = RefreshToken.for_user(self.admin).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_cannot_enroll_student_twice_in_same_group(self):
        """La API debe capturar el duplicado antes de llegar a la base de datos y devolver 400, no 500."""
        url = reverse("enrollments-list")
        data = {
            "student": str(self.student.id),
            "group": str(self.group.id),
            "is_active": True,
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        errors = response.data.get("errors", [])
        error_attrs = [err.get("attr") for err in errors]
        self.assertIn("non_field_errors", error_attrs)
