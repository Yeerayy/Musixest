from rest_framework import serializers

from .models import Resource
from .validators import validate_s3_file_content


class ResourceSerializer(serializers.ModelSerializer):
    secure_url = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = [
            "id",
            "title",
            "file_type",
            "s3_key",
            "upload_date",
            "group",
            "secure_url",
            "is_active",
        ]
        read_only_fields = ["id", "upload_date", "secure_url"]

    def validate(self, data):
        try:
            validate_s3_file_content(data["s3_key"], data["file_type"])
        except ValueError as e:
            raise serializers.ValidationError({"file_type": str(e)})
        return data

    def get_secure_url(self, obj) -> str | None:
        if not obj.is_active:
            return None
        return obj.generate_presigned_url(expires_in=300)
