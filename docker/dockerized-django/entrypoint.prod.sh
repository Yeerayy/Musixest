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

echo "🔄 Aplicando migracións na base de datos..."
python manage.py migrate --noinput

echo "🚀 Arquetipo rematado e lito para poñer en produción!"