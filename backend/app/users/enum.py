from enum import Enum


class Role(Enum):
    ADMIN = "ADMIN"
    TEACHER = "TEACHER"
    STUDENT = "STUDENT"

    ROLE_CHOICES = (
        (ADMIN, "Administración"),
        (TEACHER, "Profesorado"),
        (STUDENT, "Alumnado"),
    )
