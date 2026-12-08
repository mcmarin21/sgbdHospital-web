import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE } from "@/lib/api";

interface AusenciaResponse {
	error: boolean;
	mensaje: string;
}

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige una fecha");

async function enviar(token: string | undefined, path: string, body: unknown): Promise<AusenciaResponse> {
	if (!token) return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
	const res = await apiRequest(path, { method: "POST", token, body });
	return { error: !res.ok, mensaje: res.mensaje };
}

export const ausencias = {
	/** Doctor: avisa una emergencia de hoy; recepción la aprueba y cancela sus citas del día. */
	notificarEmergencia: defineAction({
		input: z.object({ motivo: z.string().trim().min(1, "Describe el motivo").max(200) }),
		handler: (input, ctx) => enviar(ctx.cookies.get(AUTH_COOKIE)?.value, "/v1/doctor/emergencia", input),
	}),

	/** Doctor: pide vacaciones con 1 a 5 meses de anticipación y sin citas en esas fechas. */
	solicitarVacaciones: defineAction({
		input: z
			.object({ fInicio: fecha, fFin: fecha })
			.refine((v) => v.fFin >= v.fInicio, { message: "La fecha de fin es anterior a la de inicio", path: ["fFin"] }),
		handler: (input, ctx) => enviar(ctx.cookies.get(AUTH_COOKIE)?.value, "/v1/doctor/vacaciones", input),
	}),
};
