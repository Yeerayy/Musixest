from datetime import date

from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from app.users.models import User
from app.organization.models import Organization
from app.utils.enum import Role
from app.academic_year.models import AcademicYear, AcademicPeriod


# Create your tests here.
class AcademicPeriodValidationTests(APITestCase):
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

        self.year = AcademicYear.objects.create(
            organization=self.org,
            start_year=2025,
            end_year=2026,
            start_date=date(2025, 9, 1),
            end_date=date(2026, 6, 30),
        )
        # Período existente: Septiembre a Diciembre
        self.period1 = AcademicPeriod.objects.create(
            academic_year=self.year,
            name="1º Trimestre",
            start_date=date(2025, 9, 15),
            end_date=date(2025, 12, 20),
        )

        token = RefreshToken.for_user(self.admin).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_cannot_create_overlapping_period(self):
        """Bloquea la creación de un período que pise fechas de otro existente."""
        url = reverse("academic-years-add-period", kwargs={"pk": self.year.id})
        # Intentamos crear un período que empieza en Noviembre (solapa con period1)
        data = {
            "name": "Trimestre Solapado",
            "start_date": "2025-11-01",
            "end_date": "2026-03-01",
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        errors = response.data.get("errors", [])
        error_attrs = [err.get("attr") for err in errors]
        self.assertIn("non_field_errors", error_attrs)

    def test_cannot_create_period_outside_academic_year(self):
        """Un período no puede empezar antes del curso escolar."""
        url = reverse("academic-years-add-period", kwargs={"pk": self.year.id})
        data = {
            "name": "Curso de Verán",
            "start_date": "2025-08-01",  # Antes de start_date del curso
            "end_date": "2025-08-30",
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        errors = response.data.get("errors", [])
        error_attrs = [err.get("attr") for err in errors]
        self.assertIn("start_date", error_attrs)
