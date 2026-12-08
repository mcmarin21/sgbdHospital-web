import { z } from "astro/zod";

/** RF 1.2.8: el empleado entra con su número de empleado y contraseña. */
export const loginEmpleado = z.object({
	numeroEmpleado: z.coerce
		.number("Ingresa tu número de empleado")
		.int("Debe ser un número entero")
		.positive("Ingresa tu número de empleado"),
	contrasena: z.string().trim().nonempty("Ingresa tu contraseña"),
});

export type LoginEmpleado = z.infer<typeof loginEmpleado>;
