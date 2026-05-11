from django.utils.translation import gettext_lazy as _

from rest_framework import serializers

from .models import Instrument


class InstrumentSerializer(serializers.ModelSerializer):
    """
    Serializador base para a xestión de perfís en Musixest.
    Garante que a información sensible como a contrasinal sexa só de escritura.
    """

    class Meta:
        model = Instrument
        fields = (
            "id",
            "name",
            "description",
            "family",
            "is_active",
        )
