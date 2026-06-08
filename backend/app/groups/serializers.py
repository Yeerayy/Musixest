from rest_framework import serializers

from app.enrollment.models import Enrollment
from app.users.models import User

from .models import AcademicGroup, GroupSchedule


class GroupScheduleSerializer(serializers.ModelSerializer):
    weekday_name = serializers.CharField(source="get_weekday_display", read_only=True)

    class Meta:
        model = GroupSchedule
        fields = ("id", "weekday", "weekday_name", "start_time", "end_time")


class AcademicGroupSerializer(serializers.ModelSerializer):
    schedules = GroupScheduleSerializer(many=True)
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = AcademicGroup
        fields = (
            "id",
            "name",
            "subject",
            "classroom",
            "schedules",
            "is_active",
            "teacher",
            "student_count",
        )

    def create(self, validated_data):
        schedules_data = validated_data.pop("schedules", [])
        group = AcademicGroup.objects.create(**validated_data)

        for schedule_data in schedules_data:
            GroupSchedule.objects.create(group=group, **schedule_data)

        return group

    def update(self, instance, validated_data):
        schedules_data = validated_data.pop("schedules", None)
        instance = super().update(instance, validated_data)

        if schedules_data is not None:
            instance.schedules.all().delete()
            for schedule_data in schedules_data:
                GroupSchedule.objects.create(group=instance, **schedule_data)

        return instance

    def to_representation(self, instance):
        representation = super().to_representation(instance)

        if instance.teacher:
            representation["teacher_info"] = {
                "id": str(instance.teacher.id),
                "first_name": instance.teacher.first_name,
                "last_name": instance.teacher.last_name,
            }
        else:
            representation["teacher_info"] = None

        return representation

    def get_student_count(self, obj) -> int:
        return obj.enrollments.filter(is_active=True).count()


class GroupStudentSerializer(serializers.ModelSerializer):
    """
    Serializer para estudiantes de un grupo.
    Incluye el enrollment_id para poder gestionar la relación.
    """

    enrollment_id = serializers.SerializerMethodField()
    full_name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "enrollment_id",
        )

    def get_enrollment_id(self, obj) -> str | None:
        group = self.context.get("group")
        if group is None:
            return None

        if hasattr(obj, "_prefetched_objects_cache"):
            enrollments = obj.enrollments.all()
            if enrollments:
                return str(enrollments[0].id)

        enrollment = Enrollment.objects.filter(
            student=obj, group=group, is_active=True
        ).first()

        return str(enrollment.id) if enrollment else None
