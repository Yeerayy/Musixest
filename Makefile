# Variables
APP=musixest

## Tarefas

# Comezar a picar código
serve:
	docker compose -f docker/docker-compose.yml up -d
	docker exec -it django python manage.py runserver
	docker exec -it angular ng serve -o

# Levantar contedores
up:
	docker compose -f docker/docker-compose.yml up -d

# Para e elimina os contedores levantados.
down:
	docker compose -f docker/docker-compose.yml down

# Levantar contedores con recompilación
build:
	docker compose -f docker/docker-compose.yml up --build

# Entra no contedor da aplicación
bash:
	docker exec -it $(APP) bash

# Executar migracións. Executa as migracións de Laravel dentro do contedor. Mantén a base de datos actualizada coas táboas necesarias.
migrate:
	docker exec -it $(APP) python manage.py makemigrations
	docker exec -it $(APP) python manage.py migrate

# Instalar unha libraría específica en Django. (make django-install LIB=django)
django-install:
	docker exec -it $(APP) pip install $(LIB)
	docker exec -it $(APP) pip freeze > backend/requirements.txt

# Instalar unha libraría específica en Node. (make angular-install LIB=@angular)
angular-install:
	docker exec -it $(APP) npm install $(LIB)

# Ver os logs dun contedor en específico. (make logs CONT=django)
logs:
	docker logs -f $(CONT)