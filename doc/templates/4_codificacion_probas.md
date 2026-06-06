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

**Data de entrega:** `19/05/2026`

**Funcionalidades implementadas:**

- Implementación do servizo S3 para a firma de URLs efémeras impedindo o acceso directo aos ficheiros sen validación de sesión.
- Visor de partituras (PDF) con modo Atril (pantalla completa).
- Sistema de temática global (Dark/Light mode) persistente e reactivo.
- Sistema de rutas protexidas por roles (Guards).

**Observacións:**

Realizouse unha migración arquitectónica do frontend para garantir a escalabilidade do proxecto. Aplicouse o patrón Module-per-Feature (ou Domain-Driven Design simplificado), separando a lóxica técnica (infraestrutura, interceptores, servizos globais) da lóxica de negocio (funcionalidades de usuario, administración, login).

**Innovación:**

A innovación radica na estrita separación de responsabilidades no frontend e na implementación dunha arquitectura de almacenamento desacoplado con SeaweedFS (S3 compatible). A nosa aplicación nunca serve os ficheiros pesados (audios/partituras) dende o servidor de aplicacións. En lugar diso, o backend actúa como un Security Broker (Intermediario de Seguridade), validando o permiso da persoa docente e xerando Presigned URLs (URLs asinadas e efémeras) que apuntan directamente ao almacenamento de obxectos. Isto garante a protección do Copyright (Dereitos de Autor) e a máxima eficiencia do servidor ao liberar o ancho de banda da aplicación.

---

## Prototipo Final

**Data de entrega:** `02/06/2026`

**Funcionalidades implementadas:**

- Consolidación completa do sistema
- Calendario e control de asistencia
- APIs securizadas con JWT, validación de permisos por rol e paginación optimizada.
- Documentación Swagger protexida e seed data de proba.

**Observacións:**

A aplicación alcanzou o estado de produción e foi desplegada exitosamente en DigitalOcean con contedores Docker persistentes para garantir a integridade dos datos. O sistema foi validado exhaustivamente con 5 usuarios de proba diferenciados (un Admin, dous Profesor/as e dous Alumno/as) executando fluxos reais de uso: acceso a grupos de clases, descarga de material didáctico protexido e rexistro de asistencia. A base de datos de produción alberga 3 anos académicos (2023-2024, 2024-2025, 2025-2026), 8 grupos activos con docentes asignados, 2 recursos multimedia (partitura e audio) e un historial completo de matrículas e asistencias. O despregamento en produción inclúe configuración de SSL/TLS válida.

**Innovación:**

A maior innovación do Prototipo Final reside na consolidación dunha arquitectura que orquesta tres patróns avanzados simultaneamente.

1. Mantemos a optimización do JWT payload do P1, permitindo que o token conteña información de sesión para que Angular inicialize o estado reactivo sen peticións HTTP adicionais.
2. A implementación das Presigned URL éfemeras que apuntan directamente a SeaweedFS con expiración a 1 hora permiten que a descarga ocorra dende o almacenamento de obxectos, non dende Django, liberando ancho de banda do servidor e garantindo que só usuarios autorizados acceden aos dereitos de autor.
3. Separación de responsabilidades entre capas: Nginx filtra peticións e xestiona subdominios, Django valida JWT e autorización en cada endpoint e Angular protexe rutas con Guards que comproban o rol antes da navegación.
