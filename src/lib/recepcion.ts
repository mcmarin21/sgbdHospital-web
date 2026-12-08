/** Tipos de lo que consulta la recepción sobre los pacientes (respuestas del server). */

/** PacienteResumenResponse: resultado de la búsqueda. */
export interface PacienteResumen {
	curp: string;
	nombreCompleto: string;
	fNac: string;
	telefono: string;
	correo: string;
	tutor: string | null;
	/** Fecha de baja; null si sigue activo. */
	fBaja: string | null;
}

/** VacunaAplicadaResponse. */
export interface VacunaAplicada {
	idAplicacion: number;
	claveProducto: number;
	vacuna: string;
	lote: string;
	fCaducidadLote: string;
	fAplicacion: string;
	folio: number | null;
	registro: string | null;
}

/** EstudioResponse (solo lo que se muestra). */
export interface Estudio {
	idEstudio: number;
	curp: string;
	persona: string;
	pacienteRegistrado: boolean;
	telefono: string | null;
	estudio: string;
	/** "Por realizar", "Listo para recoger", "Entregado" o "Destruido". */
	estado: string;
	fSolicitud: string;
	cedulaProfesional: string | null;
	doctor: string | null;
	fRealizacion: string | null;
	fDisponible: string | null;
	fLimite: string | null;
	fEntrega: string | null;
	fDestruccion: string | null;
	folio: number | null;
}

/** Edad cumplida a hoy a partir de "YYYY-MM-DD". */
export function edad(fNac: string, hoy = new Date()): number {
	const n = new Date(`${fNac}T00:00:00`);
	let e = hoy.getFullYear() - n.getFullYear();
	const m = hoy.getMonth() - n.getMonth();
	if (m < 0 || (m === 0 && hoy.getDate() < n.getDate())) e--;
	return e;
}
