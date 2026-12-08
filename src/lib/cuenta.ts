/** "Mi cuenta" de los empleados: sus datos y las solicitudes de cambio de datos sensibles. */
import { format } from "date-fns";
import { es } from "date-fns/locale";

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
	turno: "Turno",
};

/**
 * Valor nuevo de una solicitud en forma legible: fechas con formato, y especialidad o consultorio por su nombre
 * (el server guarda el id).
 */
export function valorSolicitud(
	campo: string,
	valor: string,
	especialidades: { id: number; nombre: string }[],
	consultorios: { id: number; texto: string }[],
): string {
	if (campo === "f_nac") return format(new Date(`${valor}T00:00:00`), "d 'de' MMMM 'de' yyyy", { locale: es });
	if (campo === "turno") return valor === "M" ? "Matutino" : valor === "V" ? "Vespertino" : valor;
	if (campo === "especialidad") return especialidades.find((e) => String(e.id) === valor)?.nombre ?? valor;
	if (campo === "consultorio") return consultorios.find((c) => String(c.id) === valor)?.texto ?? valor;
	return valor;
}
