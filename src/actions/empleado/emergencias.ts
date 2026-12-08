import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE } from "@/lib/api";
import type { Emergencia } from "@/lib/doctores";

interface EmergenciaResponse {
	error: boolean;
	mensaje: string;
	data?: Emergencia;
}

export const emergencias = {
	/**
	 * Recepción: aprueba o rechaza la emergencia de un doctor. Al aprobar, el server cancela como
	 * "Cancelada Doctor" las citas de hoy del doctor y las regresa en `citasCanceladas`.
	 */
	resolver: defineAction({
		input: z.object({ idSolicitud: z.number().int().positive(), aprobar: z.boolean() }),
		handler: async ({ idSolicitud, aprobar }, ctx): Promise<EmergenciaResponse> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
			const res = await apiRequest<Emergencia>(`/v1/emergencia/${idSolicitud}/resolucion`, {
				method: "POST",
				token,
				body: { aprobar },
			});
			return { error: !res.ok, mensaje: res.mensaje, data: res.data };
		},
	}),
};
