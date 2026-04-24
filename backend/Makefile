# Variables
CONTAINER=django
DB_CONTAINER=postgresql
COMPOSE=../docker/docker-compose.yml

# Entra no contedor da aplicación
bash:
	docker exec -it $(CONTAINER) bash

# Instalar unha libraría específica. (make install-lib LIB=django)
install-lib:
	docker exec -it $(CONTAINER) pip install $(LIB)
	docker exec -it $(CONTAINER) pip freeze > requirements.txt
	cp requirements.txt ../docker/backend/requirements.txt
	pip install -r requirements.txt
	docker compose -f $(COMPOSE) up $(CONTAINER) --build -d

# Reinicia os contedores
restart:
	docker compose -f $(COMPOSE) down $(CONTAINER)
	docker compose -f $(COMPOSE) up $(CONTAINER) -d

# Recrea os contedores destruindoos e volvendo a lanzalos recompilados
rebuild:
	docker compose -f $(COMPOSE) down $(CONTAINER)
	docker compose -f $(COMPOSE) up $(CONTAINER) --build -d

# Elimina os contedores e volumes e volve a levantalos
volumes-down:
	docker compose -f $(COMPOSE) down $(CONTAINER) $(DB_CONTAINER) -v
	docker compose -f $(COMPOSE) up $(CONTAINER) $(DB_CONTAINER) -d

# Ver os logs dun contedor en específico.
logs:
	docker logs -f $(CONTAINER)


# App related

# Executar migracións.
migrate:
	docker exec -it $(CONTAINER) python manage.py makemigrations
	docker exec -it $(CONTAINER) python manage.py migrate

# Crea un superusuario para o admin de Django
createsuperuser:
	docker exec -it $(CONTAINER) python3 manage.py createsuperuser

# Crea unha aplicación Django. (make startapp APP=nome_app)
startapp:
	docker exec -it $(CONTAINER) python manage.py startapp $(APP) app/$(APP)
	@echo "⚠️  Lembra engadir '$(APP)' a LOCAL_APPS no settings/base.py"

# Executa os comandos de población de datos
seed_users:
	docker exec -it $(CONTAINER) python manage.py seed_data
