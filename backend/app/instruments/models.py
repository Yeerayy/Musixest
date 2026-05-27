import uuid

from django.db import models
from django.utils.translation import gettext_lazy as _

from app.utils.enum import InstrumentType
from app.organization.models import Organization


# Create your models here.
class Instrument(models.Model):
    """
    Modelo que representa os instrumentos musicais.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    name = models.CharField(
        _("Nome do instrumento"), max_length=100, blank=False, null=False
    )
    description = models.CharField(
        _("Descrición do instrumento"), max_length=250, blank=True, null=True
    )
    family = models.CharField(
        _("Familia do instrumento"), max_length=15, choices=InstrumentType.choices
    )
    image_key = models.CharField(
        _("Imaxe do instrumento"), max_length=255, null=True, blank=True
    )

    is_active = models.BooleanField(default=True)

    organization = models.ForeignKey(
        Organization, on_delete=models.CASCADE, related_name="instruments"
    )

    class Meta:
        unique_together = ["name", "organization"]

        verbose_name = _("Instrumento")
        verbose_name_plural = _("Instrumentos")

    def __str__(self):
        return f"{self.name} ({self.get_family_display()})"
