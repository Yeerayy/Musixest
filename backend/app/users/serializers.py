from django.conf import settings

import boto3

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework import serializers

from .models import User


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        token["email"] = user.email
        token["role"] = user.role
        token["first_name"] = user.first_name
        token["last_name"] = user.last_name
        token["force_password_change"] = user.force_password_change

        return token


_PROTECTED_USER_FIELDS = frozenset({"role", "organization", "is_staff"})


class UserSerializer(serializers.ModelSerializer):
    queryset = User.objects.filter()
    password = serializers.CharField(write_only=True, required=False)
    avatar_url = serializers.SerializerMethodField()
    instrument_name = serializers.CharField(
        source="instrument.name", read_only=True, allow_null=True
    )

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "first_name",
            "last_name",
            "password",
            "alias",
            "role",
            "avatar_url",
            "keep_screen_on",
            "notifications_enabled",
            "is_active",
            "force_password_change",
            "instrument",
            "instrument_name",
        )
        read_only_fields = ("id", "role", "organization")

    def get_avatar_url(self, obj) -> str | None:
        if not obj.avatar_key:
            return None
        try:
            s3_client = boto3.client(
                "s3",
                endpoint_url=settings.AWS_ENDPOINT_URL,
                aws_access_key_id=settings.AWS_ACCESS_KEY,
                aws_secret_access_key=settings.AWS_SECRET_KEY,
                config=boto3.session.Config(signature_version="s3v4"),
            )
            return s3_client.generate_presigned_url(
                "get_object",
                Params={"Bucket": settings.S3_BUCKET_NAME, "Key": obj.avatar_key},
                ExpiresIn=3600,
            )
        except Exception:
            return None

    def validate_email(self, value):
        if self.instance and self.instance.email == value:
            return value

        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                "Este enderezo de correo xa está rexistrado."
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop("password", None)
        user = User(**validated_data)
        if password:
            user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):
        for field in _PROTECTED_USER_FIELDS:
            validated_data.pop(field, None)

        if "password" in validated_data:
            password = validated_data.pop("password")
            instance.set_password(password)

        return super().update(instance, validated_data)
