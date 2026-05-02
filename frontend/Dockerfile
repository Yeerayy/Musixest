# Imaxe da que se parte
FROM node:20

# Establecer directorio de traballo
WORKDIR /app

# Instalar dependencias para o proxecto (Musixest)
RUN npm install -g @angular/cli@latest

COPY package*.json ./
RUN npm install

COPY . .

# Copiar e executar o entrypoint
COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

ENTRYPOINT [ "/usr/local/bin/entrypoint.sh" ]
