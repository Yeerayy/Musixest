#! Hai que cambiar todo??
FROM python:3.12-slim

# Evita que Python xere arquivos .pyc e permite ver logs en tempo real
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Directorio de traballo
WORKDIR /app

COPY backend/ .

# Instala dependencias do sistema necesarias para Postgres
RUN apt-get update && apt-get install -y libpq-dev gcc && rm -rf /var/lib/apt/lists/*

# Instalamos dependencias base
RUN pip install --upgrade pip
RUN pip install django djangorestframework django-cors-headers psycopg2-binary

COPY docker/dockerized-django/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

ENTRYPOINT [ "/usr/local/bin/entrypoint.sh" ]