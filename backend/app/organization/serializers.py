from django.utils.translation import gettext_lazy as _

from rest_framework import serializers

from .models import Organization


class OrganizationSerializer(serializers.ModelSerializer):
    """
    Serializador base para a xestión de perfís en Musixest.
    Garante que a información sensible como a contrasinal sexa só de escritura.
    """

    class Meta:
        model = Organization
        fields = (
            "id",
            "name",
            "address",
            "phone",
            "email",
            "logo_key",
            "academic_year_start_day",
            "academic_year_start_month",
            "is_active",
        )
