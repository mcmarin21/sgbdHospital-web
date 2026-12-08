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

/** Lee la CURP del payload del JWT (sin verificar la firma: eso lo hace el server en cada petición). */
export function curpDelToken(token: string | undefined): string | null {
	const payload = token?.split(".")[1];
	if (!payload) return null;
	try {
		// base64url → base64 para atob; TextDecoder respeta acentos en el nombre.
		const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
		const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
		const claims = JSON.parse(new TextDecoder().decode(bytes));
		return typeof claims.curp === "string" ? claims.curp : null;
	} catch {
		return null;
	}
}
