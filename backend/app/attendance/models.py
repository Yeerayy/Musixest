from django.db import models

from app.enrollment.models import Enrollment

from app.utils.enum import AttendanceType
from app.academic_year.models import AcademicYear


class Attendance(models.Model):
    enrollment = models.ForeignKey(
        Enrollment,
        on_delete=models.CASCADE,
        related_name="attendance_records",
        verbose_name="Matrícula",
    )
    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.CASCADE,
        related_name="attendance_records",
        verbose_name="Curso académico",
    )
    date = models.DateField("Data da clase")
    status = models.CharField(
        "Estado",
        max_length=10,
        choices=AttendanceType.choices,
        default=AttendanceType.PRESENT,
    )
    notes = models.TextField("Observacións", blank=True)

    class Meta:
        unique_together = ("enrollment", "date")
        verbose_name = "Rexistro de asistencia"
        verbose_name_plural = "Rexistros de asistencia"
        ordering = ["-date"]

    def __str__(self):
        return f"{self.enrollment.student} - {self.date} - {self.status}"
