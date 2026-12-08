import { defineAction } from "astro:actions";
import { apiRequest, AUTH_COOKIE, leerToken } from "@/lib/api";
import { inicioDe } from "@/lib/sesion";
import { loginEmpleado } from "@/schemas/account/LoginEmpleado";

export interface LoginEmpleadoResponse {
	error: boolean;
	mensaje: string;
	/** A dónde mandar al empleado según su perfil. */
	data?: { redirect: string };
}

export const empleado = {
	login: defineAction({
		input: loginEmpleado,
		handler: async (input, ctx): Promise<LoginEmpleadoResponse> => {
			const res = await apiRequest<{ token?: string }>("/v1/empleado/login", {
				method: "POST",
				body: input,
			});

			if (!res.ok) {
				return {
					error: true,
					// El server usa el mismo mensaje que para pacientes ("CURP o contraseña…").
					mensaje:
						res.status === 401
							? "Número de empleado o contraseña incorrectos."
							: res.mensaje,
				};
			}

			const token = res.data?.token;
			const sesion = leerToken(token);
			if (!token || !sesion) {
				return {
					error: true,
					mensaje: "La respuesta del servidor no incluyó una sesión válida.",
				};
			}

			ctx.cookies.set(AUTH_COOKIE, token, {
				httpOnly: true,
				sameSite: "lax",
				path: "/",
				maxAge: 60 * 60 * 24 * 7, // 7 días, igual que el login de paciente
			});

			return {
				error: false,
				mensaje: res.mensaje,
				data: { redirect: inicioDe(sesion.perfil) },
			};
		},
	}),
};
