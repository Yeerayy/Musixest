from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims
        token["email"] = user.email
        token["role"] = user.role

        return token

    def validate(self, attrs):
        data = super().validate(attrs)

        data["email"] = self.user.email
        data["role"] = self.user.role
        data["first_name"] = self.user.first_name
        data["last_name"] = self.user.last_name
        
        # Preferencias
        data["dark_mode"] = self.user.dark_mode
        
        # Avatar (con coidado por se é null)
        if self.user.avatar:
            data["avatar"] = self.user.avatar.url
        else:
            data["avatar"] = None

        return data