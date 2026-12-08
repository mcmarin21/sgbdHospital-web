import { defineAction, type ActionAPIContext } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE, curpDelToken } from "@/lib/api";
import type { Padecimiento } from "@/lib/perfil";

interface PerfilResponse<T = undefined> {
	error: boolean;
	mensaje: string;
	data?: T;
	/** Código HTTP del server (0 si no hubo llamada). */
	status?: number;
}

const SESION_VENCIDA = { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." } as const;

/** Llama al server sobre el paciente de la sesión: la CURP sale del token, nunca del cliente. */
async function sobrePaciente<T>(
	ctx: ActionAPIContext,
	ruta: string,
	opciones: { method: string; body?: unknown },
): Promise<PerfilResponse<T>> {
	const token = ctx.cookies.get(AUTH_COOKIE)?.value;
	const curp = curpDelToken(token);
	if (!token || !curp) return SESION_VENCIDA;

	const res = await apiRequest<T>(`/v1/paciente/${curp}${ruta}`, { ...opciones, token });
	return { error: !res.ok, mensaje: res.mensaje, data: res.data, status: res.status };
}

const tipoPadecimiento = z.enum(["alergia", "enfermedad-cronica"]);

export const perfil = {
	/** Solo se mandan los campos que cambiaron; el server deja igual lo que no llega. */
	actualizar: defineAction({
		input: z.object({
			correo: z.string().optional(),
			telefono: z.string().optional(),
			tipoSangre: z.string().optional(),
			direccion: z
				.object({
					codigoP: z.string(),
					calle: z.string(),
					numExt: z.string(),
					numInt: z.string().optional(),
					localidad: z.string(),
					municipio: z.string(),
					entidadFed: z.string(),
				})
				.optional(),
		}),
		handler: (input, ctx) => sobrePaciente(ctx, "", { method: "PATCH", body: input }),
	}),
	/** Regresa la lista actualizada de ese tipo de padecimiento. */
	agregarPadecimiento: defineAction({
		input: z.object({
			tipo: tipoPadecimiento,
			nombre: z.string().trim().min(1).max(30),
			/** Tipo del catálogo; el server solo lo usa si el nombre es nuevo (si no, conserva el suyo). */
			tipoCatalogo: z.string().trim().max(30).optional(),
		}),
		handler: ({ tipo, nombre, tipoCatalogo }, ctx) =>
			sobrePaciente<Padecimiento[]>(ctx, `/${tipo}`, {
				method: "POST",
				body: { nombre, ...(tipoCatalogo ? { tipo: tipoCatalogo } : {}) },
			}),
	}),
	quitarPadecimiento: defineAction({
		input: z.object({ tipo: tipoPadecimiento, id: z.number().int().positive() }),
		handler: ({ tipo, id }, ctx) =>
			sobrePaciente(ctx, `/${tipo}/${id}`, { method: "DELETE" }),
	}),
	cambiarContrasena: defineAction({
		input: z.object({
			contrasenaActual: z.string().min(1),
			contrasenaNueva: z.string().min(1),
		}),
		handler: (input, ctx) =>
			sobrePaciente(ctx, "/contrasena", { method: "POST", body: input }),
	}),
	/** Si la baja procede, cierra la sesión. */
	darDeBaja: defineAction({
		input: z.object({ contrasena: z.string().min(1) }),
		handler: async (input, ctx) => {
			const res = await sobrePaciente(ctx, "/baja", { method: "POST", body: input });
			// El server responde a la contraseña mala con su mensaje de login ("CURP o contraseña incorrectos");
			// un 401 por token vencido trae otro mensaje y se deja igual.
			if (res.status === 401 && /contraseña incorrectos/i.test(res.mensaje)) {
				return { error: true, mensaje: "La contraseña no es correcta." };
			}
			if (!res.error) {
				ctx.cookies.delete(AUTH_COOKIE, { path: "/" });
				ctx.cookies.delete("curp", { path: "/" });
			}
			return { error: res.error, mensaje: res.mensaje };
		},
	}),
};
