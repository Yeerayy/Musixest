from django.db import models
from django.utils.translation import gettext_lazy as _


class Role(models.TextChoices):
    ADMIN = "ADMIN", _("Administración")
    TEACHER = "TEACHER", _("Profesorado")
    STUDENT = "STUDENT", _("Alumnado")


class InstrumentType(models.TextChoices):
    STRING = "STRING", _("Corda")
    WOODWIND = "WOODWIND", _("Vento-Madeira")
    BRASS = "BRASS", _("Vento-Metal")
    PERCUSSION = "PERCUSSION", _("Percusión")
    KEYBOARD = "KEYBOARD", _("Teclado")
    VOICE = "VOICE", _("Voz")
