#! Hai que cambiar todo??
# Imaxe da que se parte
FROM node:20

# Establecer directorio de traballo
WORKDIR /app

COPY frontend/ .

# Instalar dependencias para o proxecto (Musixest)
RUN npm install -g @angular/cli@latest

# Copiar e executar o entrypoint
COPY docker/dockerized-angular/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

ENTRYPOINT [ "/usr/local/bin/entrypoint.sh" ]