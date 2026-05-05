from .base import *

import os
from datetime import timedelta

# Variables de contorna dende .env
DEBUG = os.environ.get("DEBUG", "False") == "True"
SECRET_KEY = os.environ.get("SECRET_KEY", "fallback-insecure-key")
ALLOWED_HOSTS = os.environ.get(
    "ALLOWED_HOSTS",
    "musixest.app",
)


# Proxies
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True


# ALLOWED SITES
CORS_ALLOWED_ORIGINS = [
    "https://musixest.app",
]

CSRF_TRUSTED_ORIGINS = [
    "https://musixest.app",
]


# Dev apps
THIRD_PARTY_APPS = [
    "rest_framework",
    "rest_framework_simplejwt",
    "corsheaders",
    "drf_standardized_errors",
]

INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS


REST_FRAMEWORK = {
    "EXCEPTION_HANDLER": "drf_standardized_errors.handler.exception_handler",
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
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


# S3
AWS_SECRET_KEY = os.environ.get("S3_SECRET_KEY", "very_ultra_secure_key")
AWS_ACCESS_KEY = os.environ.get("S3_ACCESS_KEY", "very_ultra_secure_key")
AWS_ENDPOINT_URL = os.environ.get("S3_ENDPOINT_URL", "http://musixest.app:8333")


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
