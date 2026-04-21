# Variables
CONTAINER=angular
COMPOSE=../docker/docker-compose.yml

# Entra no contedor da aplicación
bash:
	docker exec -it $(CONTAINER) bash

# Instalar unha libraría específica en Node. (make install-lib LIB=@angular)
install-lib:
	docker exec -it $(FRONTEND) npm install $(LIB)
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
	docker compose -f $(COMPOSE) down $(CONTAINER) -v
	docker compose -f $(COMPOSE) up $(CONTAINER) -d

# Ver os logs dun contedor en específico.
logs:
	docker logs -f $(CONTAINER)
