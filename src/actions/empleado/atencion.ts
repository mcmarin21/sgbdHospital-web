import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE, leerToken } from "@/lib/api";
import type { CitaDelDia } from "@/lib/atencion";
import { consulta } from "@/schemas/empleado/Receta";

interface AtencionResponse<T = undefined> {
	error: boolean;
	mensaje: string;
	data?: T;
}

const SESION_VENCIDA = { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." } as const;

const idCita = z.number().int().positive();

export const atencion = {
	/** Recepción: todas las citas de hoy (para refrescar la lista sin recargar la página). */
	citasDeHoy: defineAction({
		handler: async (_input, ctx): Promise<AtencionResponse<CitaDelDia[]>> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return SESION_VENCIDA;
			const res = await apiRequest<CitaDelDia[]>("/v1/cita/dia", { token });
			return { error: !res.ok, mensaje: res.mensaje, data: res.data };
		},
	}),

	/** Recepción: el paciente llegó; la cita pasa a "En atención". */
	registrarLlegada: defineAction({
		input: z.object({ idCita }),
		handler: async (input, ctx): Promise<AtencionResponse> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return SESION_VENCIDA;
			const res = await apiRequest(`/v1/cita/${input.idCita}/atencion`, { method: "POST", token });
			return { error: !res.ok, mensaje: res.mensaje };
		},
	}),

	/**
	 * Recepción: cancela en representación del doctor. La cita queda "Cancelada Doctor" y,
	 * si estaba pagada, se reembolsa completa. Solo antes de que empiece.
	 */
	cancelarPorDoctor: defineAction({
		input: z.object({ idCita, curp: z.string().trim().length(18) }),
		handler: async ({ idCita, curp }, ctx): Promise<AtencionResponse> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return SESION_VENCIDA;
			const res = await apiRequest(`/v1/cita/${idCita}/cancelacion`, {
				method: "POST",
				token,
				body: { curp, origen: "DOCTOR" },
			});
			return { error: !res.ok, mensaje: res.mensaje };
		},
	}),

	/**
	 * Doctor: corrige el historial del paciente que tiene en consulta. Alergias y enfermedades reemplazan
	 * la lista completa (ids de los catálogos).
	 */
	actualizarHistorial: defineAction({
		input: z.object({
			curp: z.string().trim().length(18),
			padecimientosPrevios: z.string().trim().max(500, "Escribe a lo más 500 caracteres"),
			tipoSangre: z.string().max(3).nullable(),
			alergias: z.array(z.number().int().positive()),
			enfermedadesCronicas: z.array(z.number().int().positive()),
		}),
		handler: async ({ curp, tipoSangre, ...resto }, ctx): Promise<AtencionResponse> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return SESION_VENCIDA;
			const res = await apiRequest(`/v1/paciente/${curp}/historial-medico`, {
				method: "PATCH",
				token,
				// Sin tipo de sangre elegido no se toca el que tenga.
				body: { ...resto, ...(tipoSangre && { tipoSangre }) },
			});
			return { error: !res.ok, mensaje: res.mensaje };
		},
	}),

	/** Doctor: el estudio se realizó; los resultados se recogen a partir de fDisponible. */
	registrarRealizacion: defineAction({
		input: z.object({
			idEstudio: z.number().int().positive(),
			fDisponible: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige una fecha"),
		}),
		handler: async ({ idEstudio, fDisponible }, ctx): Promise<AtencionResponse> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return SESION_VENCIDA;
			const res = await apiRequest(`/v1/estudio/${idEstudio}/realizacion`, {
				method: "POST",
				token,
				body: { fDisponible },
			});
			return { error: !res.ok, mensaje: res.mensaje };
		},
	}),

	/** Doctor: emite la receta; la cita pasa a "Atendida". La cédula sale del token, no del cliente. */
	emitirReceta: defineAction({
		input: consulta.extend({ idCita }),
		handler: async ({ idCita, observacion, tratamientos, ...resto }, ctx): Promise<AtencionResponse> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			const cedulaProfesional = leerToken(token)?.cedulaProfesional;
			if (!token || !cedulaProfesional) return SESION_VENCIDA;

			const res = await apiRequest(`/v1/cita/${idCita}/receta`, {
				method: "POST",
				token,
				body: {
					...resto,
					cedulaProfesional,
					observacion: observacion || null,
					tratamientos: tratamientos.map((t) => ({ ...t, observacion: t.observacion || null })),
				},
			});
			return { error: !res.ok, mensaje: res.mensaje };
		},
	}),
};
