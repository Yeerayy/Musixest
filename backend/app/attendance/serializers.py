from rest_framework import serializers

from app.attendance.models import Attendance


class AttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    student_email = serializers.SerializerMethodField()

    class Meta:
        model = Attendance
        fields = (
            "id",
            "enrollment",
            "individual_lesson",
            "academic_year",
            "date",
            "status",
            "notes",
            "student_name",
            "student_email",
        )
        read_only_fields = ("id",)

    def get_student_name(self, obj):
        if obj.enrollment:
            student = obj.enrollment.student
        elif obj.individual_lesson:
            student = obj.individual_lesson.student
        else:
            return "Sin asignar"

        if student:
            return f"{student.first_name} {student.last_name}".strip()
        return "Sin asignar"

    def get_student_email(self, obj):
        if obj.enrollment:
            return obj.enrollment.student.email if obj.enrollment.student else None
        elif obj.individual_lesson:
            return (
                obj.individual_lesson.student.email
                if obj.individual_lesson.student
                else None
            )
        return None


class AttendanceDetailSerializer(AttendanceSerializer):

    group_info = serializers.SerializerMethodField()
    lesson_info = serializers.SerializerMethodField()

    class Meta(AttendanceSerializer.Meta):
        fields = AttendanceSerializer.Meta.fields + ("group_info", "lesson_info")

    def get_group_info(self, obj):
        if not obj.enrollment:
            return None
        return {
            "group_id": obj.enrollment.group.id,
            "group_name": obj.enrollment.group.name,
            "subject": obj.enrollment.group.subject,
        }

    def get_lesson_info(self, obj):
        if not obj.individual_lesson:
            return None
        return {
            "lesson_id": obj.individual_lesson.id,
            "subject": obj.individual_lesson.subject,
            "classroom": obj.individual_lesson.classroom,
            "teacher_name": (
                (
                    f"{obj.individual_lesson.teacher.first_name} "
                    f"{obj.individual_lesson.teacher.last_name}"
                )
                if obj.individual_lesson.teacher
                else None
            ),
        }
