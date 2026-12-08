# Login de empleados — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Login único de empleados que redirige por perfil, con un middleware que respeta perfiles.

**Architecture:** La acción de Astro llama a `POST /v1/empleado/login` y guarda el JWT en `auth_token`; el middleware lee el perfil del JWT y decide a dónde puede ir cada quien.

**Tech Stack:** Astro 7, React 19, react-hook-form + zod, shadcn/base-ui, Tailwind 4.

**Spec:** `docs/superpowers/specs/2026-12-07-login-empleado-design.md`

## Global Constraints
- Rutas: `/account/empleado/login`, `/empleado/doctor`, `/empleado/recepcion`, `/empleado/admin`.
- Perfiles del JWT: `PACIENTE`, `DOCTOR`, `RECEPCIONISTA`, `ADMINISTRADOR`.
- El web no tiene un runner de pruebas: se verifica con `astro build`, `astro check` y peticiones HTTP contra el server con Hospital_Pruebas.

## Review Focus
- Paciente con sesión abre `/empleado/doctor` → va a `/paciente`.
- Doctor con sesión abre `/paciente` o `/account/login` → va a `/empleado/doctor`.
- Recepcionista abre `/empleado/admin` → va a `/empleado/recepcion`.
- Token expirado o basura → cookie borrada y redirección al login de su zona.
- Número de empleado no numérico o vacío → error de validación en el formulario, sin llamar al server.

---

### Task 1: Sesión y middleware
**Files:** Modify `src/lib/api.ts`, `src/middleware.ts`; Create `src/lib/sesion.ts`
**Produces:** `leerToken(token?: string): TokenClaims | null`; `type Perfil`; `inicioDe(perfil: Perfil): string`; `loginDe(pathname: string): string`.
- [ ] Implementar y verificar con curl los 5 casos de Review Focus (los de redirección).

### Task 2: Login de empleados
**Files:** Create `src/schemas/account/LoginEmpleado.ts`, `src/actions/account/empleado.ts`, `src/components/account/EmpleadoLoginForm.tsx`, `src/pages/account/empleado/login.astro`; Modify `src/actions/index.ts`, `src/components/account/PacienteLoginForm.tsx` (enlace)
**Produces:** acción `empleado.login({ numeroEmpleado, contrasena })` → `{ error, mensaje, data?: { redirect } }`.
- [ ] Iniciar sesión con el doctor 4, la recepción 11 y el admin 21 → cada uno con su `redirect`; con una contraseña mala → "Número de empleado o contraseña incorrectos".

### Task 3: Secciones provisionales
**Files:** Create `src/models/empleado/header.astro`, `src/pages/empleado/{doctor,recepcion,admin}/index.astro`; Modify `src/components/account/LogoutButton.tsx` (prop `redirectTo`)
- [ ] `astro build` y `astro check` sin errores nuevos; cada página muestra el nombre del empleado.
