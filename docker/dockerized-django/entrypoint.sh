#!/bin/bash
set -e

# Variables globais
APP_DIR="/app"

cd "$APP_DIR"

# Crear proyecto Django si no existe
if [ ! -f "manage.py" ]; then
    echo "🔨 Creando proxecto Django: $PROJECT_NAME..."
    django-admin startproject "$PROJECT_NAME" .
fi

if [ ! -d ".venv/" ]; then
    echo "🔨 Creando contorna virtual para desenvolvemento..."
    python3 -m venv .venv
fi

source .venv/bin/activate
echo "📦 Instalando dependencias necesarias..."
pip install --upgrade pip

# Instala dependencias si existen
if [ -f "requirements.txt" ]; then
    # Instalar dependencias básicas
    pip install -r requirements.txt
else
    pip install django djangorestframework django-cors-headers psycopg2-binary
    pip freeze > requirements.txt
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

# Aplicacións instaladas
DJANGO_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
]

LOCAL_APPS = [
    # Aquí podes engadir as túas aplicacións locais
]

THIRD_PARTY_APPS = [
    'rest_framework',
    'corsheaders',
]

INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

CORS_ALLOWED_ORIGINS = [
    "http://localhost:4200",
    "http://127.0.0.1:4200",
]

ROOT_URLCONF = '$PROJECT_NAME.urls'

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

WSGI_APPLICATION = '$PROJECT_NAME.wsgi.application'

# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]
EOF

    # Crea o novo development.py
    cat <<EOF > "$APP_DIR/$PROJECT_NAME/settings/development.py"
from .base import *
import os

# Variables de contorna dende .env
SECRET_KEY = os.environ.get('SECRET_KEY', 'fallback-insecure-key')
DEBUG = os.environ.get('DEBUG', 'False') == 'True' # Conversión a booleano
ALLOWED_HOSTS = os.environ.get('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')

# Database
DATABASES = {
    'default': {
        'ENGINE': os.environ.get('DB_ENGINE', 'django.db.backends.postgresql'),
        'NAME': os.environ.get('DB_NAME'),
        'USER': os.environ.get('DB_USER'),
        'PASSWORD': os.environ.get('DB_PASSWORD'),
        'HOST': os.environ.get('DB_HOST', 'postgresql'),
        'PORT': os.environ.get('DB_PORT', '5432'),
    }
}

# Internationalization
LANGUAGE_CODE = 'es-ES'

TIME_ZONE = 'Europe/Madrid'

USE_I18N = True

USE_TZ = True

# Static files
STATIC_URL = 'static/'
EOF
else
    echo "✅ Estrutura de settings configurada. Saltando paso..."
fi


echo "🔄 Aplicando migracións na base de datos..."
cd "$APP_DIR"
python manage.py migrate --noinput

echo "🚀 Iniciando servidor de desenvolvemento..."
exec python manage.py runserver 0.0.0.0:8000