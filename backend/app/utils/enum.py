from django.db import models
from django.utils.translation import gettext_lazy as _


class Role(models.TextChoices):
    ADMIN = "ADMIN", _("Administración")
    TEACHER = "TEACHER", _("Profesorado")
    STUDENT = "STUDENT", _("Alumnado")


class InstrumentType(models.TextChoices):
    STRING = "STRING", _("Instrumentos de corda")
    WOODWIND = "WOODWIND", _("Instrumentos de vento-madeira")
    BRASS = "BRASS", _("Instrumentos de vento-metal")
    PERCUSSION = "PERCUSSION", _("Instrumentos de percusión")
    KEYBOARD = "KEYBOARD", _("Instrumentos de teclado")
    VOICE = "VOICE", _("Voz")
