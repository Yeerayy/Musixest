from django.utils.translation import gettext_lazy as _

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from rest_framework import serializers

from .models import User


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Claims
        token["email"] = user.email
        token["role"] = user.role

        token["first_name"] = user.first_name
        token["last_name"] = user.last_name

        token["dark_mode"] = user.dark_mode

        return token


#
_PROTECTED_USER_FIELDS = frozenset({"role", "organization", "is_staff"})


class UserSerializer(serializers.ModelSerializer):
    """
    Serializador base para a xestión de perfís en Musixest.
    Garante que a información sensible como a contrasinal sexa só de escritura.
    """

    queryset = User.objects.filter(is_active=True)
    password = serializers.CharField(write_only=True)
    avatar_url = serializers.SerializerMethodField()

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
            "dark_mode",
            "keep_screen_on",
            "instrument",
        )
        read_only_fields = ("id", "role", "organization")

    def get_avatar_url(self, obj) -> str:
        """
        Obrigatorio para o SerializerMethodField.
        Aquí irá a lóxica que contacte co servizo de S3 (SeaweedFS)
        para xerar a URL asinada se obj.avatar_key existe.
        """
        if not obj.avatar_key:
            return None
        # TODO: Implementar servizo de sinatura S3
        return f"url_pendente_de_s3/{obj.avatar_key}"

    def validate_email(self, value):
        # Permite a actualización se o correo pertence ao mesmo usuario que fai a petición
        if self.instance and self.instance.email == value:
            return value

        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError(
                _("Este enderezo de correo xa está rexistrado.")
            )
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

    def update(self, instance, validated_data):
        for field in _PROTECTED_USER_FIELDS:
            validated_data.pop(field, None)

        if "password" in validated_data:
            password = validated_data.pop("password")
            instance.set_password(password)

        return super().update(instance, validated_data)
