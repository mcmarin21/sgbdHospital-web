# Configuración del paciente — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Página de configuración del paciente con edición por sección, cambio de contraseña y baja.

**Architecture:** La página hace el SSR del perfil; las islas React llaman a las acciones `perfil.*`, que toman la CURP del token.

**Tech Stack:** Spring Boot 4 (server); Astro 7, React 19, react-hook-form + zod, shadcn (web).

**Spec:** `docs/superpowers/specs/2026-12-07-configuracion-paciente-design.md`

## Global Constraints
- Contraseña: 8–20 caracteres, al menos 2 números.
- Dirección (server): codigoP de 5 dígitos; calle ≤40; numExt ≤4 (obligatorio); numInt ≤4; localidad ≤30; municipio ≤20; entidadFed ≤20.

## Review Focus
- Dirección guardada con puntos ("Av. Insurgentes Sur") → se puede editar y guardar.
- Teléfono guardado sin lada → al editar solo el correo, el teléfono no cambia.
- Baja con citas pendientes → mensaje del server; la sesión sigue.
- Contraseña actual incorrecta → mensaje en la tarjeta; la sesión sigue.
- Agregar una alergia que ya tiene → no se duplica (el server la ignora).

---

### Task 1: Endpoint de contraseña (server) — hecho
- [x] 5 pruebas en `PacienteControllerTest` (cambia y entra con la nueva, actual incorrecta, reglas, misma contraseña, otro paciente); suite completa 195/195.

### Task 2: Acciones y esquemas (web)
**Files:** Create `src/actions/account/perfil.ts`, `src/schemas/account/PerfilPaciente.ts`, `src/lib/perfil.ts`; Modify `src/actions/index.ts`

### Task 3: Página e islas (web)
**Files:** Modify `src/pages/paciente/configuracion.astro`, `src/components/account/PacienteLoginForm.tsx` (aviso `?baja=1`); Create `src/components/paciente/configuracion/*.tsx`
- [ ] `astro build`, `astro check` sin errores nuevos; prueba HTTP de cada acción contra Hospital_Pruebas.
