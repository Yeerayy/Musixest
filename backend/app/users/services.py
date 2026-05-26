import logging

from rest_framework.exceptions import ValidationError

#
logger = logging.getLogger("musixest.security")


def update_user_password(user, old_password, new_password):
    if not new_password:
        raise ValidationError({"new_password": "A nova contrasinal é obrigatoria."})

    if not user.check_password(old_password):
        raise ValidationError({"old_password": "A contrasinal antiga non coincide."})

    if old_password == new_password:
        raise ValidationError(
            {"error": "A nova contrasinal debe ser diferente da anterior."}
        )

    user.set_password(new_password)
    user.save()

    logger.info(
        "password_changed",
        extra={"user_id": str(user.id), "email": user.email},
    )

    return user
