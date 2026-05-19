# Variables
COMPOSE=docker/docker-compose.yml
DATA_COMPOSE=docker/docker-compose.data.yml

COMPOSE_PROD=docker/docker-compose.prod.yml
DATA_COMPOSE_PROD=docker/docker-compose.data.prod.yml

BACKEND_CONTAINER=django
FRONTEND_CONTAINER=angular
DB_CONTAINER=postgresql
S3_CONTAINER=s3


# COMANDOS PARA DESENVOLVEMENTO


# Comando para iniciar o proxecto e probalo
test: initial-migrations
	docker compose -f $(DATA_COMPOSE) up -d --build
	docker compose -f $(COMPOSE) up -d --build
	$(MAKE) seed_data


# Levanta os contedores e inicia a contorna local para desenvolver. Facelo só a 1ª vez
init:
	docker compose -f $(DATA_COMPOSE) up -d --build
	docker compose -f $(COMPOSE) up -d --build
	@chmod +x local_setup.sh
	@./local_setup.sh

# Levantar os contedores
up:
	docker compose -f $(DATA_COMPOSE) up -d
	docker compose -f $(COMPOSE) up -d

# Destrue os contedores levantados
down:
	docker compose -f $(COMPOSE) down
	docker compose -f $(DATA_COMPOSE) down

# Destrue os contedores levantados e os seus volumes
volumes-down:
	docker compose -f $(DATA_COMPOSE) down $(DB_CONTAINER) -v
	docker compose -f $(DATA_COMPOSE) up $(DB_CONTAINER) -d

# Reinicia os contedores
restart:
	docker compose -f $(COMPOSE) restart
	docker compose -f $(DATA_COMPOSE) restart

# Compila os contedores dende 0
build:
	docker compose -f $(COMPOSE) build --no-cache
	docker compose -f $(DATA_COMPOSE) build --no-cache

# Recrea os contedores destruindoos e volvendo a lanzalos recompilados
rebuild:
	docker compose -f $(COMPOSE) down
	docker compose -f $(DATA_COMPOSE) down
	docker compose -f $(DATA_COMPOSE) up -d --build
	docker compose -f $(COMPOSE) up --build -d

# Ver os logs dos contedores docker despregados
logs:
	docker compose -f $(COMPOSE) logs -f

logs-data:
	docker compose -f $(DATA_COMPOSE) logs -f


# COMANDOS PARA PRODUCCIÓN


# Desplega os contedores en formato de produción
prod:
	docker compose -f $(COMPOSE) down
	docker compose -f $(COMPOSE_PROD) down
	docker compose -f $(COMPOSE_PROD) up -d --build

prod-down:
	docker compose -f $(COMPOSE_PROD) down

# Mostra os logs dos contedores de produción
logs-prod:
	docker compose -f $(COMPOSE_PROD) logs -f


# COMANDOS PARA UN CONTENEDOR EN ESPECÍFICO


# Entra no contedor de unha aplicación. (make bash CONT=nome_contedor)
bash-cont:
	docker exec -it $(CONT) bash
# Ver os logs dun contedor en específico. (make logs CONT=nome_contedor)
log-cont:
	docker logs -f $(CONT)


# COMANDOS PARA BACKEND


# Entra no contedor do backend
bash-back:
	docker exec -it $(BACKEND_CONTAINER) bash

# Instalar unha libraría específica. (make install-lib LIB=django)
install-lib-back:
	pip install --upgrade pip
	pip install $(LIB)
	pip freeze > backend/requirements.txt
	docker exec -it $(BACKEND_CONTAINER) pip install --upgrade pip
	docker exec -it $(BACKEND_CONTAINER) pip install -r requirements.txt
	docker compose -f $(COMPOSE) up $(BACKEND_CONTAINER) -d --build

# Reinicia os contedores
restart-back:
	docker compose -f $(COMPOSE) down $(BACKEND_CONTAINER)
	docker compose -f $(COMPOSE) up $(BACKEND_CONTAINER) -d

# Recrea os contedores destruindoos e volvendo a lanzalos recompilados
rebuild-back:
	docker compose -f $(COMPOSE) down $(BACKEND_CONTAINER)
	docker compose -f $(COMPOSE) up $(BACKEND_CONTAINER) --build -d

# Ver os logs dun contedor en específico.
logs-back:
	docker logs -f $(BACKEND_CONTAINER)

# App related

# Executar migracións.
initial-migrations:
	docker compose -f $(DATA_COMPOSE) up -d
	docker compose -f $(COMPOSE) run --rm --entrypoint="" $(BACKEND_CONTAINER) python manage.py makemigrations organization instruments users groups
	docker compose -f $(COMPOSE) run --rm --entrypoint="" $(BACKEND_CONTAINER) python manage.py migrate
	docker compose -f $(DATA_COMPOSE) down

migrate:
	docker exec -it $(BACKEND_CONTAINER) python manage.py makemigrations
	docker exec -it $(BACKEND_CONTAINER) python manage.py migrate

# Crea un superusuario para o admin de Django
createsuperuser:
	docker exec -it $(BACKEND_CONTAINER) python3 manage.py createsuperuser

# Crea unha aplicación Django. (make startapp APP=nome_app)
startapp:
	docker exec -it $(BACKEND_CONTAINER) python manage.py startapp $(APP) app/$(APP)
	@echo "⚠️  Lembra engadir '$(APP)' a LOCAL_APPS no settings/base.py"

# Executa os comandos de población de datos
seed_data:
	docker exec -it $(BACKEND_CONTAINER) python manage.py seed_data


# COMANDOS PARA FRONTEND


# Entra no contedor do frontend
bash:
	docker exec -it $(FRONTEND_CONTAINER) bash

# Instalar unha libraría específica en Node. (make install-lib LIB=@angular)
install-lib-front:
	docker exec -it $(FRONTEND_CONTAINER) npm install $(LIB)
	docker compose -f $(COMPOSE) up $(FRONTEND_CONTAINER) --build -d

# Reinicia os contedores
restart-front:
	docker compose -f $(COMPOSE) down $(FRONTEND_CONTAINER)
	docker compose -f $(COMPOSE) up $(FRONTEND_CONTAINER) -d

# Recrea os contedores destruindoos e volvendo a lanzalos recompilados
rebuild-front:
	docker compose -f $(COMPOSE) down $(FRONTEND_CONTAINER)
	docker compose -f $(COMPOSE) up $(FRONTEND_CONTAINER) --build -d

# Ver os logs dun contedor en específico.
logs-front:
	docker logs -f $(FRONTEND_CONTAINER)
