from rest_framework import serializers
from .models import Enrollment


class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ("id", "student", "group", "enrolled_at", "is_active")
        read_only_fields = ("enrolled_at",)


class EnrollmentStudentSerializer(serializers.ModelSerializer):
    """Para listar alumnos de un grupo — incluye info básica del alumno."""

    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = ("id", "student", "student_name", "enrolled_at", "is_active")
        read_only_fields = ("enrolled_at",)

    def get_student_name(self, obj) -> str:
        return obj.student.get_full_name()
