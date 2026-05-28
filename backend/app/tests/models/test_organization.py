import pytest

from django.db import IntegrityError

from app.tests.factories.organization import OrganizationFactory


@pytest.mark.django_db
def test_organization_name_must_be_unique():

    OrganizationFactory(name="Escola de Música de Ordes")

    with pytest.raises(IntegrityError):
        OrganizationFactory(name="Escola de Música de Ordes")
