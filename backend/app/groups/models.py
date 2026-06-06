import uuid

from django.db import models
from django.conf import settings

from app.organization.models import Organization


class WeekDay(models.IntegerChoices):
    MONDAY = 0, "Luns"
    TUESDAY = 1, "Martes"
    WEDNESDAY = 2, "Mércores"
    THURSDAY = 3, "Xoves"
    FRIDAY = 4, "Venres"
    SATURDAY = 5, "Sábado"
    SUNDAY = 6, "Domingo"


class GroupSchedule(models.Model):
    group = models.ForeignKey(
        "AcademicGroup", on_delete=models.CASCADE, related_name="schedules"
    )
    weekday = models.IntegerField("Día da semana", choices=WeekDay.choices)
    start_time = models.TimeField("Hora de inicio")
    end_time = models.TimeField("Hora de fin")

    class Meta:
        verbose_name = "Horario do grupo"
        verbose_name_plural = "Horarios dos grupos"
        unique_together = ["group", "weekday", "start_time"]
        ordering = ["weekday", "start_time"]

    def __str__(self):
        return f"{self.get_weekday_display()} de {self.start_time.strftime('%H:%M')} a {self.end_time.strftime('%H:%M')}"


class AcademicGroup(models.Model):
    id = models.UUIDField(
        "Identificador único", primary_key=True, default=uuid.uuid4, editable=False
    )

    name = models.CharField("Nome do Grupo", max_length=100)

    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Profesor",
        related_name="teaching_groups",
        null=True,
        limit_choices_to={"role": "TEACHER"},
        on_delete=models.SET_NULL,
    )

    subject = models.CharField("Materia", max_length=100)
    classroom = models.CharField("Aula", max_length=100, blank=True)

    is_active = models.BooleanField(default=True)

    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="groups",
        verbose_name="Organización",
    )

    class Meta:
        verbose_name = "Grupo Académico"
        verbose_name_plural = "Grupos Académicos"

    def __str__(self):
        teacher_name = self.teacher.get_full_name() if self.teacher else "Sen asignar"
        return f"{self.name} - {self.subject} ({teacher_name})"
