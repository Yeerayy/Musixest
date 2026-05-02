FROM python:3.12-slim

# Evita que Python xere arquivos .pyc e permite ver logs en tempo real
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Directorio de traballo
WORKDIR /app

COPY requirements.txt /usr/requirements.txt

# Instala dependencias do sistema necesarias para Postgres
RUN apt-get update && apt-get install -y libpq-dev gcc && rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir --upgrade pip
COPY requirements.txt .
RUN pip install --no-cache-dir -r /usr/requirements.txt

RUN pip install gunicorn

COPY . .

# Copiar e executar o entrypoint
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

ENTRYPOINT [ "/usr/local/bin/entrypoint.sh" ]
