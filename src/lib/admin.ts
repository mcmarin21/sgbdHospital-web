/** Tipos y utilidades de la sección de administración. */
import { format, subMonths } from "date-fns";
import type { CitaCancelada } from "@/lib/doctores";

/** EmpleadoResponse; los datos de doctor o recepcionista son null si no aplican. */
export interface Empleado {
	numeroEmpleado: number;
	nombreCompleto: string;
	curp: string;
	fNac: string;
	fContratacion: string;
	/** "Doctor", "Recepcionista" o "Administrador". */
	perfil: string;
	/** "Matutino", "Vespertino" o null si no tiene turno. */
	turno: string | null;
	activo: boolean;
	cedulaProfesional: string | null;
	especialidad: string | null;
	piso: number | null;
	consultorio: number | null;
	ventanilla: number | null;
}

/** EmpleadoAccionResponse: resultado de la baja o del cambio de turno. */
export interface AccionEmpleado {
	empleado: Empleado | null;
	citasCanceladas: CitaCancelada[];
}

export const PERFILES_EMPLEADO = ["Doctor", "Recepcionista", "Administrador"] as const;

/** Valores que espera el server (enum Turno) y su nombre. */
export const TURNOS = [
	{ valor: "MATUTINO", texto: "Matutino (7:00 a 15:00)" },
	{ valor: "VESPERTINO", texto: "Vespertino (15:00 a 22:00)" },
] as const;
export type Turno = (typeof TURNOS)[number]["valor"];

export interface Opcion {
	id: number;
	texto: string;
}

/** SolicitudCambioResponse visto por la administración. */
export interface SolicitudCambioAdmin {
	idSolicitud: number;
	numeroEmpleado: number;
	nombreEmpleado: string;
	campo: string;
	valorNuevo: string;
	/** "Pendiente", "Aprobada" o "Rechazada". */
	estado: string;
	fSolicitud: string;
	/** Número del administrador que la resolvió. */
	resolvio: number | null;
	fResolucion: string | null;
}

/** VacacionesResponse visto por la administración. */
export interface VacacionesAdmin {
	idSolicitud: number;
	numeroEmpleado: number;
	nombreEmpleado: string;
	fInicio: string;
	fFin: string;
	estado: string;
}

export const COLOR_ESTADO: Record<string, string> = {
	Pendiente: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
	Aprobada: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
	Rechazada: "bg-muted text-muted-foreground",
};

/**
 * Motivos de baja que puede registrar la administración (ids de motivo_baja en Llenado.sql); los otros dos los
 * registra el sistema (5 citas sin pagar) o el propio paciente (baja voluntaria).
 */
export const MOTIVOS_BAJA_ADMIN = [
	{ id: 2, texto: "Situación legal" },
	{ id: 3, texto: "Fallecimiento" },
] as const;

/** BitacoraEstatusCitaResponse: cambio de estatus de una cita. */
export interface MovimientoEstatus {
	idBitacora: number;
	idCita: number;
	fechaMovimiento: string;
	estatus: string;
	estatusAnterior: string | null;
	fechaCita: string;
	especialidad: string;
	costo: number;
	politicaCancelacion: string | null;
	montoDevuelto: number | null;
	idUsuario: number | null;
	realizadoPor: string | null;
}

/** Estatus de cita (tabla estado_cita). */
export const ESTATUS_CITA = [
	"Pago pendiente",
	"Pagada",
	"Cancelada por falta de pago",
	"Cancelada sin pago",
	"Cancelada por paciente",
	"Cancelada Doctor",
	"En atención",
	"Atendida",
	"No acudió",
] as const;

/** Rango "desde/hasta" de los filtros (yyyy-MM-dd); por omisión, el último mes hasta hoy. */
export function rangoFechas(params: URLSearchParams, meses = 1): { desde: string; hasta: string } {
	const FECHA = /^\d{4}-\d{2}-\d{2}$/;
	const leer = (k: string) => (FECHA.test(params.get(k) ?? "") ? (params.get(k) as string) : "");
	const hasta = leer("hasta") || format(new Date(), "yyyy-MM-dd");
	const desde = leer("desde") || format(subMonths(new Date(`${hasta}T00:00:00`), meses), "yyyy-MM-dd");
	return { desde, hasta };
}

export const claseFiltro =
	"h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";
