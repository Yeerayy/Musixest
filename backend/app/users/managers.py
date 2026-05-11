from django.contrib.auth.models import BaseUserManager
from django.utils.translation import gettext_lazy as _


class UserManager(BaseUserManager):
    """
    Xestor personalizado para o modelo User.
    Garante que o email sexa o identificador único e xestiona o hashing de contrasinais.
    """

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError(_("O enderezo de correo electrónico é obrigatorio"))

        email = self.normalize_email(email)

        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        return self.create_user(email, password, **extra_fields)
