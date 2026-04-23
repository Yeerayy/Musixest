# Proxecto de fin de ciclo DAW

> _Tarefa_: Realiza unha breve descrición do proxecto (entre 100 e 300 palabras). Resalta o fundamental **coas túas palabras**. Utiliza unha linguaxe correcta, pero natural, que o entenda todo o mundo, incluso e en especial, as persoas que non teñan un coñecemento técnico avanzado. Pode ser un estrato ou resumo dos apartados que se contemplan na memoria.

## Instalación/Posta en marcha

>Nota: Esta guía está deseñada para sistemas baseados en Ubuntu/Debian, que é o estándar do noso servidor de produción.

1. Instalación en equipos Linux (**Recomendado**)
   1. [Linux Paso a Paso](#linux-paso-a-paso)
   2. [Linux Copiar e pegar](#linux-copiar-e-pegar)
2. Instalación en equipos Windows
   1. [Windows Paso a Paso](#windows-paso-a-paso-con-wsl2)
   2. [Windows Copiar e pegar](#windows-copiar-e-pegar)

---

### Linux Paso a Paso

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

A continuación debes descargar o código fonte do proxecto do repositorio de GitLab oficial do IES San Clemente:

```bash
git clone https://gitlab.iessanclemente.net/dawo/a24yerayom
cd musixest
```

Por último, debes copiar os `service_name.env.example` para crear os `service_name.env` pertinentes.
Se prefires podes copiar o seguinte bloque de comandos para non crealos a man (sempre que esteas na raíz do proxecto (`cd musixest`)):

```bash
cp -n docker/backend/django.env.example docker/backend/django.env 2>/dev/null || true
cp -n docker/frontend/angular.env.example docker/frontend/angular.env 2>/dev/null || true
cp -n docker/envs/postgresql.env.example docker/envs/postgresql.env 2>/dev/null || true
cp -n docker/envs/seaweedfs.env.example docker/envs/seaweedfs.env 2>/dev/null || true
# cp -n docker/envs/service.env.example docker/envs/service.env 2>/dev/null || true
```

Unha vez rematada a tarefa do copiado e a creación das variables de contorna necesarias, podes utilizar o comando `make up` estando na raíz do proxecto (`cd musixest`) para ter o proxecto funcionando no teu equipo!

---

### Linux Copiar e pegar

Para probar a app nunha contorna local por primeria vez debemos ter instaladas as seguintes dependencias:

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

cp -n docker/backend/django.env.example docker/backend/django.env 2>/dev/null || true
cp -n docker/frontend/angular.env.example docker/frontend/angular.env 2>/dev/null || true
cp -n docker/envs/postgresql.env.example docker/envs/postgresql.env 2>/dev/null || true
cp -n docker/envs/seaweedfs.env.example docker/envs/seaweedfs.env 2>/dev/null || true
# cp -n docker/envs/service.env.example docker/envs/service.env 2>/dev/null || true

echo "Non te olvides de editar os .env correspondentes na carpeta docker/!"

echo "Unha vez rematada a tarefa do copiado e a creación das variables de contorna necesarias, podes utilizar o comando `make up` estando na raíz do proxecto (`cd musixest`) para ter o proxecto funcionando no teu equipo!"
```

---

### Windows Paso a Paso (con WSL2)

Para probar a app nunha contorna local por primeria vez debemos ter instaladas as seguintes dependencias:

---

### Windows Copiar e pegar

Para probar a app nunha contorna local por primeria vez debemos ter instaladas as seguintes dependencias:

---
<!-- TODO -->
> Debes incluír carga de datos inicial automática para poder probar a app.
> É necesario indicar as credenciais dos usuarios necesarios para probar a app.
> No caso de usar unha API Rest debes poñer aquí un enlace ao documento "API reference" que creaches describindo a forma de interaccionar coa API.

## Uso

> _Tarefa_: **Indica a URL para poder acceder á túa aplicación web e os usuarios para poder probala na avaliación**.

## Sobre a persoa autora

> _Tarefa_: Realiza unha breve descrición de quen es desde unha perspectiva profesional, os teus puntos fortes, tecnoloxías que máis dominas e o motivo de por que te decantaches por este proxecto. **Non máis de 200 palabras**. Indica unha forma fiable de contactar contigo no presente e no futuro.

## Licencia

> _Tarefa_: É requisito INDISPENSABLE licenciar explicitamente o proxecto. Crea un ficheiro `LICENSE` na raíz do repositorio.

## Guía de contribución

> _Tarefa_: Se o teu proxecto se trata de software libre, é importante que expoñas como se pode contribuír a el. Algúns exemplos disto son realizar novas funcionalidades, corrección e/ou optimización de código, realización de tests automatizados, novas interfaces de integración, desenvolvemento de plugins, etc. Intenta dar unha mensaxe concisa.

## Memoria

> _Tarefa_: Indexa de forma ordenada a memoria do teu proxecto.
> Durante a redacción da memoria, debes ir completando progresivamente o anexo de Referencias.

1. [Estudo preliminar](doc/templates/1_estudo_preliminar.md)
2. [Análise](doc/templates/2_analise.md)
3. [Deseño](doc/templates/3_deseno.md)
4. [Planificación e Orzamento](doc/templates/a3_orzamento.md)
5. [Codificación e Probas](doc/templates/4_codificacion_probas.md)
6. [Futuro e comercialización](doc/templates/5_manuais.md)
