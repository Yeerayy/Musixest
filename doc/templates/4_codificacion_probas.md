# URL da páxina web

`https://musixest.app`

## Prototipo 1

**Data de entrega:** `21/04/2026`

**Funcionalidades implementadas:**

- Login mediante JWT

**Observacións:**

Refactorización profunda do sistema de autenticación nativo de Django. Pasei de utilizar a clase AbstractUser a AbstractBaseUser para eliminar dependencias herdadas (como o campo username) e establecer o email como identificador único principal.

**Innovación:**

Optimización do payload do token JWT. O token foi sobreescrito para incluír datos de sesión (rol, avatar, preferencias de modo escuro, etc.), permitindo a inicialización inmediata do estado reactivo en Angular usando Signals sen necesidade de realizar peticións HTTP adicionais ao servidor.

---

## Prototipo 2

**Data de entrega:** `05/05/2026`

**Funcionalidades implementadas:**

- Xestión de Grupos (CRUD)
- Xestión de Usuarios (CRUD)
- Documentación automatizada e interactiva
- Estandarización de erros
- Despregamento da web en internet en modo produción

**Observacións:**

Configuración do VPS en DigitalOcean. O sistema utiliza volumes de Docker para garantir a persistencia de datos da base de datos e dos ficheiros estáticos/media.

Implementouse unha configuración de seguridade estrita en Nginx para filtrar peticións maliciosas e xestionar o tráfico mediante subdominios diferenciados para o Frontend (musixest.app) e a API (api.musixest.app).

**Innovación:**

**Estandarización de Erros:** Integración de `drf-standardized-errors` para unificar a estrutura de resposta ante fallos na API, facilitando o consumo das excepcións desde o Frontend.

**Documentación Viva e Protexida:** Implementación de `drf-spectacular` para xerar documentación interactiva (Swagger). A innovación reside na protección do esquema, permitindo que só o persoal Administrador acceda á definición técnica da API tras validarse no panel de administración, mitigando así o risco de recoñecemento por parte de terceiros.

---

## Prototipo 3

**Data de entrega:**

**Funcionalidades implementadas:**

**Observacións:**

**Innovación:**

---

## Prototipo 4

**Data de entrega:**

**Funcionalidades implementadas:**

**Observacións:**

**Innovación:**

---

## Prototipo Final

**Data de entrega:**

**Funcionalidades implementadas:**

**Observacións:**

**Innovación:**
