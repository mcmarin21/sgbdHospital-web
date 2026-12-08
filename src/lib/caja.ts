/** Tipos de la caja de recepción (respuestas del server) y formato de importes. */

/** ServicioCajaResponse: curaciones, inyecciones y estudios. */
export interface ServicioCaja {
	idServicio: number;
	nombre: string;
	/** "Curación", "Inyección" o "Estudio". */
	tipo: string;
	precio: number;
}

/** ProductoInventarioResponse (solo lo que usa la caja). */
export interface ProductoCaja {
	claveProducto: number;
	nombre: string;
	/** "Medicamento", "Insumo" o "Vacuna". */
	tipoProducto: string;
	precio: number;
	existencias: number;
}

/** VacunaCajaResponse: costoTotal ya incluye la aplicación. */
export interface VacunaCaja {
	claveProducto: number;
	nombre: string;
	precio: number;
	costoAplicacion: number;
	costoTotal: number;
	/** Dosis sin caducar. */
	disponibles: number;
}

/** ClienteResponse: datos de una persona por su CURP. */
export interface Cliente {
	curp: string;
	nombre: string;
	apePat: string;
	apeMat: string | null;
	telefono: string;
	correo: string | null;
	pacienteRegistrado: boolean;
}

/** TiqueResumenResponse. */
export interface TiqueResumen {
	folio: number;
	fecha: string;
	recepcionista: string;
	ventanilla: number | null;
	conceptos: number;
	total: number;
}

/** TiqueResponse. */
export interface Tique {
	folio: number;
	fecha: string;
	recepcionista: string;
	ventanilla: number | null;
	cliente: {
		nombre: string | null;
		apePat: string | null;
		apeMat: string | null;
		telefono: string | null;
		curp: string | null;
	} | null;
	conceptos: {
		tipo: string;
		clave: number;
		concepto: string;
		cantidad: number;
		precioUnitario: number;
		importe: number;
	}[];
	total: number;
}

const formato = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

/** 1234.5 → "$1,234.50". */
export const pesos = (n: number) => formato.format(n);
