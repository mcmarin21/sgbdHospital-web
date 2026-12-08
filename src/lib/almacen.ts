/** Tipos del almacén de recepción (respuestas del server). */

/** Tipos de producto del catálogo (ids de dbo.tipo_producto). */
export const TIPOS_PRODUCTO = [
	{ id: 1, nombre: "Medicamento" },
	{ id: 2, nombre: "Insumo" },
	{ id: 3, nombre: "Vacuna" },
] as const;

/** Con 15 piezas o menos se puede pedir surtido. */
export const LIMITE_SURTIDO = 15;

/** ProductoInventarioResponse. */
export interface Producto {
	claveProducto: number;
	nombre: string;
	tipoProducto: string;
	precio: number;
	fabricante: string;
	existencias: number;
	alertaSurtido: boolean;
	idSolicitudPendiente: number | null;
	cantidadSolicitada: number | null;
	piezasCaducadas: number;
}

/** LoteResponse. */
export interface Lote {
	idLote: number;
	claveProducto: number;
	producto: string;
	lote: string;
	fCaducidad: string | null;
	caducado: boolean;
	existencias: number;
	fRecepcion: string;
}

/** SurtidoResponse; estado: "Pendiente", "Recibida" o "Cancelada". */
export interface Surtido {
	idSolicitud: number;
	claveProducto: number;
	producto: string;
	cantidad: number;
	estado: string;
	fSolicitud: string;
	solicitadoPor: string;
	fRecepcion: string | null;
	recibidoPor: string | null;
	lote: string | null;
}

/** BajaProductoResponse; tipo: anomalía, caducidad o venta. */
export interface Baja {
	idBaja: number;
	fBaja: string;
	tipo: string;
	claveProducto: number;
	producto: string;
	idLote: number;
	lote: string;
	cantidad: number;
	usuario: string;
}

/** Los medicamentos y las vacunas siempre traen caducidad; los insumos pueden no tenerla. */
export const pideCaducidad = (tipoProducto: string) => tipoProducto !== "Insumo";
