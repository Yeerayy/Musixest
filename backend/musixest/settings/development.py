from .base import *

import os
from datetime import timedelta

# VARIABLES DE CONTORNA
DEBUG = os.environ.get("DEBUG", "True") == "True"
SECRET_KEY = os.environ.get("SECRET_KEY", "fallback-insecure-key")
ALLOWED_HOSTS = os.environ.get(
    "ALLOWED_HOSTS",
    "localhost,api.localhost,s3.localhost",
).split(",")
API_URL = os.environ.get("API_URL", "v1")
PORT = os.environ.get("PORT", "8080")


# SEGURIDADE
CORS_ALLOWED_ORIGINS = [
    f"http://localhost:{PORT}",
    f"http://api.localhost:{PORT}",
]

CSRF_TRUSTED_ORIGINS = [
    f"http://localhost:{PORT}",
    f"http://api.localhost:{PORT}",
]


# Dev apps
THIRD_PARTY_APPS_DEV = [
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "drf_standardized_errors",
    "drf_spectacular",
]

INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS_DEV


# JWT
access_lifetime = int(os.environ.get("JWT_ACCESS_TOKEN_LIFETIME", 120))
refresh_lifetime = int(os.environ.get("JWT_REFRESH_TOKEN_LIFETIME", 10080))

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=access_lifetime),
    "REFRESH_TOKEN_LIFETIME": timedelta(minutes=refresh_lifetime),
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
    "AUTH_HEADER_TYPES": ("Bearer",),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
}


# API REST
REST_FRAMEWORK = {
    "EXCEPTION_HANDLER": "drf_standardized_errors.handler.exception_handler",
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    ),
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "10000/hour",
        "user": "10000/hour",
        "login": "1000/hour",
    },
}


# Spectacular OpenAPI
SPECTACULAR_SETTINGS = {
    "TITLE": "Musixest API",
    "DESCRIPTION": "Sistema de xestión para o ensino musical",
    "VERSION": "0.2.0",
    "SERVE_INCLUDE_SCHEMA": False,
    # DRF Standarized erros
    "ENUM_NAME_OVERRIDES": {
        "ValidationErrorEnum": "drf_standardized_errors.openapi_serializers.ValidationErrorEnum.choices",
        "ClientErrorEnum": "drf_standardized_errors.openapi_serializers.ClientErrorEnum.choices",
        "ServerErrorEnum": "drf_standardized_errors.openapi_serializers.ServerErrorEnum.choices",
        "ErrorCode401Enum": "drf_standardized_errors.openapi_serializers.ErrorCode401Enum.choices",
        "ErrorCode403Enum": "drf_standardized_errors.openapi_serializers.ErrorCode403Enum.choices",
        "ErrorCode404Enum": "drf_standardized_errors.openapi_serializers.ErrorCode404Enum.choices",
        "ErrorCode405Enum": "drf_standardized_errors.openapi_serializers.ErrorCode405Enum.choices",
        "ErrorCode406Enum": "drf_standardized_errors.openapi_serializers.ErrorCode406Enum.choices",
        "ErrorCode415Enum": "drf_standardized_errors.openapi_serializers.ErrorCode415Enum.choices",
        "ErrorCode429Enum": "drf_standardized_errors.openapi_serializers.ErrorCode429Enum.choices",
        "ErrorCode500Enum": "drf_standardized_errors.openapi_serializers.ErrorCode500Enum.choices",
    },
}


# Logging
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "console": {
            "class": "logging.StreamHandler",
        },
    },
    "loggers": {
        "musixest.security": {
            "handlers": ["console"],
            "level": "INFO",
            "propagate": False,
        },
    },
}


# S3
AWS_SECRET_KEY = os.environ.get("S3_SECRET_KEY", "very_ultra_secure_key")
AWS_ACCESS_KEY = os.environ.get("S3_ACCESS_KEY", "very_ultra_secure_key")
AWS_ENDPOINT_URL = os.environ.get("S3_ENDPOINT_URL", "http://localhost:8333")
AWS_INTERNAL_ENDPOINT_URL = os.environ.get("S3_INTERNAL_ENDPOINT_URL", "http://s3:8333")
S3_BUCKET_NAME = os.environ.get("S3_BUCKET_NAME", "musixest-materials")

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
