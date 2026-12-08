import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE } from "@/lib/api";

const texto = z.string().trim().max(50).optional().transform((v) => v || undefined);

export const cuenta = {
	/**
	 * Doctor o recepcionista: pide cambiar datos sensibles; cada dato con valor genera una solicitud que aprueba
	 * la administración. Los vacíos no se mandan.
	 */
	solicitarCambio: defineAction({
		input: z.object({
			nombre: texto,
			apePat: texto,
			apeMat: texto,
			curp: z
				.string()
				.trim()
				.toUpperCase()
				.optional()
				.transform((v) => v || undefined)
				.pipe(z.string().regex(/^[A-Z0-9]{18}$/, "La CURP tiene 18 caracteres").optional()),
			fNac: z
				.string()
				.optional()
				.transform((v) => v || undefined)
				.pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()),
			ventanilla: z.number().int().positive().max(99).optional(),
			cedulaProfesional: z
				.string()
				.trim()
				.optional()
				.transform((v) => v || undefined)
				.pipe(z.string().regex(/^\d{7,8}$/, "La cédula tiene 7 u 8 dígitos").optional()),
			idEspecialidad: z.number().int().positive().optional(),
			idConsultorio: z.number().int().positive().optional(),
			turno: z.enum(["MATUTINO", "VESPERTINO"]).optional(),
		}),
		handler: async (input, ctx): Promise<{ error: boolean; mensaje: string }> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
			if (!Object.values(input).some((v) => v !== undefined)) {
				return { error: true, mensaje: "Indica al menos un dato a cambiar." };
			}
			const res = await apiRequest("/v1/empleado/solicitud-cambio", { method: "POST", token, body: input });
			return { error: !res.ok, mensaje: res.mensaje };
		},
	}),
};
