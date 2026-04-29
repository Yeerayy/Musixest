#
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

#
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "first_name", "last_name", "password", "role"),
            },
        ),
    )

    list_display = ("email", "first_name", "last_name", "role", "is_active", "is_staff")
    list_filter = ("role", "is_active")

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        (
            "Información Persoal",
            {"fields": ("first_name", "last_name", "alias", "avatar")},
        ),
        (
            "Permisos e Rol",
            {
                "fields": (
                    "role",
                    "is_active",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        (
            "Preferencias",
            {
                "fields": (
                    "dark_mode",
                    "keep_screen_on",
                    "notifications_enabled",
                    "instrument",
                )
            },
        ),
        ("Datas importantes", {"fields": ("last_login",)}),
    )

    search_fields = ("email", "first_name", "last_name")
    ordering = ("email",)
