from .base import *

import logging
import os
from datetime import timedelta

DEBUG = os.environ.get("DEBUG", "False") == "True"
SECRET_KEY = os.environ["SECRET_KEY"]
API_URL = os.environ.get("API_URL", "v1")
ALLOWED_HOSTS = os.environ.get(
    "ALLOWED_HOSTS",
    "musixest.app,api.musixest.app,s3.musixest.app",
).split(",")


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


SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
CSRF_COOKIE_HTTPONLY = True

SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

SECURE_SSL_REDIRECT = True


THIRD_PARTY_APPS = [
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "drf_standardized_errors",
    "drf_spectacular",
]

INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS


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


REST_FRAMEWORK = {
    "EXCEPTION_HANDLER": "drf_standardized_errors.handler.exception_handler",
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
        "rest_framework.authentication.SessionAuthentication",
    ),
    "DEFAULT_RENDERER_CLASSES": ("rest_framework.renderers.JSONRenderer",),
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "20/hour",
        "user": "1000/hour",
        "login": "5/hour",
    },
}


SPECTACULAR_SETTINGS = {
    "TITLE": "Musixest API",
    "DESCRIPTION": "Sistema de xestión para o ensino musical",
    "VERSION": "1.0.0",
    "SERVE_INCLUDE_SCHEMA": False,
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


class SecurityFormatter(logging.Formatter):
    def format(self, record):

        standard_fields = {
            "name",
            "msg",
            "args",
            "created",
            "filename",
            "funcName",
            "levelname",
            "levelno",
            "lineno",
            "module",
            "msecs",
            "message",
            "pathname",
            "process",
            "processName",
            "relativeCreated",
            "thread",
            "threadName",
            "exc_info",
            "exc_text",
            "stack_info",
            "asctime",
            "taskName",
        }

        extra_fields = {
            k: v for k, v in record.__dict__.items() if k not in standard_fields
        }

        message = super().format(record)

        if extra_fields:
            extra_str = " | ".join([f"{k}={v}" for k, v in extra_fields.items()])
            message += f" | {extra_str}"

        return message


LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "security": {
            "()": SecurityFormatter,
            "format": "%(asctime)s [%(levelname)s] %(message)s",
        },
        "verbose": {
            "format": "{levelname} {asctime} {module} {process:d} {thread:d} {message}",
            "style": "{",
        },
    },
    "handlers": {
        "security_file": {
            "class": "logging.handlers.RotatingFileHandler",
            "filename": "/var/log/musixest/security.log",
            "maxBytes": 10 * 1024 * 1024,
            "backupCount": 5,
            "formatter": "security",
        },
        "console": {
            "class": "logging.StreamHandler",
            "formatter": "verbose",
        },
    },
    "loggers": {
        "musixest.security": {
            "handlers": ["security_file", "console"],
            "level": "INFO",
            "propagate": False,
        },
    },
}


AWS_SECRET_KEY = os.environ["S3_SECRET_KEY"]
AWS_ACCESS_KEY = os.environ["S3_ACCESS_KEY"]
AWS_ENDPOINT_URL = os.environ.get("S3_ENDPOINT_URL", "https://s3.musixest.app")
AWS_INTERNAL_ENDPOINT_URL = os.environ["S3_INTERNAL_ENDPOINT_URL"]
S3_BUCKET_NAME = os.environ.get("S3_BUCKET_NAME", "musixest-materials")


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


LANGUAGE_CODE = "es-ES"

TIME_ZONE = "Europe/Madrid"
USE_TZ = True
USE_I18N = True


STATIC_URL = "/static/"
STATIC_ROOT = "/var/www/static/"
