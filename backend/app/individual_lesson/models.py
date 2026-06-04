import uuid

from django.db import models
from django.conf import settings

from app.organization.models import Organization
from app.groups.models import WeekDay


class IndividualLesson(models.Model):
    id = models.UUIDField(
        "Identificador único", primary_key=True, default=uuid.uuid4, editable=False
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Profesor",
        related_name="individual_lessons_as_teacher",
        null=True,
        limit_choices_to={"role": "TEACHER"},
        on_delete=models.SET_NULL,
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="Alumno",
        related_name="individual_lessons_as_student",
        null=True,
        limit_choices_to={"role": "STUDENT"},
        on_delete=models.SET_NULL,
    )
    subject = models.CharField("Materia", max_length=100)
    classroom = models.CharField("Aula", max_length=100, blank=True)
    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        related_name="individual_lessons",
        verbose_name="Organización",
    )
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Clase individual"
        verbose_name_plural = "Clases individuais"

    def __str__(self):
        teacher_name = self.teacher.get_full_name() if self.teacher else "Sen asignar"
        student_name = self.student.get_full_name() if self.student else "Sen asignar"
        return f"{self.subject} — {teacher_name} → {student_name}"


class IndividualLessonSchedule(models.Model):
    lesson = models.ForeignKey(
        IndividualLesson, on_delete=models.CASCADE, related_name="schedules"
    )
    weekday = models.IntegerField("Día da semana", choices=WeekDay.choices)
    start_time = models.TimeField("Hora de inicio")
    end_time = models.TimeField("Hora de fin")

    class Meta:
        verbose_name = "Horario de clase individual"
        verbose_name_plural = "Horarios de clases individuais"
        unique_together = ["lesson", "weekday", "start_time"]
        ordering = ["weekday", "start_time"]

    def __str__(self):
        return f"{self.lesson} — {self.get_weekday_display()} {self.start_time.strftime('%H:%M')}-{self.end_time.strftime('%H:%M')}"
