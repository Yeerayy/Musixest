#!/bin/bash
set -e

echo "🔄 Aplicando migracións..."
python manage.py migrate --noinput

echo "📂 Recollendo ficheiros estáticos..."
python manage.py collectstatic --noinput

if [ "$DEBUG" == 'True' ]; then
    echo "🚀 Modo DESENVOLVEMENTO"
    exec python manage.py runserver 0.0.0.0:8000
else
    echo "⚙️ Modo PRODUCIÓN (Gunicorn)"
    exec gunicorn musixest.wsgi:application \
        --bind 0.0.0.0:8000 \
        --workers 3
fi
