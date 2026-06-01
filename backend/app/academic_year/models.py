import uuid
from django.db import models

from app.organization.models import Organization


class AcademicYear(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="academic_years",
        verbose_name="Organización",
    )
    start_year = models.PositiveIntegerField("Ano de inicio")
    end_year = models.PositiveIntegerField("Ano de fin")
    start_date = models.DateField("Data de inicio")
    end_date = models.DateField("Data de fin")
    is_active = models.BooleanField("Curso activo", default=True)

    class Meta:
        unique_together = ("organization", "start_year", "end_year")
        verbose_name = "Curso académico"
        verbose_name_plural = "Cursos académicos"
        ordering = ["-start_year"]

    def __str__(self):
        return f"{self.start_year}-{self.end_year} ({self.organization})"


class AcademicPeriod(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    academic_year = models.ForeignKey(
        AcademicYear,
        on_delete=models.CASCADE,
        related_name="periods",
        verbose_name="Curso académico",
    )
    name = models.CharField("Nome", max_length=100)
    start_date = models.DateField("Data de inicio")
    end_date = models.DateField("Data de fin")

    class Meta:
        unique_together = ("academic_year", "name")
        verbose_name = "Período académico"
        verbose_name_plural = "Períodos académicos"
        ordering = ["start_date"]

    def __str__(self):
        return f"{self.name} ({self.academic_year})"
