/**
 * Tipos y reglas de las citas del paciente. Las reglas replican las del server
 * (CitaService) solo para decidir qué botones mostrar; el server siempre tiene la última palabra.
 */

/** Forma de CitaPacienteResponse. Las fechas llegan como "2026-12-07T10:20:00" (hora local del hospital). */
export interface CitaPaciente {
	idCita: number;
	fecha: string;
	fAgendada: string;
	estado: string;
	cedulaProfesional: string;
	nombreDoctor: string;
	especialidad: string;
	piso: number | null;
	consultorio: number | null;
	idLineaPago: number | null;
	importe: number | null;
	estadoPago: string | null;
	fVencimiento: string | null;
	fPago: string | null;
	montoReembolsado: number | null;
}

export const ESTADO = {
	PAGO_PENDIENTE: "Pago pendiente",
	PAGADA: "Pagada",
	EN_ATENCION: "En atención",
	ATENDIDA: "Atendida",
	NO_ACUDIO: "No acudió",
} as const;

const HORA = 60 * 60 * 1000;

export function puedePagar(cita: CitaPaciente, ahora = new Date()): boolean {
	return (
		cita.estado === ESTADO.PAGO_PENDIENTE &&
		cita.fVencimiento !== null &&
		ahora < new Date(cita.fVencimiento)
	);
}

export function puedeCancelar(cita: CitaPaciente, ahora = new Date()): boolean {
	return (
		(cita.estado === ESTADO.PAGO_PENDIENTE || cita.estado === ESTADO.PAGADA) &&
		ahora < new Date(cita.fecha)
	);
}

/** Reembolso al cancelar ahora: 100 % con 48 h o más, 50 % entre 24 y 48 h, nada con menos o si no está pagada. */
export function porcentajeReembolso(
	cita: CitaPaciente,
	ahora = new Date(),
): 0 | 50 | 100 {
	if (cita.estado !== ESTADO.PAGADA) return 0;
	const anticipacion = new Date(cita.fecha).getTime() - ahora.getTime();
	if (anticipacion >= 48 * HORA) return 100;
	if (anticipacion >= 24 * HORA) return 50;
	return 0;
}

export function formatoMoneda(valor: number | null | undefined): string {
	if (valor === null || valor === undefined) return "—";
	return valor.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
}
