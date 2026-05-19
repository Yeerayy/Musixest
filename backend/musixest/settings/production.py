from .base import *

import os
from datetime import timedelta

# Variables de contorna dende .env
DEBUG = os.environ.get("DEBUG", "False") == "True"
SECRET_KEY = os.environ["SECRET_KEY"]
API_URL = os.environ.get("API_URL", "v1")
ALLOWED_HOSTS = os.environ.get(
    "ALLOWED_HOSTS",
    "musixest.app,api.musixest.app,s3.musixest.app",
).split(",")

# ALLOWED SITES
CORS_ALLOWED_ORIGINS = [
    "https://musixest.app",
    "https://api.musixest.app",
    "https://s3.musixest.app",
]

CSRF_TRUSTED_ORIGINS = [
    "https://musixest.app",
    "https://api.musixest.app",
    "https://s3.musixest.app",
]

# Proxies
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_HTTPONLY = True

# Seguridade de Cookies

# HSTS
SECURE_HSTS_SECONDS = 31536000  # 1 ano
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

# Redirección forzosa a HTTPS
SECURE_SSL_REDIRECT = True


# Dev apps
THIRD_PARTY_APPS = [
    "rest_framework",
    "rest_framework_simplejwt",
    "corsheaders",
    "drf_standardized_errors",
    "drf_spectacular",
]

INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS


REST_FRAMEWORK = {
    "EXCEPTION_HANDLER": "drf_standardized_errors.handler.exception_handler",
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    ),
    "DEFAULT_RENDERER_CLASSES": ("rest_framework.renderers.JSONRenderer",),
}


# DRF Spectacular
SPECTACULAR_SETTINGS = {
    "TITLE": "Musixest API",
    "DESCRIPTION": "Xestión de ensino musical",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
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
AWS_ENDPOINT_URL = os.environ.get("S3_ENDPOINT_URL", "https://s3.musixest.app")
S3_BUCKET_NAME = os.environ.get("S3_BUCKET_NAME", "musixest-materials")


# Database
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": os.environ["DB_NAME"],
        "USER": os.environ["DB_USER"],
        "PASSWORD": os.environ["DB_PASSWORD"],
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
