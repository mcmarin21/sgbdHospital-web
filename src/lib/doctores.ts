/** Tipos de lo que consulta la recepción sobre los doctores y sus emergencias (respuestas del server). */
import { format } from "date-fns";

/** EmpleadoResponse de un doctor (solo lo que se muestra). */
export interface Doctor {
	numeroEmpleado: number;
	nombreCompleto: string;
	/** "Matutino" o "Vespertino". */
	turno: string | null;
	activo: boolean;
	cedulaProfesional: string;
	especialidad: string;
	piso: number | null;
	consultorio: number | null;
}

/** CitaCanceladaResponse: cita que quedó "Cancelada Doctor" al aprobar la emergencia. */
export interface CitaCancelada {
	idCita: number;
	fecha: string;
	curp: string;
	nombrePaciente: string;
	especialidad: string;
	/** null si la cita no estaba pagada. */
	montoReembolsado: number | null;
}

/** EmergenciaResponse. */
export interface Emergencia {
	idSolicitud: number;
	numeroEmpleado: number;
	nombreDoctor: string;
	/** Día de la emergencia, "YYYY-MM-DD". */
	fecha: string;
	motivo: string;
	/** "Pendiente", "Aprobada" o "Rechazada". */
	estado: string;
	fSolicitud: string;
	/** Número de empleado de quien la resolvió. */
	resolvio: number | null;
	fResolucion: string | null;
	/** Solo viene en la respuesta de la aprobación. */
	citasCanceladas: CitaCancelada[] | null;
}

/** Una emergencia solo puede aprobarse el mismo día; las de días anteriores solo se rechazan. */
export function esDeHoy(fecha: string, hoy = new Date()): boolean {
	return fecha === format(hoy, "yyyy-MM-dd");
}

/** VacacionesResponse; estado: "Pendiente", "Aprobada" o "Rechazada". */
export interface Vacaciones {
	idSolicitud: number;
	fInicio: string;
	fFin: string;
	estado: string;
}

/** BitacoraHistorialCitaResponse: movimiento del historial de citas de un paciente. */
export interface MovimientoCita {
	idBitacora: number;
	idCita: number;
	fechaMovimiento: string;
	fechaCita: string;
	horaCita: string;
	curp: string;
	nombrePaciente: string;
	idReceta: number | null;
	cedulaProfesional: string;
	nombreDoctor: string;
	estatus: string;
	especialidad: string;
	piso: number | null;
	consultorio: number | null;
	realizadoPor: string | null;
}
