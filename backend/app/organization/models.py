import uuid

from django.db import models
from django.utils.translation import gettext_lazy as _


class Organization(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(_("Nome da organización"), max_length=100, unique=True)

    address = models.CharField(
        _("Dirección do centro"), max_length=100, null=True, blank=True
    )
    phone = models.CharField(
        _("Número de teléfono do centro"), max_length=9, null=True, blank=True
    )
    email = models.EmailField(
        _("Dirección de correo do centro"), max_length=254, null=True, blank=True
    )

    logo_key = models.CharField(
        _("Logo do centro"), max_length=255, null=True, blank=True
    )

    academic_year_start_day = models.PositiveSmallIntegerField(
        _("Día de inicio do ano académico"), default=8
    )
    academic_year_start_month = models.PositiveSmallIntegerField(
        _("Mes de inicio do ano académico"), default=9
    )

    is_active = models.BooleanField(_("Actualmente activa"), default=True)

    class Meta:
        verbose_name = _("Organización")
        verbose_name_plural = _("Organizacións")

    def __str__(self):
        return f"{self.name}"
