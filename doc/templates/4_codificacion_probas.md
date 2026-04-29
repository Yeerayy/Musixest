# URL da páxina web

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

**Data de entrega:**

**Funcionalidades implementadas:**

**Observacións:**

**Innovación:**

Instalo `drf-standardized-errors`, o cal axuda a debugear os erros cunha estandarización nos erros da API.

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
