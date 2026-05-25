from rest_framework import serializers
from .models import AcademicYear, AcademicPeriod


class AcademicPeriodSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicPeriod
        fields = ("id", "name", "start_date", "end_date")

    def validate(self, data):
        if data["start_date"] >= data["end_date"]:
            raise serializers.ValidationError(
                {"end_date": "A data de fin debe ser posterior á de inicio."}
            )
        return data


class AcademicPeriodWriteSerializer(serializers.ModelSerializer):
    """Para crear/editar períodos con validación completa."""

    class Meta:
        model = AcademicPeriod
        fields = ("id", "name", "start_date", "end_date")

    def validate(self, data):
        academic_year = self.context["academic_year"]
        start_date = data["start_date"]
        end_date = data["end_date"]

        # 1. end_date > start_date
        if start_date >= end_date:
            raise serializers.ValidationError(
                {"end_date": "A data de fin debe ser posterior á de inicio."}
            )

        # 2. El período debe estar dentro del rango del curso
        if start_date < academic_year.start_date:
            raise serializers.ValidationError(
                {
                    "start_date": f"O período non pode empezar antes do curso ({academic_year.start_date})."
                }
            )
        if end_date > academic_year.end_date:
            raise serializers.ValidationError(
                {
                    "end_date": f"O período non pode rematar despois do curso ({academic_year.end_date})."
                }
            )

        # 3. No solaparse con períodos existentes del mismo curso
        qs = AcademicPeriod.objects.filter(
            academic_year=academic_year,
            start_date__lt=end_date,
            end_date__gt=start_date,
        )
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                "Este período solápase cun período existente."
            )

        return data


class AcademicYearSerializer(serializers.ModelSerializer):
    periods = AcademicPeriodSerializer(many=True, read_only=True)

    class Meta:
        model = AcademicYear
        fields = (
            "id",
            "start_year",
            "end_year",
            "start_date",
            "end_date",
            "is_active",
            "periods",
        )
        read_only_fields = ("id",)

    def validate(self, data):
        if data["end_year"] <= data["start_year"]:
            raise serializers.ValidationError(
                {"end_year": "O ano de fin debe ser posterior ao de inicio."}
            )
        if data["start_date"] >= data["end_date"]:
            raise serializers.ValidationError(
                {"end_date": "A data de fin debe ser posterior á de inicio."}
            )
        if data["end_year"] - data["start_year"] != 1:
            raise serializers.ValidationError(
                {"end_year": "O curso académico debe durar exactamente un ano."}
            )
        if data.get("is_active", False):
            organization = self.context["request"].user.organization
            qs = AcademicYear.objects.filter(organization=organization, is_active=True)
            if self.instance:
                qs = qs.exclude(pk=self.instance.pk)
            if qs.exists():
                raise serializers.ValidationError(
                    {
                        "is_active": "Xa existe un curso académico activo para esta organización."
                    }
                )
        return data
