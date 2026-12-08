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

/** Todos los estatus de una cita, como los nombra el server (para filtrar). */
export const ESTATUS_CITA = [
	"Pago pendiente",
	"Pagada",
	"En atención",
	"Atendida",
	"No acudió",
	"Cancelada por falta de pago",
	"Cancelada sin pago",
	"Cancelada por paciente",
	"Cancelada Doctor",
] as const;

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

/** Clases de la pastilla de estado: el color dice en qué grupo está la cita. */
export function colorEstado(estado: string): string {
	if (estado.startsWith("Cancelada") || estado === ESTADO.NO_ACUDIO) {
		return "bg-destructive/10 text-destructive";
	}
	if (estado === ESTADO.PAGO_PENDIENTE) return "bg-amber-500/15 text-amber-700 dark:text-amber-400";
	if (estado === ESTADO.ATENDIDA) return "bg-muted text-muted-foreground";
	return "bg-primary/10 text-primary";
}
