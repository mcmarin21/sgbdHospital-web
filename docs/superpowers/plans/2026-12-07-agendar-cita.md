# Agendar cita conectada — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Conectar `/paciente/cita` al server con un calendario de días disponibles.

**Architecture:** Astro carga las especialidades; una isla React pide doctores, fechas y horarios por Astro Actions y agenda con `cita.agendar`.

**Tech Stack:** Astro 7, React 19, react-day-picker (shadcn `Calendar`), date-fns.

**Spec:** `docs/superpowers/specs/2026-12-07-agendar-cita-design.md`

## Global Constraints
- Las fechas del server son hora local sin zona: `"2026-12-10"` y `"2026-12-10T09:00:00"`; se mandan tal cual.
- Sin runner de pruebas en el web: se verifica con `astro build`, `astro check` y peticiones HTTP contra Hospital_Pruebas.

## Review Focus
- Especialidad sin doctores → mensaje "No hay médicos…", sin calendario.
- Doctor sin días disponibles → mensaje en lugar de un calendario vacío.
- Cambiar de especialidad o de médico → se limpian el día y la hora elegidos.
- Horario tomado por otra persona al confirmar → se muestra el mensaje del server y se recargan los horarios.
- Server apagado al abrir la página → aviso en la tarjeta, no un 500.

---

### Task 1: Acciones y tipos
**Files:** Create `src/lib/agenda.ts`, `src/actions/citas/agenda.ts`; Modify `src/actions/citas/cita.ts`, `src/actions/index.ts`
**Produces:** tipos `Especialidad`, `DoctorDisponible`, `Horario`; acciones `agenda.doctores/fechas/horarios` → `{ error, mensaje, data? }`; `cita.agendar` → `{ error, mensaje, data?: { idCita } }`.
- [ ] Llamarlas por HTTP con el server y Hospital_Pruebas: listas no vacías; agendar regresa `idCita`.

### Task 2: Formulario y página
**Files:** Create `src/components/citas/AgendarCitaForm.tsx`; Modify `src/pages/paciente/cita.astro`
- [ ] `astro build` y `astro check` sin errores nuevos; la página carga las especialidades del server.
