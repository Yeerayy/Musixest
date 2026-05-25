# 🔐 Auditoría de Seguridad - Backend

**Fecha**: 2026-05-25  
**Fase**: Desarrollo (Dev environment)  
**Prioridad**: Media a Alta

---

## ⚠️ VULNERABILIDADES ENCONTRADAS

### 🔴 **CRÍTICA #1: Users.change_password - Autorización insuficiente**
**Archivo**: `backend/app/users/viewsets.py:34-60`  
**Problema**: El endpoint permite que CUALQUIER usuario autenticado cambie la contraseña de OTRO usuario si conoce su ID.

```python
def change_password(self, request, pk=None):
    user = self.get_object()  # ← Sin verificar si pk == request.user.id
    # Permite cambiar contraseña de cualquier usuario
```

**Riesgo**: Account takeover, escalada de privilegios  
**Fix**: 
```python
if user.id != request.user.id and request.user.role != Role.ADMIN:
    return Response({"error": "No tienes permiso."}, status=403)
```

---

### 🔴 **CRÍTICA #2: ResourceViewSet.perform_create - Sin validación de grupo**
**Archivo**: `backend/app/media_repo/viewsets.py:29-30`  
**Problema**: No valida que el usuario autenticado pueda crear recursos en ese grupo.

```python
def perform_create(self, serializer):
    serializer.save()  # ← Sin validar owner/group permissions
```

**Riesgo**: Un usuario puede crear recursos en grupos que no le pertenecen  
**Fix**: Validar que el usuario es teacher del grupo o admin de la organización

---

### 🟡 **ALTA #3: Falta de IsAuthenticated en algunos ViewSets**
**Archivos**: 
- `backend/app/attendance/viewsets.py:24` - Solo tiene `AttendancePermissionPolicy`
- `backend/app/academic_year/viewsets.py:16` - Solo tiene `AcademicYearPermissionPolicy`

**Problema**: Aunque las policies chequean autenticación, se debe incluir `IsAuthenticated` también.  
**Razón**: Defensa en profundidad + claridad explícita  
**Fix**: Agregar `IsAuthenticated` en `permission_classes`

```python
permission_classes = [IsAuthenticated, AttendancePermissionPolicy]
```

---

### 🟡 **ALTA #4: Enrollment.by_student - Falta validación de acceso**
**Archivo**: `backend/app/enrollment/viewsets.py:41-54`  
**Problema**: El endpoint filtra por organization pero NO valida que el usuario puede ver ese estudiante.

```python
qs = Enrollment.objects.filter(
    group__organization=request.user.organization,
    student__id=student_id,  # ← Sin validar permisos sobre student
)
```

**Riesgo**: Un teacher puede enumerar estudiantes de otros grupos  
**Fix**: 
```python
# Solo admins, o teachers cuyo grupo contiene el estudiante
if request.user.role == Role.TEACHER:
    qs = qs.filter(group__teacher=request.user)
```

---

### 🟡 **ALTA #5: JWT - Sin refresh de permisos en cambios de rol**
**Archivo**: `backend/musixest/settings/production.py` y `development.py`  
**Problema**: Si cambias el rol de un usuario, su JWT sigue siendo válido con permisos antiguos.

**Riesgo**: Un usuario promovido a admin pero con token viejo puede tener permisos desactualizados (o vice versa)  
**Fix**: Implementar invalidación de tokens en cambios de rol (`User.save()`)

---

### 🟢 **MEDIA: Validaciones en Serializers**
**Afecta a**: Todas las apps con `perform_create`  
**Problema**: No hay validaciones al nivel serializer, solo en modelos.

**Ejemplo**: `Enrollment` podría permitir duplicados si no hay constraint en DB  
**Fix**: Agregar `validate()` en serializers

---

## ✅ LO QUE ESTÁ BIEN

- ✓ JWT authentication correctamente configurado
- ✓ CORS restringido a dominios específicos (producción)
- ✓ CSRF protection activo
- ✓ Cookies secure (HTTPONLY, Secure flag en prod)
- ✓ Mayoría de viewsets tiene `IsAuthenticated`
- ✓ GroupPermissionPolicy bien implementado (ejemplo a seguir)
- ✓ AttendancePermissionPolicy bien implementado
- ✓ EnrollmentPermissionPolicy bien implementado

---

## 🛠️ HOJA DE RUTA RECOMENDADA

### Paso 1: Fixes Críticos (HOY - 1h)
1. **Fix #1**: Agregar check de autorización en `users/change_password`
2. **Fix #2**: Validar permisos en `media_repo/perform_create`

### Paso 2: Mejoras Altas (Esta semana - 2h)
3. **Fix #3**: Agregar `IsAuthenticated` donde falta
4. **Fix #4**: Validación en `enrollment/by_student`

### Paso 3: Hardening (Próxima semana - 3h)
5. **Fix #5**: Token invalidation en cambios de rol
6. **Fix #6**: Validaciones en serializers (formulario)
7. Rate limiting (todos los endpoints)

---

## 📋 CHECKLIST DE SEGURIDAD PARA PRODUCCIÓN

- [ ] Todos los viewsets tienen `IsAuthenticated`
- [ ] Todos los `perform_create` validan permisos
- [ ] Rate limiting en endpoints públicos (login, etc)
- [ ] HSTS enabled (✓ en prod)
- [ ] CORS no incluye `*` (✓ en prod)
- [ ] JWT rotation en cambios de rol
- [ ] Logging de cambios críticos (audit trail)
- [ ] SQL injection protection (ORM ✓)
- [ ] CSRF protection (✓)
- [ ] XSS protection (frontend)

