import factory

from app.organization.models import Organization


class OrganizationFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = Organization

    name = factory.Faker("company")
    address = factory.Faker("address")
    phone = "981234567"
    email = factory.Faker("company_email")
    is_active = True
