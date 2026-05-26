import pytest

from django.db import IntegrityError

from app.tests.factories.organization import OrganizationFactory


@pytest.mark.django_db
def test_organization_name_must_be_unique():
    # 1. Setup: Creamos una organización base
    OrganizationFactory(name="Escola de Música de Ordes")

    # 2. Act & Assert: Intentar crear otra con el mismo nombre debe lanzar un error de integridad SQL
    with pytest.raises(IntegrityError):
        OrganizationFactory(name="Escola de Música de Ordes")
