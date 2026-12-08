# Configuración del paciente — diseño

Fecha: 2026-12-07 · Web: `feat/configuracion-paciente` (desde `feat/conectar-agendar-cita`) · Server: `feat/user`

## Intención
En `/paciente/configuracion` el paciente ve su información y edita lo que el server le permite: contacto, dirección, tipo de sangre, alergias y enfermedades crónicas. También cambia su contraseña y puede darse de baja.

## Metas / no metas
- Metas: una tarjeta por sección con modo de lectura y de edición; padecimientos que se agregan o quitan al momento; cambio de contraseña (endpoint nuevo); baja con contraseña.
- No metas: editar nombre, CURP o fecha de nacimiento (eso lo corrige la administración).

## Enfoques considerados
1. **Una tarjeta por sección con "Editar" (elegido).** Encaja con el `PATCH` parcial; un error queda solo en su tarjeta.
2. Un solo formulario con un botón Guardar: mezcla campos fijos y editables, y un error bloquea todo.

## Server (`feat/user`)
- `POST /v1/paciente/{curp}/contrasena` `{ contrasenaActual, contrasenaNueva }`: solo el propio paciente; la nueva cumple 8–20 caracteres con al menos 2 números (como el registro) y es distinta de la actual. Si la actual es incorrecta: 409 "La contraseña actual no es correcta".
- De paso: el login de paciente regresa la CURP en mayúsculas (antes repetía lo que se escribió).

## Web
- `src/actions/account/perfil.ts` (CURP del token): `actualizar`, `agregarPadecimiento`, `quitarPadecimiento`, `cambiarContrasena`, `darDeBaja` (borra las cookies `auth_token` y `curp`).
- `src/schemas/account/PerfilPaciente.ts`: contacto (reusa correo y teléfono del registro); dirección con las reglas del server (el esquema `Direccion` del registro rechaza puntos, como "Av."); contraseña nueva con las reglas del registro y confirmación.
- `src/pages/paciente/configuracion.astro`: SSR de `GET /v1/paciente/{curp}` y `GET /v1/tipo-sangre`; datos personales de solo lectura; islas React por sección en `src/components/paciente/configuracion/`.
- Solo se manda lo que cambió. Los teléfonos de 10 dígitos guardados sin lada se muestran como `+52…`.
- Baja: diálogo con la contraseña; si sale bien, va a `/account/login?baja=1` con un aviso.

## Decisiones de Claude
- Cada sección actualiza su propio estado sin recargar; un solo `Toaster` en la página.
