import { z } from "astro/zod";

const texto = (max: number, vacio = "El campo no debe de estar vacío") =>
	z.string().trim().nonempty(vacio).max(max, `El máximo son ${max} caracteres`);
const opcional = (max: number) => z.string().trim().max(max, `El máximo son ${max} caracteres`);

/** Hasta 3 enteros y 2 decimales, mayor que 0 (DECIMAL(5,2) en la BD). */
const medida = (unidad: string) =>
	z
		.number({ error: `Indica ${unidad}` })
		.gt(0, "Debe ser mayor que 0")
		.lt(1000, "Máximo 999.99")
		.refine((n) => Math.abs(Math.round(n * 100) - n * 100) < 1e-6, "Máximo 2 decimales");

export const tratamiento = z.object({
	medicamento: texto(50),
	dosis: texto(60),
	duracion: texto(30),
	observacion: opcional(250),
});

/** Lo que llena el doctor; la cédula sale de su sesión. Reglas de RecetaRequest del server. */
export const consulta = z.object({
	peso: medida("el peso"),
	estatura: medida("la estatura"),
	diagnostico: texto(250),
	observacion: opcional(250),
	tratamientos: z.array(tratamiento),
});
export type Consulta = z.infer<typeof consulta>;
export type TratamientoForm = z.infer<typeof tratamiento>;
