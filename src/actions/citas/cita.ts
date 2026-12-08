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
