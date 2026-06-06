from rest_framework import serializers

from .models import IndividualLesson, IndividualLessonSchedule


class IndividualLessonScheduleSerializer(serializers.ModelSerializer):
    weekday_name = serializers.CharField(source="get_weekday_display", read_only=True)

    class Meta:
        model = IndividualLessonSchedule
        fields = ("id", "weekday", "weekday_name", "start_time", "end_time")


class IndividualLessonSerializer(serializers.ModelSerializer):
    schedules = IndividualLessonScheduleSerializer(many=True)
    organization = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = IndividualLesson
        fields = (
            "id",
            "teacher",
            "student",
            "subject",
            "classroom",
            "schedules",
            "is_active",
            "organization",
        )
        read_only_fields = ("id", "organization")

    def create(self, validated_data):
        schedules_data = validated_data.pop("schedules", [])
        lesson = IndividualLesson.objects.create(**validated_data)
        for s in schedules_data:
            IndividualLessonSchedule.objects.create(lesson=lesson, **s)
        return lesson

    def update(self, instance, validated_data):
        schedules_data = validated_data.pop("schedules", None)
        instance = super().update(instance, validated_data)
        if schedules_data is not None:
            instance.schedules.all().delete()
            for s in schedules_data:
                IndividualLessonSchedule.objects.create(lesson=instance, **s)
        return instance

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        rep["teacher_info"] = (
            {
                "id": str(instance.teacher.id),
                "first_name": instance.teacher.first_name,
                "last_name": instance.teacher.last_name,
            }
            if instance.teacher
            else None
        )
        rep["student_info"] = (
            {
                "id": str(instance.student.id),
                "first_name": instance.student.first_name,
                "last_name": instance.student.last_name,
            }
            if instance.student
            else None
        )
        return rep
