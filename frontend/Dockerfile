FROM node:latest

WORKDIR /app

RUN npm install -g @angular/cli@latest

COPY package*.json ./
RUN npm install

COPY . .

COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

ENTRYPOINT [ "/usr/local/bin/entrypoint.sh" ]
