from rest_framework import serializers

from .models import Enrollment


class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ("id", "student", "group", "enrolled_at", "is_active")
        read_only_fields = ("enrolled_at",)

    def validate(self, data):
        student = data.get("student") or (
            self.instance.student if self.instance else None
        )
        group = data.get("group") or (self.instance.group if self.instance else None)

        if not student or not group:
            return data

        qs = Enrollment.objects.filter(student=student, group=group, is_active=True)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                "Este alumno ya está matriculado en este grupo."
            )
        return data


class EnrollmentStudentSerializer(serializers.ModelSerializer):
    email = serializers.CharField(source="student.email", read_only=True)
    first_name = serializers.CharField(source="student.first_name", read_only=True)
    last_name = serializers.CharField(source="student.last_name", read_only=True)
    student_name = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = (
            "id",
            "student",
            "email",
            "first_name",
            "last_name",
            "student_name",
            "enrolled_at",
            "is_active",
        )
        read_only_fields = ("enrolled_at",)

    def get_student_name(self, obj) -> str:
        return f"{obj.student.first_name} {obj.student.last_name}".strip()
