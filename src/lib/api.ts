/**
 * Cliente del API de sgbdHospital-server, solo para código que corre en el servidor de Astro
 * (páginas y acciones). El server responde siempre {error, mensaje, data?}.
 */

export const API_URL = import.meta.env.API_URL ?? "http://localhost:8080";

/** Nombre de la cookie donde la acción de login guarda el JWT. */
export const AUTH_COOKIE = "auth_token";

export interface ApiResult<T> {
	/** false si hubo error de red, HTTP no exitoso o `error: true` en la respuesta. */
	ok: boolean;
	/** Código HTTP; 0 si no se pudo conectar con el server. */
	status: number;
	mensaje: string;
	data?: T;
}

export async function apiRequest<T>(
	path: string,
	{
		method = "GET",
		body,
		token,
	}: { method?: string; body?: unknown; token?: string } = {},
): Promise<ApiResult<T>> {
	const headers: Record<string, string> = {};
	if (body !== undefined) headers["Content-Type"] = "application/json";
	if (token) headers.Authorization = `Bearer ${token}`;

	let res: Response;
	try {
		res = await fetch(`${API_URL}${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body),
		});
	} catch {
		return {
			ok: false,
			status: 0,
			mensaje: "No se pudo conectar con el servidor. Intenta más tarde.",
		};
	}

	let json: { error?: boolean; mensaje?: string; data?: T } | null = null;
	try {
		json = await res.json();
	} catch {
		json = null;
	}

	const ok = res.ok && !json?.error;
	const mensaje =
		json?.mensaje?.trim() ||
		(ok ? "" : `Error del servidor (${res.status})`);

	return { ok, status: res.status, mensaje, data: json?.data };
}

export type Perfil = "PACIENTE" | "DOCTOR" | "RECEPCIONISTA" | "ADMINISTRADOR";

export interface TokenClaims {
	perfil: Perfil;
	nombre: string;
	/** Solo en el token de un paciente. */
	curp: string | null;
	/** Solo en el token de un doctor. */
	cedulaProfesional: string | null;
	/** Número de empleado (solo en tokens de empleados). */
	idEmpleado: number | null;
	/** Expiración en segundos desde 1970 (claim `exp`). */
	exp: number | null;
}

const PERFILES: readonly string[] = [
	"PACIENTE",
	"DOCTOR",
	"RECEPCIONISTA",
	"ADMINISTRADOR",
];

/**
 * Lee el payload del JWT sin verificar la firma: sirve para decidir a dónde mandar a cada quien;
 * el server valida el token en cada petición. Regresa null si el token no se puede leer.
 */
export function leerToken(token: string | undefined): TokenClaims | null {
	const payload = token?.split(".")[1];
	if (!payload) return null;
	try {
		// base64url → base64 para atob; TextDecoder respeta acentos en el nombre.
		const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
		const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
		const claims = JSON.parse(new TextDecoder().decode(bytes));
		if (!PERFILES.includes(claims.perfil)) return null;
		return {
			perfil: claims.perfil,
			nombre: typeof claims.nombre === "string" ? claims.nombre : "",
			curp: typeof claims.curp === "string" ? claims.curp : null,
			cedulaProfesional:
				typeof claims.cedulaProfesional === "string" ? claims.cedulaProfesional : null,
			idEmpleado: typeof claims.idEmpleado === "number" ? claims.idEmpleado : null,
			exp: typeof claims.exp === "number" ? claims.exp : null,
		};
	} catch {
		return null;
	}
}

/** CURP del paciente de la sesión, o null. */
export function curpDelToken(token: string | undefined): string | null {
	return leerToken(token)?.curp ?? null;
}
