import { z } from "astro/zod";
import { registroPaciente } from "@/schemas/account/RegistroPaciente";

/** Correo y teléfono, con las mismas reglas que el registro. */
export const contactoPaciente = registroPaciente.pick({
	correo: true,
	telefono: true,
});
export type ContactoPaciente = z.infer<typeof contactoPaciente>;

const requerido = (max: number) =>
	z.string().trim().nonempty("El campo no debe de estar vacío").max(max, `El máximo son ${max} caracteres`);

/**
 * Dirección con las reglas del server (DireccionRequest). No se usa el esquema Direccion del registro
 * porque rechaza puntos y abreviaturas ("Av.", "Calz.") que ya existen en direcciones guardadas.
 */
export const direccionPaciente = z.object({
	codigoP: z.string().trim().regex(/^\d{5}$/, "Debe tener 5 dígitos"),
	calle: requerido(40),
	numExt: requerido(4),
	numInt: z.string().trim().max(4, "El máximo son 4 caracteres"),
	localidad: requerido(30),
	municipio: requerido(20),
	entidadFed: requerido(20),
});
export type DireccionForm = z.infer<typeof direccionPaciente>;

export const cambioContrasena = z
	.object({
		contrasenaActual: z.string().nonempty("Ingresa tu contraseña actual"),
		contrasenaNueva: registroPaciente.shape.contrasena,
		confirmacion: z.string(),
	})
	.refine((v) => v.contrasenaNueva === v.confirmacion, {
		message: "Las contraseñas no coinciden",
		path: ["confirmacion"],
	});
export type CambioContrasena = z.infer<typeof cambioContrasena>;
