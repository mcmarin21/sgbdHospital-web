# Detalle de cita del paciente — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Página `/paciente/cita/{id}` con los detalles de la cita y botones para pagar y cancelar, más el endpoint `GET /v1/cita/{idCita}` en el server.

**Architecture:** El server agrega una consulta por id sobre `dbo.f_citas_paciente` limitada a la CURP de la sesión. Astro renderiza la página en el servidor con el token de la cookie; pagar y cancelar son Astro Actions que llaman a los endpoints existentes; los botones son una isla React.

**Tech Stack:** Spring Boot 4 + JUnit/Mockito (server); Astro 7, React 19, shadcn/base-ui, Tailwind 4, sonner, date-fns (web).

**Spec:** `docs/superpowers/specs/2026-12-07-detalle-cita-design.md`

## Global Constraints
- Server en la rama `feat/user`; web en `fix-cita`. El usuario hace los commits (Claude solo sugiere comandos).
- Reembolso al cancelar una cita pagada: ≥48 h → 100 %; 24–48 h → 50 %; <24 h → nada.
- Estados: "Pago pendiente", "Pagada", "Cancelada por falta de pago", "Cancelada sin pago", "Cancelada por paciente", "Cancelada Doctor", "En atención", "Atendida", "No acudió".
- No se muestra la receta.

## Review Focus
- Cita de otro paciente o id inexistente → 404 en server y página 404 en el front (no revela si existe).
- Id no numérico en la URL (`/paciente/cita/abc`) → página 404 sin llamar al server.
- Token vencido o inválido (401) → borra la cookie y redirige a `/account/login`.
- Server apagado → página con mensaje de error, no un 500 sin estilo.
- Plazo de pago vencido o cita ya iniciada → no se ofrece el botón; si el server rechaza igual, se muestra su `mensaje`.

---

### Task 1: Endpoint `GET /v1/cita/{idCita}` (server)

**Files:**
- Modify: `persistance/repository/CitaRepository.java` (consulta junto a `findDelPaciente`)
- Modify: `service/CitaService.java`, `presentation/controller/CitaController.java`, `configuration/SeguridadConfig.java`
- Test: `src/test/.../service/CitaServiceTest.java`

**Interfaces:**
- Produces: `GET /v1/cita/{idCita}` → `{error:false, mensaje:"OK", data: CitaPacienteResponse}`; 404 si no es del paciente; solo rol PACIENTE.

- [ ] Test `consultarCitaDelPacienteRegresaSusDatos`: con `citaRepository.findDelPacientePorId(CURP, 8)` devolviendo una `CitaPaciente` simulada, `citaService.consultarDelPaciente(8, CURP).idCita()` es 8 y `estado()` es "Pagada".
- [ ] Test `consultarCitaAjenaOInexistenteDa404`: repositorio vacío → `RecursoNoEncontradoException`.
- [ ] Correr `./mvnw test -Dtest=CitaServiceTest` → FAIL (método no existe).
- [ ] `Optional<CitaPaciente> findDelPacientePorId(String curp, Integer idCita)` (misma SELECT, `WHERE id_cita = :idCita`); `CitaPacienteResponse consultarDelPaciente(Integer idCita, String curp)` con `@Transactional(readOnly = true)`; controlador `@GetMapping("/{idCita}")` usando `sesion.curp()`; regla `GET /v1/cita/*` → `hasRole(PACIENTE)` después de `/v1/cita/dia`.
- [ ] `./mvnw test -Dtest=CitaServiceTest` → PASS; `./mvnw compile` sin errores.

### Task 2: Cliente del API y acciones (web)

**Files:**
- Create: `src/lib/api.ts`, `src/lib/citas.ts`, `src/actions/citas/cita.ts`
- Modify: `src/actions/index.ts`

**Interfaces:**
- Produces: `apiRequest<T>(path, {method?, body?, token}) → {ok, status, error, mensaje, data?}`; `curpDelToken(token): string | null`; tipo `CitaPaciente`; `puedePagar(c, ahora)`, `puedeCancelar(c, ahora)`, `porcentajeReembolso(c, ahora): 0 | 50 | 100`; acciones `cita.pagar({idCita})`, `cita.cancelar({idCita})` → `{error, mensaje}`.

- [ ] Implementar; `pnpm astro check` sin errores en estos archivos.

### Task 3: Página y componentes (web)

**Files:**
- Create: `src/pages/paciente/cita/[id].astro`, `src/components/citas/EstadoCitaBadge.astro`, `src/components/citas/AccionesCita.tsx`, `src/components/core/ui/alert-dialog.tsx` (shadcn)
- Modify: `src/components/citas/CitaPrevisualizacion.astro` (href absoluto)

- [ ] Página: valida id numérico, pide la cita, maneja 401/404/error de red, muestra tarjetas de cita y de pago con el estilo de `paciente/index.astro`.
- [ ] `AccionesCita` (`client:load`): confirmación con AlertDialog, texto de reembolso, toast con `mensaje`, `location.reload()` si salió bien.
- [ ] `pnpm astro check` y `pnpm build` sin errores; revisar en el navegador con el server y la BD de pruebas.
