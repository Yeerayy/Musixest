# Variables
APP=musixest

## Tarefas

# Levantar contedores
up:
    docker compose up -d

# Para e elimina os contedores levantados.
down:
	docker compose down

restart:
	docker compose down
    docker compose up -d

# Levantar contedores con recompilación
build:
	docker compose up --build

# Entra no contedor da aplicación
bash:
	docker exec -it $(APP) bash

# Executar migracións. Executa as migracións de Laravel dentro do contedor. Mantén a base de datos actualizada coas táboas necesarias.
migrate:
	docker exec -it $(APP) python manage.py makemigrations
	docker exec -it $(APP) python manage.py migrate

# Instalar unha libraría específica. (make install-lib LIB_NAME=monolog/monolog)
install-lib:
	docker exec -it $(APP) pip install $(LIB_NAME)
	docker exec -it $(APP) pip freeze > backend/requirements.txt