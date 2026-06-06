from django.db import models


class Role(models.TextChoices):
    ADMIN = "ADMIN", "Administración"
    TEACHER = "TEACHER", "Profesorado"
    STUDENT = "STUDENT", "Alumnado"


class InstrumentType(models.TextChoices):
    STRING = "STRING", "Corda"
    WOODWIND = "WOODWIND", "Vento-Madeira"
    BRASS = "BRASS", "Vento-Metal"
    PERCUSSION = "PERCUSSION", "Percusión"
    KEYBOARD = "KEYBOARD", "Teclado"
    VOICE = "VOICE", "Voz"


class ResourceType(models.TextChoices):
    PDF = "P", "Partitura (PDF)"
    MP3 = "M", "Audio (MP3)"


ALLOWED_MIME_TYPES: dict[str, str] = {
    "application/pdf": ".pdf",
    "audio/mpeg": ".mp3",
}


class AttendanceType(models.TextChoices):
    PRESENT = "PRESENT", "Presente"
    ABSENT = "ABSENT", "Ausente"
    LATE = "LATE", "Tarde"
    EXCUSED = "EXCUSED", "Xustificado"
