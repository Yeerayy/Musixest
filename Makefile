# ==============================================================================
# VARIABLES DE CONFIGURACIÓN
# ==============================================================================
PROJECT_NAME=musixest
COMPOSE_DEV=-f docker/docker-compose.data.yml -f docker/docker-compose.yml -p $(PROJECT_NAME)
COMPOSE_PROD=-f docker/docker-compose.data.prod.yml -f docker/docker-compose.prod.yml -p $(PROJECT_NAME)

BACKEND_CONTAINER=django
FRONTEND_CONTAINER=angular
DB_CONTAINER=postgresql
S3_CONTAINER=s3



# ==============================================================================
# COMANDOS DE CONTORNA DE DESENVOLVEMENTO
# ==============================================================================

.PHONY: init up down restart build rebuild logs test volumes-down

# Inicializa o proxecto dende cero para probalo con datos de poboación
test: build
	docker compose $(COMPOSE_DEV) up -d
	@chmod +x local_setup.sh
	@./local_setup.sh
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) python manage.py seed_data

# Inicializa o proxecto dende cero para codear de xeito nativo
init: build
	docker compose $(COMPOSE_DEV) up -d
	@chmod +x local_setup.sh
	@./local_setup.sh

# Levanta toda a infraestrutura unificada nunha única malla de rede
up:
	docker compose $(COMPOSE_DEV) up -d

# Detén e elimina os contedores de xeito seguro limpando os sockets de rede
down:
	docker compose $(COMPOSE_DEV) down

# Purga física e segura do contedor e o volume de PostgreSQL (Idempotente)
volumes-down:
	docker compose $(COMPOSE_DEV) rm -f -s -v $(DB_CONTAINER)
	docker compose $(COMPOSE_DEV) up -d $(DB_CONTAINER)

# Reinicia os servizos do proxecto
restart:
	docker compose $(COMPOSE_DEV) restart

# Compila as imaxes dende cero sen facer uso da caché do host
build:
	docker compose $(COMPOSE_DEV) build --no-cache

# Recreación atómica e limpa de toda a contorna local
rebuild:
	docker compose $(COMPOSE_DEV) down
	docker compose $(COMPOSE_DEV) up -d --build

# Visualización do fío de logs en tempo real dos contedores
logs:
	docker compose $(COMPOSE_DEV) logs -f



# ==============================================================================
# COMANDOS DE PRODUCIÓN (CI/CD)
# ==============================================================================

.PHONY: prod prod-down logs-prod

prod:
	docker compose $(COMPOSE_PROD) down
	docker compose $(COMPOSE_PROD) up -d --build

prod-down:
	docker compose $(COMPOSE_PROD) down

logs-prod:
	docker compose $(COMPOSE_PROD) logs -f



# ==============================================================================
# COMANDOS PARA BACKEND (DJANGO / DRF)
# ==============================================================================

.PHONY: bash-back install-lib-back migrate createsuperuser seed_data startapp logs-back

bash-back:
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) bash

# Instala unha librería estritamente dentro do contedor e conxela o requirements.txt de xeito illado (USO: make install-lib-back LIB=nome_librería)
install-lib-back:
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) pip install --upgrade pip
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) pip install $(LIB)
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) sh -c "pip freeze > requirements.txt"
	docker compose $(COMPOSE_DEV) up -d --build $(BACKEND_CONTAINER)

migrate:
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) python manage.py makemigrations
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) python manage.py migrate

createsuperuser:
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) python manage.py createsuperuser

seed_data:
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) python manage.py seed_data

# Crea unha nova app de Django (USO: make startapp APP=nome_app)
startapp:
	docker compose $(COMPOSE_DEV) exec $(BACKEND_CONTAINER) python manage.py startapp $(APP) app/$(APP)
	@echo "⚠️ Lembra engadir 'app.$(APP)' a LOCAL_APPS en settings/base.py"

# Automatización da infraestrutura de almacenamento
setup-s3-buckets:
	docker compose $(COMPOSE_DEV) exec -T $(S3_CONTAINER) sh -c "aws --endpoint-url http://localhost:8333 s3 mb s3://musixest-materials"

logs-back:
	docker compose $(COMPOSE_DEV) logs -f $(BACKEND_CONTAINER)



# ==============================================================================
# COMANDOS PARA FRONTEND (ANGULAR / NODE)
# ==============================================================================

.PHONY: bash-front install-lib-front logs-front

bash-front:
	docker compose $(COMPOSE_DEV) exec $(FRONTEND_CONTAINER) bash

# Instala paquetes de npm persistindo o package.json de Angular dende o contedor de xeito seguro (USO: make install-lib-front LIB=nome_librería)
install-lib-front:
	docker compose $(COMPOSE_DEV) exec $(FRONTEND_CONTAINER) npm install $(LIB)
	docker compose $(COMPOSE_DEV) up -d --build $(FRONTEND_CONTAINER)

logs-front:
	docker compose $(COMPOSE_DEV) logs -f $(FRONTEND_CONTAINER)



# ==============================================================================
# COMANDOS PARA UN CONTREDO EN ESPECÍFICO
# ==============================================================================

.PHONY: bash-cont logs-cont

# Entra no contedor indicado (USO: make bash-cont LIB=nome_contedor)
bash-cont:
	docker exec -it $(CONT) bash

# Mostra os logs do contedor indicado (USO: make logs-cont CONT=nome_contedor)
logs-cont:
	docker logs -f $(CONT)
