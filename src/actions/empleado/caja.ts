import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE } from "@/lib/api";
import type { Cliente, Tique } from "@/lib/caja";

interface CajaResponse<T> {
	error: boolean;
	mensaje: string;
	data?: T;
}

const SESION_VENCIDA = { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." } as const;
const curp = z.string().trim().toUpperCase().regex(/^[A-Z0-9]{18}$/, "La CURP tiene 18 caracteres");
const opcional = (max: number) =>
	z.string().trim().max(max).optional().transform((v) => v || null);

export const caja = {
	/** Datos de una persona por su CURP: de su registro de paciente o de su última compra. */
	cliente: defineAction({
		input: z.object({ curp }),
		handler: async (input, ctx): Promise<CajaResponse<Cliente>> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return SESION_VENCIDA;
			const res = await apiRequest<Cliente>(`/v1/caja/cliente/${input.curp}`, { token });
			return { error: !res.ok, mensaje: res.mensaje, data: res.data };
		},
	}),

	/** Cobra los conceptos y devuelve el tique. Los precios los pone el server. */
	cobrar: defineAction({
		input: z.object({
			cliente: z
				.object({
					curp: curp.optional().or(z.literal("").transform(() => undefined)),
					nombre: opcional(50),
					apePat: opcional(50),
					apeMat: opcional(50),
					telefono: opcional(15),
					correo: opcional(100),
				})
				.optional(),
			conceptos: z
				.array(
					z.object({
						claveProducto: z.number().int().positive().optional(),
						idServicio: z.number().int().positive().optional(),
						cantidad: z.number().int().positive().max(999),
					}),
				)
				.min(1, "Agrega al menos un concepto"),
		}),
		handler: async ({ cliente, conceptos }, ctx): Promise<CajaResponse<Tique>> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return SESION_VENCIDA;
			// Sin ningún dato del cliente no se manda el objeto.
			const conDatos = cliente && Object.values(cliente).some(Boolean) ? cliente : undefined;
			const res = await apiRequest<Tique>("/v1/caja/venta", {
				method: "POST",
				token,
				body: { cliente: conDatos ? { ...conDatos, curp: conDatos.curp ?? null } : null, conceptos },
			});
			return { error: !res.ok, mensaje: res.mensaje, data: res.data };
		},
	}),
};
