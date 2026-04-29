from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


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
