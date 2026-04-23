# Proxecto de fin de ciclo DAW

***Musixest* é unha aplicación web deseñada para profesionalizar a xestión integral do ensino musical.**

A idea nace tras detectar que a comunicación e o intercambio de materiais didácticos adoitan estar fragmentados en ferramentas non específicas, como aplicacións de mensaxería ou carpetas na nube, o que provoca unha perda de produtividade e falta de seguimento pedagóxico. Esta plataforma unifica nun único espazo seguro a administración de persoas usuarias, o control de asistencia en tempo real e un repositorio especializado para partituras e audios. Grazas á implementación de tecnoloxía que protexe os dereitos de autor, o persoal docente pode compartir contidos de xeito controlado, mentres o alumnado dispón dun itinerario de aprendizaxe claro, dixitalizado e sempre accesible dende calquera dispositivo.

O obxectivo final é automatizar as tarefas administrativas máis pesadas para que o persoal docente poida centrarse na calidade pedagóxica.

Musixest transforma o xeito de ensinar música, achegando unha solución lixeira, moderna e adaptada ás necesidades reais dos centros de ensino.

## Instalación/Posta en marcha

>[!NOTE]Nota
>
>Esta guía está deseñada para sistemas baseados en Ubuntu/Debian, que é o estándar do noso servidor de produción.

1. Instalación en equipos Linux (***Recomendado***)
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
>
> É necesario indicar as credenciais dos usuarios necesarios para probar a app.
>
> No caso de usar unha API Rest debes poñer aquí un enlace ao documento "API reference" que creaches describindo a forma de interaccionar coa API.

---

## Uso

<!-- TODO -->
> *Tarefa*: **Indica a URL para poder acceder á túa aplicación web e os usuarios para poder probala na avaliación**.

## Sobre a persoa autora

Son un perfil híbrido que combina a docencia musical co desenvolvemento de aplicacións full-stack. Como profesor de percusión e experto no dominio do negocio, identifiquei a necesidade crítica de centralizar a xestión académica, hoxe fragmentada en ferramentas non específicas que provocan unha perda de produtividade e falta de seguimento pedagóxico.

Este proxecto nace da motivación por achegar unha solución técnica especializada que garanta a seguridade e a eficiencia no ensino musical. O meu punto forte reside na capacidade de trasladar necesidades pedagóxicas reais a unha arquitectura de software sólida e escalable. A tecnoloxía que mais domino é sen dúbida Docker, seguido do stack baseado en Python (Django REST Framework) para o backend e Angular con Tailwind CSS e DaisyUI para interfaces mobile-first reactivas, así como en sistemas de almacenamento desacoplado mediante SeaweedFS (S3) para protexer o Copyright dos materiais didácticos.

Para calquera consulta ou colaboración profesional, podes contactar comigo en:

**LinkedIn:** linkedin.com/in/yerayoteromato

**Correo electrónico:** <yerayom@hotmail.com>

**Teléfono/Whatsapp:** +34 663875747

## Licencia

> *Tarefa*: É requisito INDISPENSABLE licenciar explicitamente o proxecto. Crea un ficheiro `LICENSE` na raíz do repositorio.

## Guía de contribución

> *Tarefa*: Se o teu proxecto se trata de software libre, é importante que expoñas como se pode contribuír a el. Algúns exemplos disto son realizar novas funcionalidades, corrección e/ou optimización de código, realización de tests automatizados, novas interfaces de integración, desenvolvemento de plugins, etc. Intenta dar unha mensaxe concisa.

## Memoria

> *Tarefa*: Indexa de forma ordenada a memoria do teu proxecto.
> Durante a redacción da memoria, debes ir completando progresivamente o anexo de Referencias.

## Anexos

1. [Estudo preliminar](doc/templates/1_estudo_preliminar.md)
2. [Análise](doc/templates/2_analise.md)
3. [Deseño](doc/templates/3_deseno.md)
4. [Planificación e Orzamento](doc/templates/a3_orzamento.md)
5. [Codificación e Probas](doc/templates/4_codificacion_probas.md)
6. [Futuro e comercialización](doc/templates/5_manuais.md)
