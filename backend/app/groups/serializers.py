from rest_framework import serializers

#
from .models import AcademicGroup


class AcademicGroupSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicGroup
        fields = "__all__"
