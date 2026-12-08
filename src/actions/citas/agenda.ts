import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest } from "@/lib/api";
import type {
	AgendaResponse,
	DoctorDisponible,
	Horario,
} from "@/lib/agenda";

const cedula = z.string().trim().min(1).max(8);

/** Los endpoints de disponibilidad son públicos: no necesitan el token. */
async function consultar<T>(path: string): Promise<AgendaResponse<T>> {
	const res = await apiRequest<T>(path);
	return { error: !res.ok, mensaje: res.mensaje, data: res.data };
}

export const agenda = {
	doctores: defineAction({
		input: z.object({ idEspecialidad: z.number().int().positive() }),
		handler: ({ idEspecialidad }) =>
			consultar<DoctorDisponible[]>(`/v1/especialidad/${idEspecialidad}/doctor`),
	}),
	/** Días con lugar ("yyyy-MM-dd"); el server ya aplica el rango de 48 h a 3 meses. */
	fechas: defineAction({
		input: z.object({ cedulaProfesional: cedula }),
		handler: ({ cedulaProfesional }) =>
			consultar<string[]>(
				`/v1/doctor/${encodeURIComponent(cedulaProfesional)}/fecha`,
			),
	}),
	horarios: defineAction({
		input: z.object({
			cedulaProfesional: cedula,
			fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
		}),
		handler: ({ cedulaProfesional, fecha }) =>
			consultar<Horario[]>(
				`/v1/doctor/${encodeURIComponent(cedulaProfesional)}/horario?fecha=${fecha}`,
			),
	}),
};
