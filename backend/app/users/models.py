import uuid
import logging

from django.db import models, transaction
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin

from rest_framework_simplejwt.token_blacklist.models import (
    OutstandingToken,
    BlacklistedToken,
)

from app.utils.enum import Role
from app.instruments.models import Instrument
from app.organization.models import Organization

from .managers import UserManager

logger = logging.getLogger("musixest.security")


class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(
        "Identificador único", primary_key=True, default=uuid.uuid4, editable=False
    )

    email = models.EmailField("Enderezo de correo", max_length=254, unique=True)

    is_staff = models.BooleanField("Acceso ao panel de administración", default=False)
    is_active = models.BooleanField("Conta activa", default=True)

    force_password_change = models.BooleanField(
        "Forzar cambio de contrasinal", default=True
    )

    date_joined = models.DateTimeField("Data de incorporación", auto_now_add=True)

    first_name = models.CharField("Nome", max_length=150, blank=False)
    last_name = models.CharField("Apelidos", max_length=150, blank=False)
    alias = models.CharField("Alcume", max_length=150, blank=True)

    role = models.CharField(
        "Rol no sistema",
        max_length=10,
        choices=Role.choices,
        default=Role.STUDENT,
        db_index=True,
        help_text="Rol do usuario no sistema",
    )

    avatar_key = models.CharField(
        "Chave do avatar en SeaweedFS",
        max_length=255,
        null=True,
        blank=True,
        help_text="Ruta interna do obxecto no almacenamento S3",
    )

    keep_screen_on = models.BooleanField("Pantalla sempre acesa", default=False)
    notifications_enabled = models.BooleanField("Notificacións activas", default=False)

    instrument = models.ForeignKey(
        Instrument,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
        verbose_name="Instrumentos",
    )

    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="users",
        verbose_name="Organización",
    )

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    class Meta:
        verbose_name = "Persoa Usuaria"
        verbose_name_plural = "Persoas Usuarias"
        ordering = ["-date_joined"]

    def save(self, *args, **kwargs):
        if self.pk:
            try:
                old = User.objects.get(pk=self.pk)

                if old.role != self.role:
                    logger.warning(
                        f"AUDITORIA: O usuario {self.email} cambiou de rol de {old.get_role_display()} a {self.get_role_display()}",
                        extra={
                            "user_id": str(self.pk),
                            "email": self.email,
                            "old_role": old.role,
                            "new_role": self.role,
                        },
                    )

                if old.is_active and not self.is_active:
                    logger.warning(
                        f"AUDITORIA: A conta do usuario {self.email} foi desactivada",
                        extra={
                            "user_id": str(self.pk),
                            "email": self.email,
                        },
                    )

                if old.role != self.role or (old.is_active and not self.is_active):
                    with transaction.atomic():
                        tokens = OutstandingToken.objects.filter(user=self)
                        BlacklistedToken.objects.bulk_create(
                            [BlacklistedToken(token=t) for t in tokens],
                            ignore_conflicts=True,
                        )

            except User.DoesNotExist:
                pass

        super().save(*args, **kwargs)

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}"

    def __str__(self):
        return f"{self.last_name}, {self.first_name} ({self.get_role_display()})"
