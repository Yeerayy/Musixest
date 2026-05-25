from rest_framework import serializers
from .models import Attendance
from app.utils.enum import AttendanceType


class AttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Attendance
        fields = (
            "id",
            "enrollment",
            "academic_year",
            "date",
            "status",
            "notes",
            "student_name",
        )
        read_only_fields = ("id", "student_name")

    def get_student_name(self, obj) -> str:
        return obj.enrollment.student.get_full_name()


class BulkAttendanceSerializer(serializers.Serializer):
    """Para pasar lista de todos los alumnos de un grupo de una vez."""

    group_id = serializers.UUIDField()
    academic_year_id = serializers.UUIDField()
    date = serializers.DateField()
    records = serializers.ListField(
        child=serializers.DictField(),
        required=False,
        help_text="Lista opcional de overrides: [{enrollment_id, status, notes}]. "
        "Los alumnos no incluidos se marcan como PRESENT.",
    )
