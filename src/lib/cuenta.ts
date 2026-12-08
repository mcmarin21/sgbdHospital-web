/** "Mi cuenta" de los empleados: sus datos y las solicitudes de cambio de datos sensibles. */

/** EmpleadoResponse del empleado en sesión. */
export interface MiEmpleado {
	numeroEmpleado: number;
	nombreCompleto: string;
	curp: string;
	fNac: string;
	fContratacion: string;
	perfil: string;
	turno: string | null;
	activo: boolean;
	cedulaProfesional: string | null;
	especialidad: string | null;
	piso: number | null;
	consultorio: number | null;
	ventanilla: number | null;
}

/** SolicitudCambioResponse; estado: "Pendiente", "Aprobada" o "Rechazada". */
export interface SolicitudCambio {
	idSolicitud: number;
	campo: string;
	valorNuevo: string;
	estado: string;
	fSolicitud: string;
	resolvio: number | null;
	fResolucion: string | null;
}

/** Nombre legible de cada campo que guarda el server. */
export const CAMPOS: Record<string, string> = {
	nombre: "Nombre",
	ape_pat: "Apellido paterno",
	ape_mat: "Apellido materno",
	curp: "CURP",
	f_nac: "Fecha de nacimiento",
	cedula: "Cédula profesional",
	especialidad: "Especialidad",
	consultorio: "Consultorio",
	ventanilla: "Ventanilla",
};
