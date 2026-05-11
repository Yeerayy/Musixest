import uuid

from django.db import models
from django.utils.translation import gettext_lazy as _
from django.conf import settings

from app.organization.models import Organization


# Create your models here.
class AcademicGroup(models.Model):
    """
    Representa un grupo de alumnos (clase, banda, coro, etc.) ao cal lle imparte clase un profesor.
    """

    id = models.UUIDField(
        _("Identificador único"), primary_key=True, default=uuid.uuid4, editable=False
    )

    name = models.CharField(_("Nome do Grupo"), max_length=100)

    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name=_("Profesor"),
        related_name="teaching_groups",
        null=True,
        limit_choices_to={"role": "TEACHER"},
        on_delete=models.SET_NULL,
    )
    students = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        verbose_name=_("Estudantes"),
        related_name="student_groups",
        blank=True,
        limit_choices_to={"role": "STUDENT"},
    )

    # TODO Serán FK
    subject = models.CharField(_("Materia"), max_length=100)
    classroom = models.CharField(_("Aula"), max_length=100, blank=True)

    schedule = models.CharField(
        _("Horario"),
        max_length=200,
        help_text=_("Ex: Luns e Venres 16:00-17:00"),
    )

    is_active = models.BooleanField(default=True)

    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="groups",
        verbose_name=_("Organización"),
    )

    class Meta:
        verbose_name = _("Grupo Académico")
        verbose_name_plural = _("Grupos Académicos")

    def __str__(self):
        teacher_name = self.teacher.get_full_name() if self.teacher else "Sen asignar"
        return f"{self.name} - {self.subject} ({teacher_name})"
