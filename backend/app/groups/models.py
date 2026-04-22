from django.db import models

#
from django.conf import settings


# Create your models here.
class AcademicGroup(models.Model):
    """
    Representa un grupo de alumnos (clase, banda, coro, etc.) ao cal lle imparte clase un profesor.
    """

    name = models.CharField("Nome do Grupo", max_length=100, unique=True)

    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Profesor",
        related_name="teaching_groups",
        null=True,
        limit_choices_to={"role": "TEACHER"},
        on_delete=models.SET_NULL,
    )

    students = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        verbose_name="Estudantes",
        related_name="student_groups",
        blank=True,
        limit_choices_to={"role": "STUDENT"},
    )

    # TODO Serán FK
    subject = models.CharField("Materia", max_length=100)
    classroom = models.CharField("Aula", max_length=100, blank=True)

    schedule = models.CharField(
        "Horario",
        max_length=200,
        help_text="Ex: Luns e Venres 16:00-17:00",
    )

    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Grupo Académico"
        verbose_name_plural = "Grupos Académicos"

    def __str__(self):
        return f"{self.name} - {self.subject} ({self.teacher})"
