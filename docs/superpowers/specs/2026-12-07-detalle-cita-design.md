# Detalle de cita del paciente — diseño

Fecha: 2026-12-07 · Rama web: `fix-cita` · Rama server: `feat/user`

## Intención
El paciente abre una de sus citas desde "Ver detalles" y ve toda su información; desde ahí puede pagarla o cancelarla.

## Metas / no metas
- Metas: página `/paciente/cita/{id}` con el estilo actual (header de paciente, tarjetas `rounded-xl border bg-card`, botones shadcn); pagar y cancelar con confirmación.
- No metas: receta (el paciente no debe verla desde la cita), lista `/paciente/citas`, agendar.

## Enfoques considerados
1. **Endpoint nuevo `GET /v1/cita/{idCita}` (elegido).** Reutiliza `f_citas_paciente`; el server valida que la cita sea del paciente de la sesión; el front pide solo lo que muestra.
2. Filtrar `GET /v1/paciente/{curp}/cita` en el front: sin tocar el server, pero trae todas las citas y la página tiene que sacar la CURP del token.

## Server (sgbdHospital-server, `feat/user`)
- `CitaRepository.findDelPacientePorId(curp, idCita)`: misma consulta sobre `dbo.f_citas_paciente(:curp)` filtrando `id_cita`.
- `CitaService.consultarDelPaciente(idCita, curp)` → `CitaPacienteResponse`; si no existe o no es suya: `RecursoNoEncontradoException` (422 por convención del server, no revela si existe).
- `CitaController`: `GET /v1/cita/{idCita}` solo para el perfil PACIENTE (usa la CURP de la `Sesion`).

## Web (sgbdHospital-web)
- `src/pages/paciente/cita/[id].astro`: SSR; lee la cookie `auth_token`, llama al endpoint; 404 o 422 → `Astro.rewrite("/404")`; 401/403 → redirige a login.
- `src/lib/api.ts`: `API_URL`, `apiRequest` con el token y decodificación del payload del JWT (`curp`).
- Acciones `cita.pagar` y `cita.cancelar` (`src/actions/citas/cita.ts`) (input `{ idCita }`); la CURP sale del token de la cookie.
- `src/components/citas/AccionesCita.tsx`: botones con confirmación (`AlertDialog` de shadcn), toasts con `sonner`, recarga al terminar.
  - Pagar: estado "Pago pendiente" y antes de `fVencimiento`.
  - Cancelar: estado "Pago pendiente" o "Pagada" y la cita aún no empieza. El aviso de reembolso sigue al server: ≥48 h 100 %, 24–48 h 50 %, <24 h o sin pago nada.
- `CitaPrevisualizacion`: enlace absoluto `/paciente/cita/${id}`.

## Decisiones de Claude
- Fechas en `es-MX` con `date-fns`.
- Etiqueta de estado con color según el grupo (pendiente, pagada, cancelada, atendida).
