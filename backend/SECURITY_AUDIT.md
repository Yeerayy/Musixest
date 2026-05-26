# 🔐 Auditoría de Robustez

**Proyecto**: Backend Django REST Framework
**Fecha**: 2026-05-26
**Estado**: ⚠️ Sin vulnerabilidades críticas. Pendiente hardening y correcciones medias.

---

## Contexto

La primera auditoría cerró todas las vulnerabilidades críticas y altas: IDOR en `change_password`, creación de recursos en grupos ajenos, `IsAuthenticated` faltante, enumeración en `by_student`, e invalidación de JWT. El código está en buen estado.

Esta segunda auditoría cubre lo que queda: un problema de seguridad real de gravedad media, mejoras de robustez, y deuda técnica con impacto operacional.

---

## Problema #1 — Privilege Escalation en `UserSerializer`

**Gravedad: Alta**

### El problema

`role` y `organization` están declarados en `read_only_fields`, pero el campo `role` sigue apareciendo en `fields`. En DRF, `read_only` en el `Meta` aplica correctamente para escritura en `update()`, pero hay un caso que se escapa: si alguien llama directamente a `serializer.save()` pasando `role` en `validated_data` desde otro contexto (un management command mal escrito, un test, un futuro viewset que reutilice el serializer), el campo se colaría.

El problema más concreto está en `update()`:

```python
# app/users/serializers.py — versión actual
def update(self, instance, validated_data):
    if "password" in validated_data:
        password = validated_data.pop("password")
        instance.set_password(password)
    return super().update(instance, validated_data)
```

`super().update()` itera sobre `validated_data` y llama `setattr(instance, key, value)` para cada campo. Si por cualquier razón `role` llegara en `validated_data` (bypass del serializer, error futuro en otro viewset que lo reutilice), se escribiría directamente en el modelo. No hay defensa explícita en `update()`.

Además, `UserViewSet` usa un único serializer para todos los roles. Un ADMIN que usa el mismo `PATCH /users/<id>/` podría cambiar el `role` de otro usuario si en algún momento se elimina `role` de `read_only_fields` por error.

### La corrección

Proteger `update()` de forma explícita contra escritura de campos privilegiados, independientemente de lo que llegue en `validated_data`:

```python
# app/users/serializers.py
PROTECTED_FIELDS = {"role", "organization", "is_staff"}

def update(self, instance, validated_data):
    # Eliminar campos privilegiados aunque lleguen en validated_data
    for field in PROTECTED_FIELDS:
        validated_data.pop(field, None)

    if "password" in validated_data:
        password = validated_data.pop("password")
        instance.set_password(password)

    return super().update(instance, validated_data)
```

Si en el futuro necesitas un endpoint para que el ADMIN cambie roles, debe ser una acción separada con permisos explícitos, no el PATCH general:

```python
# app/users/viewsets.py
@action(detail=True, methods=["patch"], url_path="change-role")
def change_role(self, request, pk=None):
    if request.user.role != Role.ADMIN:
        return Response({"error": "Solo los admins pueden cambiar roles."}, status=403)

    user = self.get_object()
    new_role = request.data.get("role")

    if new_role not in [r.value for r in Role]:
        return Response({"error": "Rol no válido."}, status=400)

    user.role = new_role
    user.save()  # Dispara la invalidación de JWT automáticamente
    return Response({"detail": "Rol actualizado."})
```

### Qué aprender

`read_only_fields` protege las peticiones HTTP normales, pero no es una barrera absoluta en todos los contextos en que puede ejecutarse un serializer. La defensa en el método `update()` es la segunda línea que garantiza que los campos sensibles nunca se escriben por esta vía, sin excepción.

---

## Problema #2 — Rate limiting solo en usuarios anónimos

**Gravedad: Media**

### El problema

La configuración actual en `production.py` aplica throttling únicamente con `AnonRateThrottle`:

```python
# musixest/settings/production.py — versión actual
"DEFAULT_THROTTLE_CLASSES": [
    "rest_framework.throttling.AnonRateThrottle",
],
"DEFAULT_THROTTLE_RATES": {
    "anon": "20/hour",
},
```

Esto tiene dos problemas:

1. **`/auth/login/` no está limitado para usuarios autenticados** — aunque el login por definición solo lo hacen usuarios no autenticados, el endpoint `/auth/refresh/` sí puede ser llamado por usuarios autenticados en bucle sin límite.

2. **El límite de 20 peticiones/hora es demasiado permisivo para un endpoint de login**. 20 intentos/hora es trivial para un ataque de credential stuffing automatizado. El estándar razonable para login es 5-10 intentos/IP/hora con bloqueo progresivo.

3. **No hay `UserRateThrottle`**, así que un usuario autenticado con token válido puede bombardear cualquier endpoint sin límite.

### La corrección

Throttle específico para el endpoint de login, y throttle general también para autenticados:

```python
# musixest/settings/production.py
REST_FRAMEWORK = {
    ...
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "20/hour",
        "user": "1000/hour",
        "login": "5/hour",       # ← scope personalizado para login
    },
}
```

Crear una clase de throttle específica para login:

```python
# app/users/throttles.py
from rest_framework.throttling import AnonRateThrottle

class LoginRateThrottle(AnonRateThrottle):
    scope = "login"
```

Aplicarla en la vista de login:

```python
# app/users/views.py
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import MyTokenObtainPairSerializer
from .throttles import LoginRateThrottle

class MyTokenView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer
    throttle_classes = [LoginRateThrottle]
```

### Qué aprender

El throttling por defecto protege todos los endpoints por igual, pero los endpoints de autenticación necesitan límites más estrictos que el resto. La diferencia entre "20 peticiones/hora para cualquier cosa" y "5 intentos de login/hora" es la diferencia entre una protección cosmética y una protección real contra credential stuffing.

---

## Problema #3 — Validación de duplicados solo en `EnrollmentStudentSerializer`

**Gravedad: Media**

### El problema

La validación de matrículas duplicadas se añadió en `EnrollmentStudentSerializer`, pero `EnrollmentSerializer` (el que se usa en `by_student` y otras lecturas) no tiene esa validación:

```python
# app/enrollment/serializers.py — versión actual
class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ("id", "student", "group", "enrolled_at", "is_active")
        read_only_fields = ("enrolled_at",)
    # ← No tiene validate()

class EnrollmentStudentSerializer(serializers.ModelSerializer):
    ...
    def validate(self, data):      # ← Solo aquí
        if Enrollment.objects.filter(...).exists():
            raise serializers.ValidationError(...)
```

`EnrollmentViewSet` usa `EnrollmentStudentSerializer` para los listados (`get_serializer_class` devuelve `EnrollmentStudentSerializer` por defecto), pero si en algún momento se cambia la lógica de selección de serializer o se añade un nuevo viewset que use `EnrollmentSerializer` para crear, la validación no estará.

El modelo tiene `unique_together = ("student", "group")`, que actúa como última red de seguridad, pero eso produce un `IntegrityError` de base de datos sin mensaje de usuario amigable en lugar de un 400 con explicación.

### La corrección

Mover la validación al serializer base o a ambos:

```python
# app/enrollment/serializers.py
class EnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Enrollment
        fields = ("id", "student", "group", "enrolled_at", "is_active")
        read_only_fields = ("enrolled_at",)

    def validate(self, data):
        qs = Enrollment.objects.filter(
            student=data["student"], group=data["group"]
        )
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                "Este alumno ya está matriculado en este grupo."
            )
        return data
```

El `exclude(pk=self.instance.pk)` es importante para que la validación no rompa cuando se hace un `PATCH` sobre una matrícula existente (el objeto se compararía contra sí mismo sin el exclude).

### Qué aprender

Las validaciones de unicidad deben vivir en el serializer base del modelo, no en uno de los serializers derivados. El `unique_together` del modelo es una red de seguridad de base de datos, no un sustituto de la validación en capa de aplicación.

---

## Problema #4 — `AWS_INTERNAL_ENDPOINT_URL` sin definir en producción

**Gravedad: Media**

### El problema

`app/media_repo/validators.py` usa `settings.AWS_INTERNAL_ENDPOINT_URL` para conectar al bucket S3 interno y validar los magic bytes de los archivos subidos:

```python
# app/media_repo/validators.py
s3_client = boto3.client(
    "s3",
    endpoint_url=settings.AWS_INTERNAL_ENDPOINT_URL,  # ← Esta variable
    ...
)
```

Sin embargo, `AWS_INTERNAL_ENDPOINT_URL` no aparece definida en `musixest/settings/production.py`. Si la variable de entorno no está configurada en el servidor, `settings.AWS_INTERNAL_ENDPOINT_URL` lanzará un `AttributeError` en tiempo de ejecución, pero solo cuando se intente crear un recurso, no al arrancar la aplicación. El error aparecerá en producción, en el momento más inoportuno, en lugar de fallar visiblemente al desplegar.

### La corrección

Añadir la variable en `production.py` de forma que falle al arrancar si no está configurada (el mismo patrón que ya usa el resto de variables críticas):

```python
# musixest/settings/production.py
AWS_SECRET_KEY = os.environ["S3_SECRET_KEY"]
AWS_ACCESS_KEY = os.environ["S3_ACCESS_KEY"]
AWS_ENDPOINT_URL = os.environ.get("S3_ENDPOINT_URL", "https://s3.musixest.app")
AWS_INTERNAL_ENDPOINT_URL = os.environ["S3_INTERNAL_ENDPOINT_URL"]  # ← Sin get(), falla al arrancar si falta
S3_BUCKET_NAME = os.environ.get("S3_BUCKET_NAME", "musixest-materials")
```

Y añadir la variable al `.env.example`:

```bash
# .env.example
S3_INTERNAL_ENDPOINT_URL=http://seaweedfs:8333   # URL interna del contenedor
```

### Qué aprender

Las variables de configuración críticas deben fallar en `os.environ["VAR"]` (KeyError inmediato al arrancar), no en `os.environ.get("VAR")` (retorna `None`, falla silenciosamente más tarde). La diferencia entre ambas es dónde se descubre el problema: en el despliegue o en producción con usuarios reales.

---

## Problema #5 — `UserRateThrottle` ausente en development

**Gravedad: Baja**

### El problema

`development.py` no tiene ninguna configuración de throttling. Esto significa que los tests de integración que comprueben el comportamiento del rate limiting (cuando se escriban) darán falsos positivos: en local todo pasa, en producción el throttle corta peticiones.

### La corrección

Añadir una configuración de throttle en development con límites muy altos para no entorpecer el desarrollo, pero con la misma estructura que producción:

```python
# musixest/settings/development.py
REST_FRAMEWORK = {
    ...
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "10000/hour",
        "user": "10000/hour",
        "login": "1000/hour",
    },
}
```

---

## Problema #6 — Audit trail ausente en operaciones críticas

**Gravedad: Baja (operacional)**

### El problema

El checklist de la auditoría anterior lo marca como pendiente. Actualmente no hay ningún registro de auditoría para:

- Cambios de contraseña (`update_user_password` en `services.py`)
- Cambios de rol (el `save()` de `User` invalida tokens pero no registra el cambio)
- Desactivación de cuentas (`is_active = False`)
- Creación y eliminación de matrículas

Sin trazabilidad, si un administrador comete un error o una cuenta se ve comprometida, no hay forma de saber qué cambios se hicieron, cuándo, y desde qué IP.

### La corrección

La solución mínima viable es añadir logging estructurado en los puntos críticos. No requiere ninguna dependencia nueva:

```python
# app/users/services.py
import logging

logger = logging.getLogger("musixest.security")

def update_user_password(user, old_password, new_password):
    ...
    user.set_password(new_password)
    user.save()
    logger.info(
        "password_changed",
        extra={"user_id": str(user.id), "email": user.email}
    )
    return user
```

```python
# app/users/models.py — dentro del save()
import logging

logger = logging.getLogger("musixest.security")

def save(self, *args, **kwargs):
    if self.pk:
        try:
            old = User.objects.get(pk=self.pk)
            if old.role != self.role:
                logger.warning(
                    "role_changed",
                    extra={
                        "user_id": str(self.pk),
                        "old_role": old.role,
                        "new_role": self.role,
                    }
                )
            if old.is_active and not self.is_active:
                logger.warning(
                    "account_deactivated",
                    extra={"user_id": str(self.pk), "email": self.email}
                )
            ...
```

Configurar el logger en `settings/production.py`:

```python
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {
        "security_file": {
            "class": "logging.FileHandler",
            "filename": "/var/log/musixest/security.log",
        },
    },
    "loggers": {
        "musixest.security": {
            "handlers": ["security_file"],
            "level": "INFO",
            "propagate": False,
        },
    },
}
```

### Qué aprender

El audit trail no es una mejora de seguridad preventiva: es la herramienta que permite detectar y responder a incidentes después de que ocurren. Sin él, la investigación forense ante un incidente es prácticamente imposible.

---

## Lo que ya está bien en esta iteración

- **`token_blacklist` en development** — ya incluido, paridad con producción.
- **`ROTATE_REFRESH_TOKENS` y `BLACKLIST_AFTER_ROTATION`** — configurados en ambos entornos.
- **`bulk_create` con `transaction.atomic`** en la invalidación de tokens — correcto y eficiente.
- **`unique_together`** en `Enrollment` — red de seguridad de BD en su sitio.
- **`read_only_fields`** para `role` y `organization` en `UserSerializer` — bien declarado.
- **Docs y schema protegidos por `IsAdminUser`** — solo accesibles en debug y solo para admins.

---

## Checklist actualizado

### Resuelto en la primera auditoría

- [x] IDOR en `change_password`
- [x] `perform_create` en `media_repo` valida permisos
- [x] `IsAuthenticated` en todos los viewsets
- [x] `by_student` construye queryset antes de restringir
- [x] Invalidación de JWT en cambios de rol
- [x] `token_blacklist` en development
- [x] `ROTATE_REFRESH_TOKENS` y `BLACKLIST_AFTER_ROTATION`
- [x] `ResourceWritePermissionPolicy` implementada
- [x] `role` como `read_only` en `UserSerializer`

### Esta auditoría

- [ ] Proteger `update()` en `UserSerializer` contra escritura de campos privilegiados
- [ ] Rate limiting específico para `/auth/login/` (5/hora)
- [ ] `UserRateThrottle` para usuarios autenticados
- [ ] Validación de duplicados en `EnrollmentSerializer` base
- [ ] `AWS_INTERNAL_ENDPOINT_URL` definida en `production.py`
- [ ] Throttle en `development.py` (límites altos, misma estructura)
- [ ] Audit trail para cambios de contraseña, rol y desactivación de cuentas
