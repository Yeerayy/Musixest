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


class ResourceType(models.TextChoices):
    PDF = "P", "Partitura (PDF)"
    MP3 = "M", "Audio (MP3)"


ALLOWED_MIME_TYPES: dict[str, str] = {
    "application/pdf": ".pdf",
    "audio/mpeg": ".mp3",
}


class AttendanceType(models.TextChoices):
    PRESENT = "PRESENT", _("Presente")
    ABSENT = "ABSENT", _("Ausente")
    LATE = "LATE", _("Tarde")
    EXCUSED = "EXCUSED", _("Xustificado")
