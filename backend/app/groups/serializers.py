from rest_framework import serializers

#
from .models import AcademicGroup


class AcademicGroupSerializer(serializers.ModelSerializer):
    student_count = serializers.IntegerField(source="students.count", read_only=True)

    class Meta:
        model = AcademicGroup
        fields = (
            "id",
            "name",
            "subject",
            "classroom",
            "schedule",
            "is_active",
            "teacher",
            "students",
            "student_count",  # Moi útil para a interface sen descargar a lista enteira
        )

    def to_representation(self, instance):
        """
        Sobrescribimos a representación final para enviar os datos do Persoal Docente
        xunto co grupo. Isto elimina a necesidade de que Angular faga máis peticións.
        """
        representation = super().to_representation(instance)

        # Inxectamos un dicionario coa info básica do docente
        if instance.teacher:
            representation["teacher_info"] = {
                "id": str(instance.teacher.id),
                "first_name": instance.teacher.first_name,
                "last_name": instance.teacher.last_name,
            }
        else:
            representation["teacher_info"] = None

        return representation
