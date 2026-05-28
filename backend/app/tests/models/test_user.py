import pytest

from django.db import IntegrityError

from app.tests.factories.user import UserFactory


@pytest.mark.django_db
def test_user_email_must_be_unique():

    UserFactory(email="yerayom@hotmail.com")

    with pytest.raises(IntegrityError):
        UserFactory(email="yerayom@hotmail.com")
