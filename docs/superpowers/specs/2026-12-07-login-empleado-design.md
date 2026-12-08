# Login de empleados — diseño

Fecha: 2026-12-07 · Rama web: `feat/login-empleado` (desde `dev`)

## Intención
Una sola página de inicio de sesión para el personal (doctor, recepción, administrador) que manda a cada quien a su sección. El server ya tiene un solo endpoint, `POST /v1/empleado/login`, con `{ numeroEmpleado, contrasena }`, que devuelve el token. El perfil, el nombre y la cédula vienen en el JWT.

## Metas / no metas
- Metas: página `/account/empleado/login` con el estilo del login de paciente; redirección por perfil; middleware que respeta perfiles; páginas de bienvenida por perfil.
- No metas: el contenido real de las secciones de doctor, recepción y admin.

## Enfoques considerados
1. **Perfil leído del JWT en el middleware (elegido).** Una sola fuente: el mismo token que valida el server.
2. Cookie `perfil` aparte al iniciar sesión: dos cookies que pueden desincronizarse.
Login solo de doctor: descartado por el usuario, porque el endpoint es común a los tres perfiles.

## Diseño
- `src/lib/api.ts`: `leerToken(token)` → `{ perfil, nombre, curp, exp } | null` (sin verificar la firma); `curpDelToken` lo usa.
- `src/lib/sesion.ts`: `inicioDe(perfil)`: PACIENTE → `/paciente`, DOCTOR → `/empleado/doctor`, RECEPCIONISTA → `/empleado/recepcion`, ADMINISTRADOR → `/empleado/admin`.
- `src/schemas/account/LoginEmpleado.ts`: `numeroEmpleado` entero positivo; `contrasena` no vacía (sin las reglas de contraseña del registro de pacientes).
- Acción `empleado.login`: llama al endpoint, guarda `auth_token` (httpOnly, lax, 7 días, igual que paciente) y regresa `{ redirect }`. Si el server responde 401, el mensaje es "Número de empleado o contraseña incorrectos", porque el server dice "CURP…".
- `EmpleadoLoginForm.tsx` y `pages/account/empleado/login.astro`, con un enlace al login de paciente; el login de paciente enlaza a este ("¿Eres personal del hospital?").
- Middleware:
  - Token ilegible o expirado → se borra la cookie y se trata como sin sesión.
  - Páginas de login o registro con sesión → `inicioDe(perfil)`.
  - `/paciente/*`: sin sesión → `/account/login`; un empleado → su inicio.
  - `/empleado/*`: sin sesión → `/account/empleado/login`; sección ajena o `/empleado` a secas → su inicio.
- `LogoutButton`: prop `redirectTo` (por defecto `/account/login`).
- `models/empleado/header.astro`: el header con nombre y perfil; `components/empleado/SeccionEmpleado.astro`: la plantilla de bienvenida provisional (con `<slot>` para el contenido real); `pages/empleado/{doctor,recepcion,admin}/index.astro` la usan.

## Decisiones de Claude
- Rutas de empleado bajo `/empleado/…`, el prefijo que el middleware ya protegía.
- El logout sigue usando la acción `paciente.logout` (solo borra la cookie).
