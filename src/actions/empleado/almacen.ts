import { defineAction, type ActionAPIContext } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE } from "@/lib/api";

interface AlmacenResponse {
	error: boolean;
	mensaje: string;
}

const id = z.number().int().positive();
const precio = z.number().positive("El precio debe ser mayor a cero").max(9999.99).multipleOf(0.01, "Usa a lo más dos decimales");
const nombre = z.string().trim().min(1, "Escribe el nombre").max(50);
const fabricante = z.string().trim().min(1, "Escribe el fabricante").max(30);

/** Manda la petición con el token de la sesión y regresa solo error y mensaje. */
async function enviar(ctx: ActionAPIContext, path: string, body?: unknown): Promise<AlmacenResponse> {
	const token = ctx.cookies.get(AUTH_COOKIE)?.value;
	if (!token) return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
	const res = await apiRequest(path, { method: "POST", token, body });
	return { error: !res.ok, mensaje: res.mensaje };
}

export const almacen = {
	altaProducto: defineAction({
		input: z.object({ nombre, idTipoProducto: id, precio, fabricante }),
		handler: (input, ctx) => enviar(ctx, "/v1/almacen/producto", input),
	}),

	actualizarProducto: defineAction({
		input: z.object({ claveProducto: id, nombre, precio, fabricante }),
		handler: async ({ claveProducto, ...cambios }, ctx): Promise<AlmacenResponse> => {
			const token = ctx.cookies.get(AUTH_COOKIE)?.value;
			if (!token) return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
			const res = await apiRequest(`/v1/almacen/producto/${claveProducto}`, {
				method: "PATCH",
				token,
				body: cambios,
			});
			return { error: !res.ok, mensaje: res.mensaje };
		},
	}),

	/** Solo con 15 piezas o menos y sin otra solicitud pendiente (lo valida el server). */
	pedirSurtido: defineAction({
		input: z.object({ claveProducto: id, cantidad: z.number().int().positive().max(10000) }),
		handler: ({ claveProducto, cantidad }, ctx) =>
			enviar(ctx, `/v1/almacen/producto/${claveProducto}/surtido`, { cantidad }),
	}),

	/** Registra lo surtido ya verificado: la cantidad solicitada, con su lote y caducidad. */
	recibirSurtido: defineAction({
		input: z.object({
			idSolicitud: id,
			lote: z.string().trim().min(1, "Escribe el lote").max(30),
			fCaducidad: z
				.string()
				.regex(/^\d{4}-\d{2}-\d{2}$/)
				.nullable(),
			cantidad: z.number().int().positive(),
		}),
		handler: ({ idSolicitud, ...recepcion }, ctx) =>
			enviar(ctx, `/v1/almacen/surtido/${idSolicitud}/recepcion`, recepcion),
	}),

	cancelarSurtido: defineAction({
		input: z.object({ idSolicitud: id }),
		handler: ({ idSolicitud }, ctx) => enviar(ctx, `/v1/almacen/surtido/${idSolicitud}/cancelacion`),
	}),

	/** Baja de piezas de un lote; por caducidad solo si el lote ya caducó. */
	bajaLote: defineAction({
		input: z.object({
			idLote: id,
			cantidad: z.number().int().positive(),
			motivo: z.enum(["ANOMALIA", "CADUCIDAD"]),
		}),
		handler: ({ idLote, ...baja }, ctx) => enviar(ctx, `/v1/almacen/lote/${idLote}/baja`, baja),
	}),
};
