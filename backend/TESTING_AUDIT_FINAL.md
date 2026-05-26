# Auditoría de Testing para Musixest

## Estado actual

El backend ya no es un CRUD simple.

Actualmente incluye:

- aislamiento multi-organización,
- permisos complejos por rol,
- ownership,
- validaciones temporales,
- acciones custom,
- integración con S3,
- URLs firmadas,
- operaciones bulk,
- querysets dinámicos,
- lógica de negocio en serializers.

El sistema de testing actual no está preparado para esta complejidad.

Problemas actuales:

- tests mezclados,
- cobertura superficial,
- permisos poco testeados,
- seguridad débilmente protegida,
- abuso de APITestCase,
- lógica sin separación por capas,
- posibles fugas multi-tenant.

---

## Objetivo principal

El objetivo NO es llegar al 100% de cobertura.

El objetivo real es:

- detectar regresiones,
- blindar permisos,
- blindar aislamiento entre organizaciones,
- validar reglas de negocio,
- proteger integraciones externas,
- permitir refactors seguros.

---

## Fase 1 — Reestructurar el sistema de tests

- Crear la siguiente estructura:

```txt
app/
├── tests/
│   ├── factories/
│   ├── fixtures/
│   ├── models/
│   ├── serializers/
│   ├── permissions/
│   ├── viewsets/
│   ├── integration/
│   ├── services/
│   └── utils/
```

- Objetivo de cada carpeta:

### models/

 Tests exclusivos del modelo:

- constraints,
- `__str__`,
- `unique_together`,
- lógica interna.

 No incluir APIs ni serializers.

### serializers/

 Toda la lógica de validación:

- fechas inválidas,
- duplicados,
- ownership,
- estados inconsistentes,
- solapamientos.

### permissions/

 Tests exclusivos de permisos:

- quién puede crear,
- quién puede editar,
- quién puede borrar,
- quién puede leer.

### viewsets/

 Tests HTTP:

- status codes,
- autenticación,
- filtros,
- integración serializer + permission + queryset.

### integration/

 Integraciones externas:

- boto3,
- S3,
- JWT,
- URLs firmadas.

---

## Fase 2 — Migrar a pytest

- Instalar:

```bash
pip install pytest pytest-django factory-boy pytest-mock
```

- Crear `pytest.ini`:

```ini
[pytest]
DJANGO_SETTINGS_MODULE = musixest.settings.development
python_files = tests.py test_*.py *_tests.py
```

- Objetivos de la migración:

- reducir duplicación,
- simplificar setup,
- escalar correctamente,
- mejorar mantenibilidad.

---

## Fase 3 — Crear factories

Problema actual:

- estás repitiendo grandes bloques de setup constantemente,
- eso ralentiza,
- ensucia,
- y dificulta mantenimiento.

- Factories necesarias:

```txt
OrganizationFactory
UserFactory
AdminFactory
TeacherFactory
StudentFactory
AcademicGroupFactory
EnrollmentFactory
AcademicYearFactory
AttendanceFactory
ResourceFactory
```

- Ejemplo:

```python
class OrganizationFactory(DjangoModelFactory):
    class Meta:
        model = Organization

    name = Faker("company")
```

- Objetivo:

 Reducir duplicación y acelerar tests.

---

## Fase 4 — Crear fixtures reutilizables

- Crear fixtures para:

```txt
API client
Usuarios autenticados
Organizaciones
Grupos
Cursos académicos
Enrollments
```

- Ejemplo:

```python
@pytest.fixture
def auth_client(api_client, teacher_user):
```

- Objetivo:

 Evitar recrear autenticación y datos constantemente.

---

## Fase 5 — Blindar permisos

Esta es una de las partes más críticas del backend.

- Crear matrices de permisos para TODOS los endpoints:

| Rol | List | Retrieve | Create | Patch | Delete |
| --- | --- | --- | --- | --- | --- |
| Anonymous | ? | ? | ? | ? | ? |
| Student | ? | ? | ? | ? | ? |
| Teacher | ? | ? | ? | ? | ? |
| Admin | ? | ? | ? | ? | ? |

- Casos obligatorios por módulo:

### academic_year

- Admin puede crear, editar y borrar.
- Teacher solo lectura.
- Student prohibido.
- Anonymous no autenticado.

### attendance

- Teacher solo sus grupos.
- Admin solo organización propia.
- Student totalmente prohibido.

### enrollment

- Teacher solo grupos propios.
- Student prohibido.

### media_repo

- Teacher sin acceso a recursos ajenos.
- Student sin permisos de subida.
- Admin solo organización propia.

---

## Fase 6 — Blindar seguridad multi-tenant

Prioridad máxima.

Debes garantizar:

- organización A nunca accede a datos de B,
- profesor A nunca modifica grupos de B,
- alumnos nunca acceden a recursos ajenos.

- Tests obligatorios:

```python
def test_admin_only_sees_own_organization_groups():
```

```python
def test_teacher_cannot_modify_foreign_group():
```

```python
def test_student_cannot_access_foreign_resources():
```

- Objetivo:

 Eliminar fugas multi-tenant.

---

## Fase 7 — Blindar serializers

Aquí vive gran parte de la lógica de negocio.

- Casos obligatorios:

### AcademicYearSerializer

- `end_year <= start_year`
- duración inválida,
- fechas inválidas,
- múltiples cursos activos,
- partial updates.

### AcademicPeriodSerializer

- overlap parcial,
- overlap completo,
- overlap exacto,
- edge touching,
- self update,
- fuera de rango.

### EnrollmentSerializer

- matrícula duplicada,
- self update,
- organizaciones cruzadas.

### ResourceSerializer

- validación S3,
- secure_url inactiva,
- propagación de errores.

---

## Fase 8 — Blindar viewsets

- attendance.pass_list

```txt
- PRESENT por defecto
- overrides
- actualización de attendance existente
- idempotencia
- enrollments vacíos
- academic_year inválido
- rollback de transacción
```

- enrollment.by_student

```txt
- parámetro ausente
- student prohibido
- teacher filtrado
- admin válido
```

- groups queryset

```txt
- admin solo organización
- teacher solo grupos propios
- grupos inactivos ocultos
- student solo grupos matriculados
```

- media_repo presigned-url

```txt
- MIME inválido
- extensión inválida
- grupo inactivo
- student prohibido
- teacher ajeno prohibido
- fallo boto3
```

---

## Fase 9 — Mocking de sistemas externos

Regla principal:

 Nunca llamar a S3 real durante tests.

- Mockear:

```txt
boto3.client
generate_presigned_url
get_object
excepciones S3
```

- Ejemplo:

```python
@patch("boto3.client")
```

- Objetivo:

 Tests rápidos y deterministas.

---

## Fase 10 — Mejorar rendimiento del suite

Reglas:

- No usar APITestCase para todo.
- No crear objetos innecesarios.
- Reutilizar fixtures.
- Testear serializers sin HTTP cuando sea posible.

- Objetivo:

 Suite rápida y mantenible.

---

## Fase 11 — Cobertura recomendada

| Área | Objetivo |
| --- | --- |
| Permissions | 100% |
| Security | 100% |
| Serializers | 90% |
| Viewsets críticos | 85% |
| Models | 70% |

---

## Fase 12 — Añadir CI/CD

- Pipeline mínimo:

```yaml
- lint
- tests
- coverage
```

- Coverage threshold:

```bash
pytest --cov --cov-fail-under=85
```

- Objetivo:

 Detectar errores automáticamente antes de mergear.

---

## Fase 13 — Refactor arquitectónico recomendado

Problema actual:

- lógica repartida entre:
  - viewsets,
  - serializers,
  - querysets,
  - permissions.

Dirección recomendada:

```txt
services/
domain/
use_cases/
```

- Ejemplo incorrecto:

```python
pass_list()
```

con lógica enorme dentro del viewset.

- Ejemplo correcto:

```python
AttendanceService.pass_list(...)
```

- Beneficios:

- tests más rápidos,
- menos mocks,
- menos fragilidad,
- APIs más limpias.

---

## Fase 14 — Orden correcto de ejecución

Orden recomendado:

1. Migrar a pytest.
2. Crear factories.
3. Blindar permisos.
4. Blindar multi-tenant.
5. Blindar serializers.
6. Blindar attendance.pass_list.
7. Blindar media_repo.
8. Añadir coverage.
9. Añadir CI.

---

## Riesgos actuales

### Riesgo 1

 Fugas multi-tenant.

### Riesgo 2

 Profesores accediendo a grupos ajenos.

### Riesgo 3

 Acceso indebido a S3.

### Riesgo 4

 Regresiones silenciosas durante refactors.

### Riesgo 5

 Suites lentos e inmantenibles.

---

## Conclusión

El backend ya exige prácticas profesionales de testing.

La arquitectura está creciendo más rápido que el sistema de tests.

La prioridad NO es añadir tests aleatorios.

La prioridad es:

- estructurar correctamente,
- proteger seguridad,
- blindar aislamiento,
- separar capas,
- construir una red de seguridad real.
