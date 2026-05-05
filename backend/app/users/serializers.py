from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from rest_framework import serializers

from .models import User


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims
        token["email"] = user.email
        token["role"] = user.role

        token["first_name"] = user.first_name
        token["last_name"] = user.last_name

        # Preferencias
        token["dark_mode"] = user.dark_mode

        # Avatar (con coidado por se é null)
        if user.avatar:
            token["avatar"] = user.avatar.url
        else:
            token["avatar"] = None

        return token


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)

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
            "avatar",
            "dark_mode",
            "keep_screen_on",
            "notifications_enabled",
            "instrument",
            "",
        )

    def create(self, validated_data):
        self.password = validated_data.pop("password")
        user = User(**validated_data)

        user.set_password(self.password)
        user.save()
        return user
