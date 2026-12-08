# Agendar cita conectada al server — diseño

Fecha: 2026-12-07 · Rama web: `feat/conectar-agendar-cita` (desde `dev`)

## Intención
La página `/paciente/cita` (estática) agenda de verdad: especialidad → médico → día en un calendario → hora → confirmar.

## Metas / no metas
- Metas: datos reales del server; calendario siempre visible con solo los días disponibles; horarios como botones; al agendar, ir a `/paciente/cita/{id}` para pagar.
- No metas: tocar `data/especialidades.ts` (la usa la página pública).

## Enfoques considerados
1. **Formulario React en la página, con datos vía Astro Actions (elegido).** `API_URL` y el token se quedan en el servidor de Astro, igual que pagar y cancelar.
2. `fetch` directo del navegador al server: depende del CORS y expone la URL del API; descartado.
Calendario en ventana emergente (como `DatePickerField`): descartado; el día es el paso central.

## Server (sin cambios)
- `GET /v1/especialidad` → `{ idEspecialidad, nombre, precio }[]`
- `GET /v1/especialidad/{id}/doctor` → `{ cedulaProfesional, nombreCompleto, especialidad, precio, piso, consultorio }[]`
- `GET /v1/doctor/{cedula}/fecha` → `"yyyy-MM-dd"[]` (ya aplica 48 h–3 meses)
- `GET /v1/doctor/{cedula}/horario?fecha=` → `{ inicio, fin }[]`
- `POST /v1/cita` `{ cedulaProfesional, curp, fecha }` → `{ idCita, importe, fVencimiento }`

## Web
- `src/pages/paciente/cita.astro`: carga las especialidades en el servidor y monta `AgendarCitaForm` (`client:load`); si falla, muestra un aviso.
- `src/actions/citas/agenda.ts`: `agenda.doctores({ idEspecialidad })`, `agenda.fechas({ cedulaProfesional })`, `agenda.horarios({ cedulaProfesional, fecha })`.
- `cita.agendar({ cedulaProfesional, fecha })` en `src/actions/citas/cita.ts`; la CURP sale del token.
- `src/components/citas/AgendarCitaForm.tsx`: cada selección limpia las siguientes; el calendario (`ui/calendar.tsx`, locale `es`) deshabilita lo que no esté en la lista; un resumen con el precio antes de confirmar; si sale bien, va a `/paciente/cita/{idCita}`; si el server rechaza, muestra su `mensaje` y recarga los horarios.

## Decisiones de Claude
- Los tipos de la agenda van en `src/lib/agenda.ts`.
