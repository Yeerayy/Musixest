import uuid
from django.db import models
from django.utils.translation import gettext_lazy as _
from app.organization.models import Organization


# Create your models here.
class AcademicYear(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="academic_years",
        verbose_name=_("Organización"),
    )
    start_year = models.PositiveIntegerField(_("Ano de inicio"))  # ej. 2025
    end_year = models.PositiveIntegerField(_("Ano de fin"))  # ej. 2026
    start_date = models.DateField(_("Data de inicio"))
    end_date = models.DateField(_("Data de fin"))
    is_active = models.BooleanField(_("Curso activo"), default=True)

    class Meta:
        unique_together = ("organization", "start_year", "end_year")
        verbose_name = _("Curso académico")
        verbose_name_plural = _("Cursos académicos")
        ordering = ["-start_year"]

    def __str__(self):
        return f"{self.start_year}-{self.end_year} ({self.organization})"


class AcademicPeriod(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.CASCADE,
        related_name="periods",
        verbose_name=_("Curso académico"),
    )
    name = models.CharField(_("Nome"), max_length=100)  # ej. "Primeiro trimestre"
    start_date = models.DateField(_("Data de inicio"))
    end_date = models.DateField(_("Data de fin"))

    class Meta:
        unique_together = ("academic_year", "name")
        verbose_name = _("Período académico")
        verbose_name_plural = _("Períodos académicos")
        ordering = ["start_date"]

    def __str__(self):
        return f"{self.name} ({self.academic_year})"
