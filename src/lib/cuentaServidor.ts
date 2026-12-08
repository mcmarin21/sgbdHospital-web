/** Consultas de "Mi cuenta" (solo en el servidor: usa el token de la sesión). */
import { apiRequest, leerToken } from "@/lib/api";
import type { MiEmpleado, SolicitudCambio } from "@/lib/cuenta";

export interface DatosCuenta {
	sesionVencida: boolean;
	yo?: MiEmpleado;
	error?: string;
	solicitudes: SolicitudCambio[];
	errorSolicitudes?: string;
	especialidades: { id: number; nombre: string }[];
	consultorios: { id: number; texto: string }[];
}

export async function cargarCuenta(token: string | undefined): Promise<DatosCuenta> {
	// El administrador no pide cambios de datos (el server solo se lo permite a doctores y recepcionistas).
	const admin = leerToken(token)?.perfil === "ADMINISTRADOR";
	const [yo, solicitudes] = await Promise.all([
		apiRequest<MiEmpleado>("/v1/empleado/yo", { token }),
		admin
			? Promise.resolve({ ok: true, status: 200, mensaje: "", data: [] as SolicitudCambio[] })
			: apiRequest<SolicitudCambio[]>("/v1/empleado/solicitud-cambio", { token }),
	]);
	const datos: DatosCuenta = {
		sesionVencida: yo.status === 401 || solicitudes.status === 401,
		yo: yo.data,
		error: yo.ok ? undefined : yo.mensaje,
		solicitudes: [...(solicitudes.data ?? [])].sort((a, b) => b.fSolicitud.localeCompare(a.fSolicitud)),
		errorSolicitudes: solicitudes.ok ? undefined : solicitudes.mensaje,
		especialidades: [],
		consultorios: [],
	};
	// Los doctores también pueden pedir cambio de especialidad y consultorio.
	if (yo.data?.perfil === "Doctor") Object.assign(datos, await cargarCatalogos(token));
	return datos;
}

/** Especialidades y consultorios, para mostrar por nombre las solicitudes que guardan el id. */
export async function cargarCatalogos(token: string | undefined) {
	const [esp, cons] = await Promise.all([
		apiRequest<{ idEspecialidad: number; nombre: string }[]>("/v1/especialidad"),
		apiRequest<{ idConsultorio: number; piso: number; numero: number }[]>("/v1/consultorio", { token }),
	]);
	return {
		especialidades: (esp.data ?? []).map((e) => ({ id: e.idEspecialidad, nombre: e.nombre })),
		consultorios: (cons.data ?? []).map((c) => ({ id: c.idConsultorio, texto: `${c.numero} (piso ${c.piso})` })),
	};
}
