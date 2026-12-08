import type { Perfil } from "@/lib/api";

/** Página de inicio de cada perfil después de iniciar sesión. */
const INICIO: Record<Perfil, string> = {
	PACIENTE: "/paciente",
	DOCTOR: "/empleado/doctor",
	RECEPCIONISTA: "/empleado/recepcion",
	ADMINISTRADOR: "/empleado/admin",
};

export const LOGIN_PACIENTE = "/account/login";
export const LOGIN_EMPLEADO = "/account/empleado/login";

export function inicioDe(perfil: Perfil): string {
	return INICIO[perfil];
}

/** Login que corresponde a una ruta: las de /empleado usan el de empleados. */
export function loginDe(pathname: string): string {
	return dentroDe(pathname, "/empleado") ? LOGIN_EMPLEADO : LOGIN_PACIENTE;
}

export function dentroDe(pathname: string, prefijo: string): boolean {
	return pathname === prefijo || pathname.startsWith(`${prefijo}/`);
}
