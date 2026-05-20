# Instalación/Posta en marcha (Desenvolvemento)

>Nota: Esta guía está deseñada para sistemas baseados en Ubuntu/Debian, que é o estándar do noso servidor de produción.

1. Instalación en equipos Linux (***Recomendado***)
   1. [Linux Paso a Paso](#linux-paso-a-paso)
   2. [Linux Copiar e pegar](#linux-copiar-e-pegar)
2. Instalación en equipos Windows
   1. [Windows Paso a Paso](#windows-paso-a-paso-con-wsl2)
   2. [Windows Copiar e pegar](#windows-copiar-e-pegar)

---

## Linux Paso a Paso

Para probar a app nunha contorna local por primeria vez debemos:

Instalar dependencias iniciais: `sudo apt install make git`

Intalar Docker ([How to install](https://docs.docker.com/desktop/setup/install/linux/)):

```bash
# Uninstall all conflicting packages:
sudo apt remove $(dpkg --get-selections docker.io docker-compose docker-compose-v2 docker-doc podman-docker containerd runc | cut -f1)

# Add Docker's official GPG key:
sudo apt update
sudo apt install ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository to Apt sources:
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update

# Install the latest version
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

É recomendado utilizar Docker Rootless ([How to install](https://docs.docker.com/engine/security/rootless/)):

`sudo apt install uidmap docker-ce-rootless-extras`

```bash
sudo systemctl disable --now docker.service docker.socket
sudo rm /var/run/docker.sock

/usr/bin/dockerd-rootless-setuptool.sh install

export PATH=/usr/bin:$PATH
export DOCKER_HOST=unix:///run/user/$(id -u)/docker.sock

docker info | grep Context:
```

A continuación debes descargar o código fonte do proxecto no repositorio de GitLab oficial do IES San Clemente:

```bash
git clone https://gitlab.iessanclemente.net/dawo/a24yerayom
cd musixest
```

Por último, debes copiar os `service_name.env.example` para crear os `service_name.env` pertinentes.
Se prefires podes copiar o seguinte bloque de comandos para non crealos a man (sempre que esteas na raíz do proxecto (`cd musixest`)):

```bash
cp -n backend/.env.example backend/.env 2>/dev/null || true
cp -n frontend/.env.example frontend/.env 2>/dev/null || true
cp -n docker/envs/postgresql.env.example docker/envs/postgresql.env 2>/dev/null || true
cp -n docker/envs/seaweedfs.env.example docker/envs/seaweedfs.env 2>/dev/null || true
# cp -n docker/envs/service.env.example docker/envs/service.env 2>/dev/null || true
```

Unha vez rematada a tarefa do copiado e a creación das variables de contorna necesarias, podes utilizar o comando `make init` estando na raíz do proxecto (`cd musixest`) para comezar a probar a aplicación de forma local!

Para introducir os datos de proba utiliza `make seed_data`

---

## Linux Copiar e pegar

Copia e pega esta lista de comandos nunha terminal para probar a app nunha contorna local:

```bash
# Uninstall all conflicting packages:
sudo apt remove $(dpkg --get-selections docker.io docker-compose docker-compose-v2 docker-doc podman-docker containerd runc | cut -f1)

# Installing global dependences:
sudo apt update && sudo apt install -y ca-certificates curl make git

# Add Docker's official GPG key:
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository to Apt sources:
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

# Install Docker latest version & Docker Rootless dependencies
sudo apt update && sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin uidmap docker-ce-rootless-extras

sudo systemctl disable --now docker.service docker.socket
sudo rm /var/run/docker.sock

/usr/bin/dockerd-rootless-setuptool.sh install

export PATH=/usr/bin:$PATH
export DOCKER_HOST=unix:///run/user/$(id -u)/docker.sock

docker info | grep Context:

git clone https://gitlab.iessanclemente.net/dawo/a24yerayom
cd musixest

cp -n backend/.env.example backend/.env 2>/dev/null || true
cp -n frontend/.env.example frontend/.env 2>/dev/null || true
cp -n docker/envs/postgresql.env.example docker/envs/postgresql.env 2>/dev/null || true
cp -n docker/envs/seaweedfs.env.example docker/envs/seaweedfs.env 2>/dev/null || true
# cp -n docker/envs/service.env.example docker/envs/service.env 2>/dev/null || true

echo "Non te olvides de editar os .env correspondentes na carpeta docker/!"

echo "Utiliza o comando `make init` estando na raíz do proxecto (`cd musixest`) para comezar a probar a aplicación de forma local!"

echo "Para introducir os datos de proba utiliza `make seed_data`"
```

---

## Windows Paso a Paso (con WSL2)

Para probar a app nunha contorna local por primeria vez debemos ter instaladas as seguintes dependencias:

---

## Windows Copiar e pegar

Para probar a app nunha contorna local por primeria vez debemos ter instaladas as seguintes dependencias:
