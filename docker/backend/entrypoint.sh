#!/bin/bash
set -e

# Variables globais
APP_DIR="/app"

cd "$APP_DIR"

if [ ! -f "Makefile" ] || [ ! -f "requirements.txt" ]; then
    cp /usr/Makefile "$APP_DIR"/Makefile 2>/dev/null || true
    cp -n /usr/requirements.txt "$APP_DIR"/requirements.txt 2>/dev/null || true
fi

# Crear proyecto Django si no existe
if [ ! -f "manage.py" ]; then
    echo "🔨 Creando proxecto Django: $PROJECT_NAME..."
    django-admin startproject "$PROJECT_NAME" .
fi

echo "⚙️ Configurando a estrutura do proxecto..."
cd "$APP_DIR/$PROJECT_NAME"

if [ -f "settings.py" ]; then
    echo "📦 Creando os settings personalizados..."
    rm -f db.sqlite3 # Teño que borrala e depois poñer PGSQL
    mkdir -p settings
    touch ./settings/development.py ./settings/__init__.py
    mv settings.py settings/base.py
    
    sed -i "s/$PROJECT_NAME.settings/$PROJECT_NAME.settings.development/g" "$APP_DIR/manage.py"
    sed -i "s/$PROJECT_NAME.settings/$PROJECT_NAME.settings.development/g" "$APP_DIR/$PROJECT_NAME/wsgi.py"
    sed -i "s/$PROJECT_NAME.settings/$PROJECT_NAME.settings.development/g" "$APP_DIR/$PROJECT_NAME/asgi.py"

    # Limpa o base.py e engade un .parent
    cat <<EOF > "$APP_DIR/$PROJECT_NAME/settings/base.py"
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent.parent

DJANGO_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
]

LOCAL_APPS = [
    # Aquí podes engadir as túas aplicacións locais
    "app.users",
    "app.groups",
]

THIRD_PARTY_APPS = [
    "rest_framework",
    "rest_framework_simplejwt",
    "corsheaders",
]

INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS

MIDDLEWARE = [
    # Third party
    "corsheaders.middleware.CorsMiddleware",
    # Django
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

AUTH_USER_MODEL = "users.User"

ROOT_URLCONF = "musixest.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.debug",
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "musixest.wsgi.application"

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
    },
]
EOF

    # Crea o novo development.py
    cat <<EOF > "$APP_DIR/$PROJECT_NAME/settings/development.py"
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

# ALLOWED SITES
CORS_ALLOWED_ORIGINS = [
    "http://localhost:8080",
    "http://127.0.0.1:8080",
    "http://musixest.net:8080", # Para usar este endpoint tes que activalo en hosts como localhost
]

CSRF_TRUSTED_ORIGINS = [
    "http://musixest.net:8080", # Para usar este endpoint tes que activalo en hosts como localhost
    "http://localhost:8080",
]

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
EOF
else
    echo "✅ Estrutura de settings configurada. Saltando paso..."
fi

echo "🔄 Aplicando migracións na base de datos..."
cd "$APP_DIR"
python manage.py makemigrations --noinput
python manage.py migrate --noinput

echo "📂 Recollendo ficheiros estáticos para Nginx..."
python manage.py collectstatic --noinput

if [ $DEBUG == 'True' ]; then
    echo "🚀 Iniciando servidor de desenvolvemento..."
    exec python manage.py runserver 0.0.0.0:8000
else
    echo "⚙️ Iniciando servidor WSGI (Gunicorn)..."
    exec gunicorn musixest.wsgi:application \
        --name musixest_backend \
        --bind 0.0.0.0:8000 \
        --workers 3 \
        --log-level info
fi