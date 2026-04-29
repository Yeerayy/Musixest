from .base import *
import os
from datetime import timedelta

DEBUG = os.environ.get("DEBUG", "False")

# Variables de contorna dende .env
SECRET_KEY = os.environ.get("SECRET_KEY", "fallback-insecure-key")
ALLOWED_HOSTS = os.environ.get(
    "ALLOWED_HOSTS",
    "nginx,musixest.net",
).split(",")


# ALLOWED SITES
CORS_ALLOWED_ORIGINS = [
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://musixest.net:8080",
]

CSRF_TRUSTED_ORIGINS = [
    "http://musixest.net:8080",
    "http://localhost:8080",
]


# Prod apps
THIRD_PARTY_APPS = [
    "rest_framework",
    "rest_framework_simplejwt",
    "corsheaders",
    "drf_standardized_errors",
    "drf_spectacular",
]

INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS


# JWT
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": os.environ.get(
        "JWT_ACCESS_TOKEN_LIFETIME", timedelta(hours=2)
    ),
    "REFRESH_TOKEN_LIFETIME": os.environ.get(
        "JWT_REFRESH_TOKEN_LIFETIME", timedelta(days=7)
    ),
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
    "AUTH_HEADER_TYPES": ("Bearer",),
}

# Database
DATABASES = {
    "default": {
        "ENGINE": os.environ.get("DB_ENGINE", "django.db.backends.postgresql"),
        "NAME": os.environ.get("DB_NAME"),
        "USER": os.environ.get("DB_USER"),
        "PASSWORD": os.environ.get("DB_PASSWORD"),
        "HOST": os.environ.get("DB_HOST", "postgresql"),
        "PORT": os.environ.get("DB_PORT", "5432"),
    }
}

# Internationalization
LANGUAGE_CODE = "es-ES"

TIME_ZONE = "Europe/Madrid"
USE_TZ = True

USE_I18N = True

# Static files
STATIC_URL = "/static/"
STATIC_ROOT = "/var/www/static/"

# Media files
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
