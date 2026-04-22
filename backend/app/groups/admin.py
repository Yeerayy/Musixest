from django.contrib import admin

from django.contrib.auth.models import Group

#
from .models import AcademicGroup

# Register your models here.
admin.site.register(AcademicGroup)
admin.site.unregister(Group)
