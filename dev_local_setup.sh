#!/bin/bash
set -e

echo "🛠️ Preparando contorna local para Musixest..."

if [ ! -d "backend/.venv" ]; then
    python3 -m venv backend/.venv
fi

source backend/.venv/bin/activate

echo "📦 Instalando dependencias para IDE..."
pip install --no-cache-dir --upgrade pip
if [ -f "backend/requirements.txt" ]; then
    pip install --no-cache-dir -r backend/requirements.txt
else
    pip install django djangorestframework django-cors-headers psycopg[binary,pool] djangorestframework-simplejwt
    pip freeze >backend/requirements.txt
fi

docker network create frontend_net || true
docker network create backend_net || true
docker network create db_net || true
docker network create data_net || true

echo "🚀 Todo preparado!"
