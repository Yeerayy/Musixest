from django.db import models

from app.enrollment.models import Enrollment
from app.individual_lesson.models import IndividualLesson
from app.utils.enum import AttendanceType
from app.academic_year.models import AcademicYear


class Attendance(models.Model):
    enrollment = models.ForeignKey(
        Enrollment,
        on_delete=models.PROTECT,
        related_name="attendance_records",
        verbose_name="Matrícula",
        null=True,
        blank=True,
    )

    individual_lesson = models.ForeignKey(
        IndividualLesson,
        on_delete=models.PROTECT,
        related_name="attendance_records",
        verbose_name="Clase individual",
        null=True,
        blank=True,
    )

    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.PROTECT,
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
        verbose_name = "Rexistro de asistencia"
        verbose_name_plural = "Rexistros de asistencia"
        constraints = [
            models.UniqueConstraint(
                fields=["enrollment", "date"],
                condition=models.Q(enrollment__isnull=False),
                name="unique_attendance_enrollment_date",
            ),
            models.UniqueConstraint(
                fields=["individual_lesson", "date"],
                condition=models.Q(individual_lesson__isnull=False),
                name="unique_attendance_individual_date",
            ),
            models.CheckConstraint(
                condition=(
                    models.Q(enrollment__isnull=False, individual_lesson__isnull=True)
                    | models.Q(enrollment__isnull=True, individual_lesson__isnull=False)
                ),
                name="attendance_mutually_exclusive_fk",
            ),
        ]

    def __str__(self):
        if self.enrollment:
            return f"{self.enrollment.student} - {self.date} - {self.status}"
        elif self.individual_lesson:
            return f"{self.individual_lesson.student} (individual) - {self.date} - {self.status}"
        return f"Asistencia - {self.date} - {self.status}"

    @property
    def student(self):
        if self.enrollment:
            return self.enrollment.student
        elif self.individual_lesson:
            return self.individual_lesson.student
        return None

    @property
    def teacher(self):
        if self.enrollment:
            return self.enrollment.group.teacher
        elif self.individual_lesson:
            return self.individual_lesson.teacher
        return None
