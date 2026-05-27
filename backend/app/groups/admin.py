from django.contrib import admin

from django.contrib.auth.models import Group

#
from .models import AcademicGroup, GroupSchedule

# Register your models here.
admin.site.unregister(Group)


class GroupScheduleInline(admin.TabularInline):
    model = GroupSchedule
    extra = 1


@admin.register(AcademicGroup)
class AcademicGroup(admin.ModelAdmin):
    list_display = ("name", "subject", "teacher", "classroom", "is_active")
    list_filter = ("subject", "teacher", "is_active")

    inlines = [GroupScheduleInline]

    fieldsets = (
        (None, {"fields": ("name", "subject")}),
        ("Integrantes", {"fields": ("organization", "teacher")}),
        (
            "Información Varia",
            {"fields": ("classroom", "is_active")},
        ),
    )

    search_fields = ("name", "subject", "teacher__first_name", "teacher__last_name")
