/** Tipos de los endpoints de disponibilidad del server (DisponibilidadController). */

export interface Especialidad {
	idEspecialidad: number;
	nombre: string;
	precio: number;
}

export interface DoctorDisponible {
	cedulaProfesional: string;
	nombreCompleto: string;
	idEspecialidad: number;
	especialidad: string;
	precio: number;
	piso: number | null;
	consultorio: number | null;
}

/** Un horario libre; `inicio` es lo que se manda al agendar ("2026-12-10T09:00:00"). */
export interface Horario {
	inicio: string;
	fin: string;
}

/** Respuesta común de las acciones de agenda. */
export interface AgendaResponse<T> {
	error: boolean;
	mensaje: string;
	data?: T;
}
