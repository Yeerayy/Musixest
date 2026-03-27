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
    echo "Creando contorno virtual para desenvolvemento..."
    python3 -m venv .venv
fi

source .venv/bin/activate
pip install --upgrade pip

# Instala dependencias si existen
if [ -f "requirements.txt" ]; then
    # Instalar dependencias básicas
    pip install -r requirements.txt
else
    pip install django djangorestframework psycopg2-binary
    pip freeze > requirements.txt
fi

echo "🧹 Realizando tarefas de limpiado da app..."
# rm -f db.sqlite3 # Teño que borrala e depois poñer PGSQL

cd "$PROJECT_NAME"
mkdir -p settings
mv settings.py ./settings/base.py
touch ./settings/development.py ./settings/__init__.py

# Actualiza base.py
sed -i "s/parent.parent/parent.parent.parent/g" "$APP_DIR/$PROJECT_NAME/settings/base.py"
# Actualiza manage.py
sed -i "s/$PROJECT_NAME.settings/$PROJECT_NAME.settings.base/g" "$APP_DIR/manage.py"

echo "🔄 Aplicando migracións na base de datos..."
cd "$APP_DIR"
python manage.py migrate --noinput

echo "🚀 Arrancando servidor de desenvolvemento..."
exec python manage.py runserver 0.0.0.0:8000