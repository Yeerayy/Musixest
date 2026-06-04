from django.contrib import admin

from .models import IndividualLesson, IndividualLessonSchedule


class IndividualLessonScheduleInline(admin.TabularInline):
    model = IndividualLessonSchedule
    extra = 1


@admin.register(IndividualLesson)
class IndividualLessonAdmin(admin.ModelAdmin):
    list_display = ("subject", "teacher", "student", "is_active")
    list_filter = ("subject", "teacher", "is_active")
    inlines = [IndividualLessonScheduleInline]
    search_fields = (
        "subject",
        "teacher__first_name",
        "teacher__last_name",
        "student__first_name",
        "student__last_name",
    )
