import factory

from app.utils.enum import Role
from app.users.models import User


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User

    email = factory.Faker("email")
    is_staff = False
    is_active = True
    first_name = factory.Faker("first_name")
    last_name = factory.Faker("last_name")
    alias = factory.Faker("user_name")
    role = Role.STUDENT
    dark_mode = False
    keep_screen_on = False
    notifications_enabled = True
