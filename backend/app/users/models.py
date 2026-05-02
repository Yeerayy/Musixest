#
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin

#
from .managers import UserManager

# Create your models here.


class User(AbstractBaseUser, PermissionsMixin):
    """Modelo de Usuario"""

    email = models.EmailField("Email", max_length=254, unique=True)

    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    date_joined = models.DateTimeField(
        "Data de inscripción na Base de Datos", auto_now_add=True
    )

    first_name = models.CharField("Nome", max_length=150, blank=False)
    last_name = models.CharField("Apelidos", max_length=150, blank=False)

    alias = models.CharField("Apodo", max_length=150, blank=True)

    ADMIN = "ADMIN"
    TEACHER = "TEACHER"
    STUDENT = "STUDENT"

    ROLE_CHOICES = (
        (ADMIN, "Administración"),
        (TEACHER, "Profesorado"),
        (STUDENT, "Alumnado"),
    )

    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES,
        default=STUDENT,
        help_text="Rol do usuario no sistema",
    )

    avatar = models.ImageField(
        "Avatar",
        upload_to="avatars/",
        null=True,
        blank=True,
        help_text="Imaxe de perfil do usuario",
    )

    # Preferencias do usuario
    dark_mode = models.BooleanField("Modo Escuro", default=True)
    keep_screen_on = models.BooleanField("Pantalla sempre acesa", default=False)
    notifications_enabled = models.BooleanField("Notificacións activas", default=False)

    # Datos Administrativos (non os pode cambiar o usuario)
    # instrument = models.ForeignKey(Instruments, on_delete=models.CASCADE)
    instrument = models.CharField(
        "Instrumentos", max_length=100, null=True, blank=True
    )  # Pode non ter instrumento pero si teoría musical

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"

    def save(self, *args, **kwargs):
        if self.role == self.ADMIN:
            self.is_staff = True
        else:
            self.is_staff = False

        super().save(*args, **kwargs)

    def is_teacher(self):
        return self.role == self.TEACHER

    def is_student(self):
        return self.role == self.STUDENT

    def __str__(self):
        return f"{self.last_name.capitalize()}, {self.first_name.capitalize()} ({self.role.capitalize()})"
