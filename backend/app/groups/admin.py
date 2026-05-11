from django.contrib import admin

from django.contrib.auth.models import Group

#
from .models import AcademicGroup

# Register your models here.
admin.site.unregister(Group)


@admin.register(AcademicGroup)
class AcademicGroup(admin.ModelAdmin):
    list_display = ("name", "subject", "teacher", "classroom", "schedule", "is_active")
    list_filter = ("subject", "teacher", "is_active")

    fieldsets = (
        (None, {"fields": ("name", "subject")}),
        ("Integrantes", {"fields": ("organization", "teacher", "students")}),
        (
            "Información Varia",
            {"fields": ("classroom", "schedule", "is_active")},
        ),
    )

    search_fields = ("name", "subject", "teacher__first_name", "teacher__last_name")
    filter_horizontal = ("students",)
