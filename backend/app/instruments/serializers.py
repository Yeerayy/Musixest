from django.utils.translation import gettext_lazy as _

from rest_framework import serializers

from .models import Instrument


class InstrumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Instrument
        fields = (
            "id",
            "name",
            "description",
            "family",
            "is_active",
        )
