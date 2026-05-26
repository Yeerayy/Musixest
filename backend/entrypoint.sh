#!/bin/bash
set -e

echo "📂 Recollendo ficheiros estáticos..."
python manage.py collectstatic --noinput

echo "🔄 Aplicando migracións na base de datos..."
python manage.py migrate

if [ "$DEBUG" == "True" ]; then
    echo "🌱 Executando seed de datos..."
    python manage.py seed_data

    echo "Esperando a S3..."
    python -c "
import socket
from time import sleep
while True:
    try:
        with socket.create_connection(('s3', 8333), timeout=2):
            break
    except:
        sleep(2)
    "

    echo "🏗️ Creando bucket de S3..."

    python -c "
import boto3, os, botocore
s3 = boto3.client(
    's3',
    endpoint_url=os.environ.get('S3_INTERNAL_URL', 'http://s3:8333'),
    aws_access_key_id=os.environ.get('S3_ACCESS_KEY'),
    aws_secret_access_key=os.environ.get('S3_SECRET_KEY'),
)
try:
    s3.head_bucket(Bucket=os.environ.get('S3_BUCKET_NAME', 'musixest-materials'))
    print('Bucket ya existe')
except botocore.exceptions.ClientError:
    s3.create_bucket(Bucket=os.environ.get('S3_BUCKET_NAME', 'musixest-materials'))
    print('Bucket creado')
    "

    echo "🚀 Modo DESENVOLVEMENTO"
    exec python manage.py runserver 0.0.0.0:8000
else
    echo "⚙️ Modo PRODUCIÓN (Gunicorn)"
    exec gunicorn musixest.wsgi:application --bind 0.0.0.0:8000 --workers 3
fi
