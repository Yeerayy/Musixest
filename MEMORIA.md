# Musixest

[![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red.svg)](LICENSE)
![Status: Production Ready](https://img.shields.io/badge/Status-Production%20Ready-brightgreen.svg)
[![Django 6.0+](https://img.shields.io/badge/Django-6.0%2B-092E20.svg)](https://www.djangoproject.com/)
[![Angular 22+](https://img.shields.io/badge/Angular-22%2B-DD0031.svg)](https://angular.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15%2B-336791.svg)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)](https://www.docker.com/)

**Musixest é unha aplicación web profesional para xestión integral de centros de ensino musical.** 🎵

---

## ✨ Características Principais

### Para Administradores

- 🔐 Panel de control con estadísticas globais
- 👥 Xestión de usuarios (Admin, Profesor/a, Alumnado)
- 📊 Documentación API interactiva (Swagger) protexida
- 🏫 Configuración de organización e anos académicos
- 📈 Logs de auditoría

### Para Profesores/as

- 📚 Xestión de grupos de clases con horarios
- 📋 Control de asistencia
- 📁 Repositorio de materiais (partituras e audios)
- 📝 Clases individuais con seguimento de progresos
- 🔗 Acceso a Presigned URLs seguras para descargas

### Para Alumnado

- 📖 Visor de partituras con modo Atril (pantalla completa)
- 🎵 Reprodutor de audios integrado
- 📅 Calendarios de clases e horarios
- 📊 Historial de asistencia e progresos
- 🌙 Modo Dark/Light personalizable

### Características Técnicas

- ✅ Autenticación JWT con payloads enriquecidos
- ✅ Separación de responsabilidades Backend/Frontend
- ✅ Presigned URLs efémeras para protección de dereitos de autor
- ✅ Almacenamento descentralizado con SeaweedFS (S3-compatible)
- ✅ Nginx como proxy reverso con configuración de seguridade
- ✅ Logging estruturado

---

## 🛠 Stack Tecnolóxico

### Backend

- **Framework:** Django v6.0 + Django REST Framework
- **Autenticación:** JWT (djangorestframework-simplejwt)
- **Base de Datos:** PostgreSQL v15+
- **Almacenamento:** SeaweedFS (S3 Compatible)
- **Validación:** drf-standardized-errors
- **Documentación:** drf-spectacular (Swagger/OpenAPI)
- **Testing:** pytest + pytest-django
- **Servidor:** Gunicorn + Nginx (production)

### Frontend

- **Framework:** Angular v22 (Standalone Components)
- **Estilos:** Tailwind CSS + DaisyUI
- **Build:** Vite
- **Patrón:** Module-per-Feature (Domain-Driven Design)

### DevOps

- **Containerización:** Docker + Docker Compose
- **Orquestación:** Docker Compose
- **Proxy Reverso:** Nginx con SSL/TLS
- **Persistencia:** Volumes Docker
- **CI/CD:** Scripts básicos de automatización

---

## 🚀 Uso

### URLs de Acceso

| Servizo            | URL Local                      | URL Producción                    |
| ------------------ | ------------------------------ | --------------------------------- |
| Frontend           | <http://localhost:3000>        | <https://musixest.app>            |
| Backend API        | <http://localhost:8000>        | <https://api.musixest.app>        |
| Django Admin       | <http://localhost:8000/admin/> | <https://api.musixest.app/admin/> |
| API Docs (Swagger) | <http://localhost:8000/docs/>  | <https://api.musixest.app/docs/>  |

### Usuarios de Proba

| Email                   | Contraseña   | Rol           |
| ----------------------- | ------------ | ------------- |
| <admin@musixest.app>    | Admin@12345  | Administrador |
| <profesor@musixest.app> | Changeme123. | Profesor/a    |
| <alumno@musixest.app>   | Alumno@12345 | Alumnado      |

### Primeiros Pasos

1. **Logueate como Admin** (<admin@musixest.app>)
2. **Accede ao Panel de Control** para ver estadísticas
3. **Crea un grupo de clases** (Administración → Grupos)
4. **Asigna alumnado e profesorado** ó grupo
5. **Loguéate como Profesor/a**
   1. **Sube materiais didácticos** (PDF e audios)
   2. **Xestiona a asistencia**
6. **Loguéate como Alumnado** para ver clases e utilizar os materiais

---

## 🏗 Arquitectura

### Diagrama

```md
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTE (Angular)                    │
│  ├─ Login/Autenticación (JWT)                               │
│  ├─ Dashboards por rol (Admin, Profesor, Alumno)            │
│  ├─ Guards de rutas protexidas                              │
│  └─ Temas (Dark/Light Mode)                                 │
└────────────────┬────────────────────────────────────────────┘
                 │ HTTP/HTTPS
┌────────────────▼────────────────────────────────────────────┐
│                    NGINX (Proxy Reverso)                    │
│  ├─ Validación de orixes (CORS)                             │
│  ├─ Rate limiting                                           │
│  ├─ Compresión (gzip)                                       │
│  └─ Redirixe a Frontend (musixest.app) ou Backend API       │
└────────────────┬─────────────────────┬──────────────────────┘
                 │                     │
        ┌────────▼────────┐  ┌─────────▼──────────┐
        │   FRONTEND      │  │  BACKEND (Django)  │
        │   (Angular)     │  │  ├─ DRF ViewSets   │
        │   ├─ Assets     │  │  ├─ JWT Validation │
        │   └─ Vite       │  │  ├─ Permisos       │
        └─────────────────┘  │  └─ Business Logic │
                             └─────────┬──────────┘
                                       │
                    ┌──────────────────|
                    │                  │
            ┌───────▼────────┐  ┌──────▼──────┐
            │  PostgreSQL    │  │ SeaweedFS   │
            │  ├─ Users      │  │ (S3)        │
            │  ├─ Groups     │  │ ├─ PDFs     │
            │  ├─ Attendance │  │ ├─ Audios   │
            │  └─ Enrollment │  │ └─ Vídeos   │
            └────────────────┘  └─────────────┘
```

### Módulos Backend

```md
app/
├── users/          → Autenticación, xestión de usuarios, JWT
├── groups/         → Xestión de grupos/clases
├── enrollment/     → Matrículas de alumnado
├── attendance/     → Control de asistencia
├── academic_year/  → Anos académicos e períodos
├── individual_lesson/ → Clases privadas
├── instruments/    → Inventario de instrumentos
├── media_repo/     → Repositorio de ficheiros (S3/Presigned URLs)
├── organization/   → Datos da organización
└── core/           → Comandos de xestión, semillas de datos
```

---

## 📚 Documentación API

### Acceso á Documentación Interactiva

A documentación completa da API (Swagger/OpenAPI) está dispoñible en:

**Development:** `http://localhost:8080/docs/`
**Production:** `https://api.musixest.app/docs/`

> ⚠️ **Nota:** Por razóns de seguridade necesitas estar logueado como **Admin** para acceder á documentación.

---

## 💻 Desenvolvemento

### Estrutura do Proxecto

```md
a24yerayom/
├── backend/          → Django REST API
│   ├── app/          → Aplicacións Django
│   ├── musixest/     → Configuración central
│   ├── manage.py
│   └── requirements.txt
├── frontend/         → Angular application
│   ├── src/
│   │   ├── app/      → Componentes e módulos
│   │   └── main.ts
│   └── package.json
├── docker/           → Configuración Docker
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   └── nginx.conf
├── doc/              → Documentación técnica
├── Makefile          → Comandos de automatización
└── LICENSE           → Licencia propietaria
```

### Comandos Útiles

```bash
# Iniciar servizos
make init

# Ver logs
make logs
make logs-back   # Solo backend
make logs-front  # Solo frontend

# Executar comandos Django
make bash-back

# Limpar containers
make down
```

### Fluxo de Desenvolvemento

1. **Crear rama** `git checkout -b feature/mi-funcionalidad`
2. **Facer cambios** no código
3. **Testar localmente**
4. **Facer commit** con mensaxe descritiva
5. **Push** á rama e crear **Pull Request**

---

## 🔒 Seguridade

- ✅ **JWT Tokens** con expiración configurable
- ✅ **HTTPS/TLS** en produción con certificados válidos
- ✅ **CORS** restrinxido a dominios autorizados
- ✅ **CSRF Protection** en formularios
- ✅ **SQL Injection Prevention** mediante Django ORM
- ✅ **XSS Protection** con escape de HTML
- ✅ **Rate Limiting** en endpoints críticos
- ✅ **Presigned URLs** con expiración (1 hora)
- ✅ **Password Hashing** con bcrypt (Django default)
- ✅ **Audit Logging** de accións críticas

---

## 📖 Documentación Técnica Completa

Consulta os anexos do proxecto:

1. **[Estudo Preliminar](doc/templates/1_estudo_preliminar.md)** → Necesidades e análise de viabilidade
2. **[Análise](doc/templates/2_analise.md)** → Requisitos funcionales e non-funcionales
3. **[Deseño](doc/templates/3_deseno.md)** → Arquitectura e deseño técnico
4. **[Codificación e Probas](doc/templates/4_codificacion_probas.md)** → Implementación e validación
5. **[Futuro e Comercialización](doc/templates/5_manuais.md)** → Roadmap e estratexia
6. **[Planificación e Orzamento](doc/templates/a3_orzamento.md)** → Cronograma e costes

---

## 🙏 Agradecementos

Este proxecto foi posible grazas a:

- 🎓 **IES San Clemente** por apoiar a innovación educativa
- 🐍 **Django Community** pola excelencia en frameworks Python
- 🅰️ **Angular Team** pola modernidade en desarrollo frontend
- 📦 **Open Source Community** polas ferramentas usadas

---

## 📊 Estado do Proxecto

| Componente                        | Estado        | Data       |
| --------------------------------- | ------------- | ---------- |
| **Prototipo 1** (JWT Auth)        | ✅ Completado | 21/04/2026 |
| **Prototipo 2** (CRUD + Deploy)   | ✅ Completado | 05/05/2026 |
| **Prototipo 3** (S3 + PDF Viewer) | ✅ Completado | 19/05/2026 |
| **Prototipo Final**               | ✅ Completado | 02/06/2026 |
| **Producción**                    | ✅ Activa     | Agora      |

---

**Última actualización:** 06 de xuño de 2026
**Versión:** 1.0.0
**Estado:** Production Ready ✅

---

## 📞 Soporte

¿Preguntas ou problemas? Contacta directamente:

```md
Yeray Otero Mato
yerayom@hotmail.com
+34 663875747
```

---

¡Grazas por usar Musixest! 🎵
