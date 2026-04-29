from .base import *

import os
from datetime import timedelta

DEBUG = True

# Variables de contorna dende .env
SECRET_KEY = os.environ.get("SECRET_KEY", "fallback-insecure-key")
ALLOWED_HOSTS = os.environ.get(
    "ALLOWED_HOSTS",
    "localhost,127.0.0.1,nginx,musixest.net",
).split(",")

# Dev apps
THIRD_PARTY_APPS_DEV = [
    "rest_framework",
    "rest_framework_simplejwt",
    "corsheaders",
    "drf_standardized_errors",
]

INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS_DEV

# ALLOWED SITES
CORS_ALLOWED_ORIGINS = [
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://musixest.net:8080",  # Para usar este endpoint tes que activalo en hosts como localhost
]

CSRF_TRUSTED_ORIGINS = [
    "http://musixest.net:8080",  # Para usar este endpoint tes que activalo en hosts como localhost
    "http://localhost:8080",
]

REST_FRAMEWORK = {
    "EXCEPTION_HANDLER": "drf_standardized_errors.handler.exception_handler"
}

# JWT
access_lifetime = int(os.environ.get("JWT_ACCESS_TOKEN_LIFETIME", 120))
refresh_lifetime = int(os.environ.get("JWT_REFRESH_TOKEN_LIFETIME", 10080))

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=access_lifetime),
    "REFRESH_TOKEN_LIFETIME": timedelta(minutes=refresh_lifetime),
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
