import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE, curpDelToken } from "@/lib/api";

const idCitaInput = z.object({ idCita: z.number().int().positive() });

interface AccionCitaResponse {
	error: boolean;
	mensaje: string;
}

/** Pagar y cancelar piden la CURP en el cuerpo; se toma del token de la sesión, no del cliente. */
async function accionSobreCita(
	token: string | undefined,
	idCita: number,
	accion: "pago" | "cancelacion",
): Promise<AccionCitaResponse> {
	const curp = curpDelToken(token);
	if (!token || !curp) {
		return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
	}

	const res = await apiRequest(`/v1/cita/${idCita}/${accion}`, {
		method: "POST",
		token,
		body: { curp },
	});
	return { error: !res.ok, mensaje: res.mensaje };
}

export const cita = {
	/** Agenda con el doctor y la hora elegidos; la CURP sale del token. Regresa el id para ir al detalle. */
	agendar: defineAction({
		input: z.object({
			cedulaProfesional: z.string().trim().min(1).max(8),
			fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/),
		}),
		handler: async (
			{ cedulaProfesional, fecha },
			ctx,
		): Promise<AccionCitaResponse & { data?: { idCita: number } }> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			const curp = curpDelToken(token);
			if (!token || !curp) {
				return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
			}

			const res = await apiRequest<{ idCita: number }>("/v1/cita", {
				method: "POST",
				token,
				body: { cedulaProfesional, curp, fecha },
			});
			if (!res.ok || !res.data?.idCita) {
				return { error: true, mensaje: res.mensaje || "No se pudo agendar la cita." };
			}
			return { error: false, mensaje: res.mensaje, data: { idCita: res.data.idCita } };
		},
	}),
	pagar: defineAction({
		input: idCitaInput,
		handler: ({ idCita }, ctx) =>
			accionSobreCita(ctx.cookies.get(AUTH_COOKIE)?.value, idCita, "pago"),
	}),
	cancelar: defineAction({
		input: idCitaInput,
		handler: ({ idCita }, ctx) =>
			accionSobreCita(
				ctx.cookies.get(AUTH_COOKIE)?.value,
				idCita,
				"cancelacion",
			),
	}),
};
