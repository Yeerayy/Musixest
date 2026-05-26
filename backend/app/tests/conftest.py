import pytest


# Los tests marcados con @pytest.mark.django_db tienen acceso a la base de datos de prueba.
@pytest.fixture(autouse=True)
def enable_db_access_for_all_tests(db):
    pass
