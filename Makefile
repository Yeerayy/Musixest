# Variables
COMPOSE=docker/docker-compose.yml
COMPOSE_PROD=docker/docker-compose.prod.yml


# Levanta os contedores e inicia a contorna local. Facelo só a 1ª vez.
init:
	docker compose -f $(COMPOSE) up -d --build
	@chmod +x local_setup.sh
	@./local_setup.sh

# Levantar os contedores
up:
	docker compose -f $(COMPOSE) up -d

# Destrue os contedores levantados
down:
	docker compose -f $(COMPOSE) down

# Destrue os contedores levantados e os seus volumes
volumes-down:
	docker compose -f $(COMPOSE) down -v

# Reinicia os contedores
restart:
	docker compose -f $(COMPOSE) restart

# Compila os contedores dende 0
build:
	docker compose -f $(COMPOSE) build --no-cache

# Recrea os contedores destruindoos e volvendo a lanzalos recompilados
rebuild:
	docker compose -f $(COMPOSE) down
	docker compose -f $(COMPOSE) up --build -d

# Ver os logs dos contedores docker despregados
logs:
	docker compose -f $(COMPOSE) logs -f


# COMANDOS PARA UN CONTENEDOR EN ESPECÍFICO


# Entra no contedor de unha aplicación. (make bash CONT=nome_contedor)
bash:
	docker exec -it $(CONT) bash
# Ver os logs dun contedor en específico. (make logs CONT=nome_contedor)
log:
	docker logs -f $(CONT)


# COMANDOS PARA PRODUCCIÓN


# Desplega os contedores en formato de produción
prod:
	docker compose -f $(COMPOSE) down
	docker compose -f $(COMPOSE_PROD) down
	docker compose -f $(COMPOSE_PROD) up -d --build

# Mostra os logs dos contedores de produción
logs-prod:
	docker compose -f $(COMPOSE_PROD) logs -f
