from datetime import date

from django.urls import reverse

from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from app.users.models import User
from app.groups.models import AcademicGroup
from app.organization.models import Organization
from app.academic_year.models import AcademicYear
from app.enrollment.models import Enrollment
from app.utils.enum import Role, AttendanceType
from app.attendance.models import Attendance


# Create your tests here.
class AttendanceBulkTests(APITestCase):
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

        self.student1 = User.objects.create_user(
            email="s1@test.com",
            password="pwd",
            first_name="S1",
            last_name="1",
            role=Role.STUDENT,
            organization=self.org,
        )
        self.student2 = User.objects.create_user(
            email="s2@test.com",
            password="pwd",
            first_name="S2",
            last_name="1",
            role=Role.STUDENT,
            organization=self.org,
        )

        self.year = AcademicYear.objects.create(
            organization=self.org,
            start_year=2025,
            end_year=2026,
            start_date=date(2025, 9, 1),
            end_date=date(2026, 6, 30),
        )
        self.group = AcademicGroup.objects.create(
            name="Percusión",
            subject="Percusión",
            teacher=self.teacher,
            schedule="Martes",
            organization=self.org,
        )

        self.enr1 = Enrollment.objects.create(student=self.student1, group=self.group)
        self.enr2 = Enrollment.objects.create(student=self.student2, group=self.group)

        token = RefreshToken.for_user(self.teacher).access_token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_bulk_attendance_creation(self):
        """Pasar lista asigna PRESENT por defecto y aplica los overrides enviados."""
        url = reverse("attendance-pass-list")
        data = {
            "group_id": str(self.group.id),
            "academic_year_id": str(self.year.id),
            "date": "2026-05-26",
            "records": [
                {
                    "enrollment_id": str(self.enr1.id),
                    "status": AttendanceType.ABSENT,  # S1 faltó
                    "notes": "Enfermo",
                }
                # S2 no se envía, debe quedar como PRESENT
            ],
        }
        response = self.client.post(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # Validar la base de datos real
        att1 = Attendance.objects.get(enrollment=self.enr1, date="2026-05-26")
        att2 = Attendance.objects.get(enrollment=self.enr2, date="2026-05-26")

        self.assertEqual(att1.status, AttendanceType.ABSENT)
        self.assertEqual(att2.status, AttendanceType.PRESENT)
