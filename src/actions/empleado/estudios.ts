import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE } from "@/lib/api";

export const estudios = {
	/** Recepción: entrega los resultados de un estudio listo, dentro de su periodo para recogerlos. */
	entregar: defineAction({
		input: z.object({ idEstudio: z.number().int().positive() }),
		handler: async ({ idEstudio }, ctx): Promise<{ error: boolean; mensaje: string }> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
			const res = await apiRequest(`/v1/estudio/${idEstudio}/entrega`, { method: "POST", token });
			return { error: !res.ok, mensaje: res.mensaje };
		},
	}),
};
