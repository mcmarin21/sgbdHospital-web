/**
 * Tipos y reglas para atender citas (recepción y doctor). Las reglas replican las del server
 * (CitaService.iniciarAtencion) solo para decidir qué botones mostrar; el server tiene la última palabra.
 */

/** CitaDelDiaResponse: lista de "Citas de hoy" de la recepción. Fechas en hora local del hospital. */
export interface CitaDelDia {
	idCita: number;
	fecha: string;
	estado: string;
	curp: string;
	nombrePaciente: string;
	cedulaProfesional: string;
	nombreDoctor: string;
	especialidad: string;
	piso: number | null;
	consultorio: number | null;
}

/** CitaPendienteResponse: agenda del doctor (pagadas o en atención, sin receta). */
export interface CitaPendiente {
	idCita: number;
	fecha: string;
	estado: string;
	curp: string;
	nombrePaciente: string;
}

export interface ElementoCatalogo {
	id: number;
	nombre: string;
	tipo: string | null;
}

/** HistorialMedicoResponse. */
export interface HistorialMedico {
	idHistorial: number | null;
	curp: string;
	nombrePaciente: string;
	fNac: string;
	edad: number;
	tipoSangre: string | null;
	alergias: ElementoCatalogo[];
	enfermedadesCronicas: ElementoCatalogo[];
	padecimientosPrevios: string | null;
	peso: number | null;
	estatura: number | null;
	fCreacion: string | null;
	fActualizacion: string | null;
}

export interface Tratamiento {
	medicamento: string;
	dosis: string;
	duracion: string;
	observacion: string | null;
}

/** RecetaResponse. */
export interface Receta {
	folio: number;
	idCita: number;
	hospital: string;
	nombrePaciente: string;
	edadPaciente: number;
	peso: number;
	estatura: number;
	nombreDoctor: string;
	cedulaProfesional: string;
	fechaConsulta: string;
	fExpedicion: string;
	diagnostico: string;
	observacion: string | null;
	tratamientos: Tratamiento[];
}

const MINUTO = 60 * 1000;
/** Se puede registrar la llegada desde 5 min antes de la cita y hasta antes de 16 min después. */
export const ANTICIPACION_LLEGADA = 5 * MINUTO;
export const TOLERANCIA_LLEGADA = 16 * MINUTO;

export type VentanaLlegada = "antes" | "abierta" | "cerrada";

/** En qué momento está la ventana para registrar la llegada de una cita pagada. */
export function ventanaLlegada(fecha: string, ahora = new Date()): VentanaLlegada {
	const inicio = new Date(fecha).getTime();
	const t = ahora.getTime();
	if (t < inicio - ANTICIPACION_LLEGADA) return "antes";
	if (t < inicio + TOLERANCIA_LLEGADA) return "abierta";
	return "cerrada";
}

/** "2026-12-07" en hora local, para los parámetros `fecha` del server. */
export function fechaIso(d: Date): string {
	const p = (n: number) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Valida un "YYYY-MM-DD" que llega por la URL. */
export function esFechaIso(v: string | null | undefined): v is string {
	return !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(`${v}T00:00:00`).getTime());
}
