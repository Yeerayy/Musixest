from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from app.users.models import User
from app.groups.models import AcademicGroup
from app.organization.models import Organization
from app.utils.enum import Role, ResourceType
from app.media_repo.models import Resource


# Create your tests here.
class MediaRepoSecurityTests(APITestCase):
    def setUp(self):
        self.org = Organization.objects.create(name="Escola Test")

        self.teacher = User.objects.create_user(
            email="teacher@test.com",
            password="pwd",
            first_name="T",
            last_name="1",
            role=Role.TEACHER,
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
        self.other_teacher = User.objects.create_user(
            email="other@test.com",
            password="pwd",
            first_name="T",
            last_name="2",
            role=Role.TEACHER,
            organization=self.org,
        )

        self.group = AcademicGroup.objects.create(
            name="Banda",
            subject="Banda",
            teacher=self.teacher,
            schedule="Luns",
            organization=self.org,
        )
        self.resource = Resource.objects.create(
            title="Partitura",
            file_type=ResourceType.PDF,
            s3_key="key123",
            group=self.group,
        )

    def authenticate(self, user):
        token = RefreshToken.for_user(user).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_student_cannot_generate_presigned_url(self):
        """Un alumno NUNCA puede pedir URLs de subida a S3."""
        self.authenticate(self.student)
        url = reverse("presigned-url")
        data = {
            "file_name": "test.pdf",
            "content_type": "application/pdf",
            "group_id": str(self.group.id),
        }

        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_teacher_cannot_delete_other_teachers_resource(self):
        """Un profesor no puede borrar recursos de grupos que no imparte."""
        self.authenticate(self.other_teacher)  # Profesor ajeno al grupo
        url = reverse("resources-detail", kwargs={"pk": self.resource.id})

        response = self.client.delete(url)
        # DRF devuelve 404 en lugar de 403 cuando el get_queryset filtra los objetos no permitidos
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
