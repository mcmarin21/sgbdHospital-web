import { defineAction } from "astro:actions";
import { z } from "astro/zod";
import { apiRequest, AUTH_COOKIE } from "@/lib/api";
import type { AccionEmpleado } from "@/lib/admin";
import type { CitaCancelada } from "@/lib/doctores";

interface AdminResponse<T> {
	error: boolean;
	mensaje: string;
	data?: T;
}

async function llamar<T>(
	token: string | undefined,
	path: string,
	method: "POST" | "PUT" | "PATCH",
	body?: unknown,
): Promise<AdminResponse<T>> {
	if (!token) return { error: true, mensaje: "Tu sesión expiró. Inicia sesión de nuevo." };
	const res = await apiRequest<T>(path, { method, token, body });
	return { error: !res.ok, mensaje: res.mensaje, data: res.data };
}

const turno = z.enum(["MATUTINO", "VESPERTINO"]);
const numeroEmpleado = z.number().int().positive();

/** Datos comunes del alta (mismas reglas que AltaDoctorRequest / AltaRecepcionistaRequest). */
const datosAlta = {
	nombre: z.string().trim().min(1, "Escribe el nombre").max(50),
	apePat: z.string().trim().min(1, "Escribe el apellido paterno").max(50),
	apeMat: z.string().trim().min(1, "Escribe el apellido materno").max(50),
	curp: z
		.string()
		.trim()
		.toUpperCase()
		.regex(/^[A-Z0-9]{18}$/, "La CURP tiene 18 caracteres"),
	fNac: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige la fecha de nacimiento"),
	contrasena: z
		.string()
		.min(8, "La contraseña tiene de 8 a 20 caracteres")
		.max(20, "La contraseña tiene de 8 a 20 caracteres")
		.regex(/(?:\D*\d){2}/, "La contraseña lleva al menos 2 números"),
	turno,
};

export const admin = {
	/** Alta de un doctor; el consultorio debe estar libre en su turno. */
	altaDoctor: defineAction({
		input: z.object({
			...datosAlta,
			cedulaProfesional: z.string().trim().regex(/^\d{7,8}$/, "La cédula tiene 7 u 8 dígitos"),
			idEspecialidad: z.number().int().positive(),
			idConsultorio: z.number().int().positive(),
		}),
		handler: (input, ctx) =>
			llamar<{ numeroEmpleado: number }>(ctx.cookies.get(AUTH_COOKIE)?.value, "/v1/admin/doctor", "POST", input),
	}),

	/** Alta de un recepcionista; la ventanilla debe estar libre en su turno. */
	altaRecepcionista: defineAction({
		input: z.object({ ...datosAlta, ventanilla: z.number().int().positive().max(99) }),
		handler: (input, ctx) =>
			llamar<{ numeroEmpleado: number }>(
				ctx.cookies.get(AUTH_COOKIE)?.value,
				"/v1/admin/recepcionista",
				"POST",
				input,
			),
	}),

	/** Baja de un empleado; si es doctor, el server cancela sus citas pendientes y las regresa. */
	bajaEmpleado: defineAction({
		input: z.object({ numeroEmpleado }),
		handler: ({ numeroEmpleado }, ctx) =>
			llamar<AccionEmpleado>(
				ctx.cookies.get(AUTH_COOKIE)?.value,
				`/v1/admin/empleado/${numeroEmpleado}/baja`,
				"POST",
			),
	}),

	/** Cambio de turno; las citas del doctor fuera del nuevo turno se cancelan y se regresan. */
	cambiarTurno: defineAction({
		input: z.object({ numeroEmpleado, turno }),
		handler: ({ numeroEmpleado, turno }, ctx) =>
			llamar<AccionEmpleado>(
				ctx.cookies.get(AUTH_COOKIE)?.value,
				`/v1/admin/empleado/${numeroEmpleado}/turno`,
				"PUT",
				{ turno },
			),
	}),

	/**
	 * Aprueba o rechaza un cambio de datos; al aprobar el server vuelve a revisar los conflictos. Si es un cambio de
	 * turno de un doctor, regresa las citas que se cancelaron.
	 */
	resolverCambio: defineAction({
		input: z.object({ idSolicitud: z.number().int().positive(), aprobar: z.boolean() }),
		handler: ({ idSolicitud, aprobar }, ctx) =>
			llamar<{ citasCanceladas: CitaCancelada[] }>(
				ctx.cookies.get(AUTH_COOKIE)?.value,
				`/v1/admin/solicitud-cambio/${idSolicitud}/resolucion`,
				"POST",
				{ aprobar },
			),
	}),

	/** Aprueba (si el periodo no ha empezado y no hay citas) o rechaza unas vacaciones. */
	resolverVacaciones: defineAction({
		input: z.object({ idSolicitud: z.number().int().positive(), aprobar: z.boolean() }),
		handler: ({ idSolicitud, aprobar }, ctx) =>
			llamar(ctx.cookies.get(AUTH_COOKIE)?.value, `/v1/admin/vacaciones/${idSolicitud}/resolucion`, "POST", {
				aprobar,
			}),
	}),

	/** Corrige datos de identidad de un paciente; solo se mandan los que cambian. */
	corregirPaciente: defineAction({
		input: z.object({
			curpActual: z.string().regex(/^[A-Z0-9]{18}$/),
			curp: z
				.string()
				.trim()
				.toUpperCase()
				.regex(/^[A-Z0-9]{18}$/, "La CURP tiene 18 caracteres")
				.optional(),
			nombre: z.string().trim().min(1, "El nombre no puede quedar vacío").max(50).optional(),
			apePat: z.string().trim().min(1, "El apellido no puede quedar vacío").max(50).optional(),
			apeMat: z.string().trim().min(1, "El apellido no puede quedar vacío").max(50).optional(),
			fNac: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
		}),
		handler: ({ curpActual, ...cambios }, ctx) =>
			llamar<{ curp: string }>(ctx.cookies.get(AUTH_COOKIE)?.value, `/v1/admin/paciente/${curpActual}`, "PATCH", cambios),
	}),

	/** Baja administrativa (situación legal o fallecimiento); el server cancela sus citas pendientes. */
	bajaPaciente: defineAction({
		input: z.object({ curp: z.string().regex(/^[A-Z0-9]{18}$/), idMotivoBaja: z.number().int().positive() }),
		handler: ({ curp, idMotivoBaja }, ctx) =>
			llamar(ctx.cookies.get(AUTH_COOKIE)?.value, `/v1/admin/paciente/${curp}/baja`, "POST", { idMotivoBaja }),
	}),
};
