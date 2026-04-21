from .base import *
import os

# Variables de contorna dende .env
SECRET_KEY = os.environ.get("SECRET_KEY", "fallback-insecure-key")
DEBUG = os.environ.get("DEBUG", "False") == "True"  # Conversión a booleano
ALLOWED_HOSTS = os.environ.get(
    "ALLOWED_HOSTS",
    "localhost,127.0.0.1,nginx,musixest.net",
).split(",")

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

USE_I18N = True

USE_TZ = True

# Static files
STATIC_URL = "/static/"
STATIC_ROOT = "/var/www/static/"

# Media files
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"
