import uuid
import logging

from django.db import models, transaction
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.utils.translation import gettext_lazy as _

from rest_framework_simplejwt.token_blacklist.models import (
    OutstandingToken,
    BlacklistedToken,
)

from app.utils.enum import Role
from app.instruments.models import Instrument
from app.organization.models import Organization

from .managers import UserManager

#
logger = logging.getLogger("musixest.security")


# Create your models here.
class User(AbstractBaseUser, PermissionsMixin):
    """
    Modelo de Persoa Usuaria.
    Implementa autenticación por email e segregación por roles.
    """

    id = models.UUIDField(
        _("Identificador único"), primary_key=True, default=uuid.uuid4, editable=False
    )

    email = models.EmailField(_("Enderezo de correo"), max_length=254, unique=True)

    is_staff = models.BooleanField(
        _("Acceso ao panel de administración"), default=False
    )
    is_active = models.BooleanField(_("Conta activa"), default=True)
    date_joined = models.DateTimeField(_("Data de incorporación"), auto_now_add=True)

    first_name = models.CharField(_("Nome"), max_length=150, blank=False)
    last_name = models.CharField(_("Apelidos"), max_length=150, blank=False)
    alias = models.CharField(_("Alcume"), max_length=150, blank=True)

    role = models.CharField(
        _("Rol no sistema"),
        max_length=10,
        choices=Role.choices,
        default=Role.STUDENT,
        db_index=True,
        help_text=_("Rol do usuario no sistema"),
    )

    avatar_key = models.CharField(
        _("Chave do avatar en SeaweedFS"),
        max_length=255,
        null=True,
        blank=True,
        help_text=_("Ruta interna do obxecto no almacenamento S3"),
    )

    dark_mode = models.BooleanField(_("Modo Escuro"), default=True)
    keep_screen_on = models.BooleanField(_("Pantalla sempre acesa"), default=False)
    notifications_enabled = models.BooleanField(
        _("Notificacións activas"), default=False
    )

    instrument = models.ForeignKey(
        Instrument,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users",
        verbose_name=_("Instrumentos"),
    )

    organization = models.ForeignKey(
        Organization,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="users",
        verbose_name=_("Organización"),
    )

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    class Meta:
        verbose_name = _("Persoa Usuaria")
        verbose_name_plural = _("Persoas Usuarias")
        ordering = ["-date_joined"]

    def save(self, *args, **kwargs):
        if self.pk:
            try:
                old = User.objects.get(pk=self.pk)

                if old.role != self.role:
                    logger.warning(
                        "role_changed",
                        extra={
                            "user_id": str(self.pk),
                            "email": self.email,
                            "old_role": old.role,
                            "new_role": self.role,
                        },
                    )

                if old.is_active and not self.is_active:
                    logger.warning(
                        "account_deactivated",
                        extra={"user_id": str(self.pk), "email": self.email},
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
