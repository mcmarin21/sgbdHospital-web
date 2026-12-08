/** Tipos del perfil del paciente (PacienteResponse del server). */

export interface Padecimiento {
	id: number;
	nombre: string;
	tipo: string | null;
}

export interface DireccionPaciente {
	codigoP: string;
	calle: string;
	numExt: string;
	numInt: string | null;
	localidad: string;
	municipio: string;
	entidadFed: string;
}

export interface PerfilPaciente {
	curp: string;
	nombre: string;
	apePat: string;
	apeMat: string;
	correo: string;
	telefono: string;
	fNac: string;
	tutor: string | null;
	tipoSangre: string | null;
	direccion: DireccionPaciente | null;
	alergias: Padecimiento[];
	enfermedadesCronicas: Padecimiento[];
	/** Menor de edad: correo y teléfono son del tutor. */
	contactoDelTutor: boolean;
	/** Cumplió 18 años y debe cambiar correo y teléfono antes de agendar. */
	actualizacionPendiente: boolean;
}

/** Ruta del server para cada tipo de padecimiento. */
export type TipoPadecimiento = "alergia" | "enfermedad-cronica";

/** Los teléfonos guardados sin lada (10 dígitos) se muestran como números de México. */
export function telefonoE164(telefono: string): string {
	if (telefono.startsWith("+")) return telefono;
	return /^\d{10}$/.test(telefono) ? `+52${telefono}` : `+${telefono}`;
}
