import uuid

from django.db import models


class Organization(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField("Nome da organización", max_length=100, unique=True)

    address = models.CharField(
        "Dirección do centro", max_length=100, null=True, blank=True
    )
    phone = models.CharField(
        "Número de teléfono do centro", max_length=9, null=True, blank=True
    )
    email = models.EmailField(
        "Dirección de correo do centro", max_length=254, null=True, blank=True
    )

    logo_key = models.CharField("Logo do centro", max_length=255, null=True, blank=True)

    academic_year_start_day = models.PositiveSmallIntegerField(
        "Día de inicio do ano académico", default=8
    )
    academic_year_start_month = models.PositiveSmallIntegerField(
        "Mes de inicio do ano académico", default=9
    )

    is_active = models.BooleanField("Actualmente activa", default=True)

    class Meta:
        verbose_name = "Organización"
        verbose_name_plural = "Organizacións"

    def __str__(self):
        return f"{self.name}"
