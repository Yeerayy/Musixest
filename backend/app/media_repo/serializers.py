from rest_framework import serializers

from .models import Resource
from .validators import validate_s3_file_content


class ResourceSerializer(serializers.ModelSerializer):
    secure_url = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = (
            "id",
            "title",
            "file_type",
            "s3_key",
            "secure_url",
            "is_active",
            "group",
        )

    def get_secure_url(self, obj):
        try:
            return obj.generate_presigned_url(expires_in=3600)
        except Exception:
            return None
