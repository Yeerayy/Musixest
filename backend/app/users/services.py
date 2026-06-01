import logging

from rest_framework.exceptions import ValidationError

logger = logging.getLogger("musixest.security")


def update_user_password(user, old_password, new_password):
    if not new_password:
        raise ValidationError({"new_password": "La nueva contraseña es obligatoria."})

    if not user.check_password(old_password):
        raise ValidationError({"old_password": "La contraseña antigua no coincide."})

    if old_password == new_password:
        raise ValidationError(
            {"error": "La nueva contraseña debe ser diferente de la anterior."}
        )

    user.set_password(new_password)
    user.force_password_change = False
    user.save()

    logger.warning(
        f"AUDITORÍA DE SEGURIDAD: O usuario {user.get_full_name()} ({user.email}) cambiou o seu contrasinal.",
        extra={"user_id": str(user.id), "email": user.email},
    )

    return user
