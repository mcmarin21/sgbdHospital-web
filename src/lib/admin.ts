/** Tipos y utilidades de la sección de administración. */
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
