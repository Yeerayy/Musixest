import pytest

from django.db import IntegrityError

from app.tests.factories.user import UserFactory


@pytest.mark.django_db
def test_user_email_must_be_unique():
    # 1. Setup: Creamos una organización base
    UserFactory(email="yerayom@hotmail.com")

    # 2. Act & Assert: Intentar crear otra con el mismo nombre debe lanzar un error de integridad SQL
    with pytest.raises(IntegrityError):
        UserFactory(email="yerayom@hotmail.com")
