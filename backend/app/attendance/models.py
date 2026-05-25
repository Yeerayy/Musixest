from django.db import models

from app.enrollment.models import Enrollment
from django.utils.translation import gettext_lazy as _

from app.utils.enum import AttendanceType
from app.academic_year.models import AcademicYear


# Create your models here.
class Attendance(models.Model):
    enrollment = models.ForeignKey(
        Enrollment,
        on_delete=models.CASCADE,
        related_name="attendance_records",
        verbose_name=_("Matrícula"),
    )
    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.CASCADE,
        related_name="attendance_records",
        verbose_name=_("Curso académico"),
    )
    date = models.DateField(_("Data da clase"))
    status = models.CharField(
        _("Estado"),
        max_length=10,
        choices=AttendanceType.choices,
        default=AttendanceType.PRESENT,
    )
    notes = models.TextField(_("Observacións"), blank=True)

    class Meta:
        unique_together = ("enrollment", "date")
        verbose_name = _("Rexistro de asistencia")
        verbose_name_plural = _("Rexistros de asistencia")
        ordering = ["-date"]

    def __str__(self):
        return f"{self.enrollment.student} - {self.date} - {self.status}"
