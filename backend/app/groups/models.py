import uuid

from django.db import models
from django.utils.translation import gettext_lazy as _
from django.conf import settings

from app.organization.models import Organization


# Create your models here.
class WeekDay(models.IntegerChoices):
    MONDAY = 0, _("Luns")
    TUESDAY = 1, _("Martes")
    WEDNESDAY = 2, _("Mércores")
    THURSDAY = 3, _("Xoves")
    FRIDAY = 4, _("Venres")
    SATURDAY = 5, _("Sábado")
    SUNDAY = 6, _("Domingo")


class GroupSchedule(models.Model):
    group = models.ForeignKey(
        "AcademicGroup", on_delete=models.CASCADE, related_name="schedules"
    )
    weekday = models.IntegerField(_("Día da semana"), choices=WeekDay.choices)
    start_time = models.TimeField(_("Hora de inicio"))
    end_time = models.TimeField(_("Hora de fin"))

    class Meta:
        verbose_name = _("Horario do grupo")
        verbose_name_plural = _("Horarios dos grupos")
        # Un grupo no puede tener dos horarios superpuestos el mismo día empezando a la misma hora
        unique_together = ["group", "weekday", "start_time"]
        ordering = ["weekday", "start_time"]

    def __str__(self):
        return f"{self.get_weekday_display()} de {self.start_time.strftime('%H:%M')} a {self.end_time.strftime('%H:%M')}"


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

    subject = models.CharField(_("Materia"), max_length=100)
    classroom = models.CharField(_("Aula"), max_length=100, blank=True)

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
