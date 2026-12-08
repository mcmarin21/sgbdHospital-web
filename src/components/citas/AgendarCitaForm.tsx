import { useEffect, useMemo, useState } from "react";
import { actions } from "astro:actions";
import { format } from "date-fns";
import { es as esFechas } from "date-fns/locale";
import { es } from "react-day-picker/locale";
import { toast } from "sonner";
import {
	IconAlertCircle,
	IconBuilding,
	IconCalendarPlus,
	IconLoader2,
} from "@tabler/icons-react";

import { Calendar } from "@/components/core/ui/calendar";
import { Button, buttonVariants } from "@/components/core/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/core/ui/alert";
import { Toaster } from "@/components/core/ui/sonner";
import { formatoMoneda } from "@/lib/citas";
import type { DoctorDisponible, Especialidad, Horario } from "@/lib/agenda";

interface Props {
	especialidades: Especialidad[];
}

/** Estado de un dato que se pide al server. */
type Carga<T> = { estado: "inactivo" } | { estado: "cargando" } | { estado: "listo"; datos: T } | { estado: "error"; mensaje: string };

const SELECT =
	"h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

/** "2026-12-10" → Date local (sin desfase por zona horaria). */
function aFecha(iso: string): Date {
	const [y, m, d] = iso.split("-").map(Number);
	return new Date(y, m - 1, d);
}

/**
 * Pide datos con una acción cada vez que cambian sus dependencias. Ignora respuestas viejas
 * si el paciente cambió la selección antes de que llegaran.
 */
function useCarga<T>(
	pedir: (() => Promise<{ data?: { error: boolean; mensaje: string; data?: T }; error?: { message: string } }>) | null,
	deps: unknown[],
): [Carga<T>, () => void] {
	const [carga, setCarga] = useState<Carga<T>>({ estado: "inactivo" });
	const [intento, setIntento] = useState(0);

	useEffect(() => {
		if (!pedir) {
			setCarga({ estado: "inactivo" });
			return;
		}
		let vigente = true;
		setCarga({ estado: "cargando" });
		pedir().then(({ data, error }) => {
			if (!vigente) return;
			if (error || !data || data.error || data.data === undefined) {
				setCarga({
					estado: "error",
					mensaje: error?.message ?? data?.mensaje ?? "No se pudo consultar al servidor.",
				});
			} else {
				setCarga({ estado: "listo", datos: data.data });
			}
		});
		return () => {
			vigente = false;
		};
	}, [...deps, intento]);

	return [carga, () => setIntento((n) => n + 1)];
}

export default function AgendarCitaForm({ especialidades }: Props) {
	const [idEspecialidad, setIdEspecialidad] = useState<number | null>(null);
	const [cedula, setCedula] = useState<string | null>(null);
	const [dia, setDia] = useState<Date | undefined>();
	const [inicio, setInicio] = useState<string | null>(null);
	const [enviando, setEnviando] = useState(false);
	const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

	const diaIso = dia ? format(dia, "yyyy-MM-dd") : null;

	const [doctores] = useCarga<DoctorDisponible[]>(
		idEspecialidad ? () => actions.agenda.doctores({ idEspecialidad }) : null,
		[idEspecialidad],
	);
	const [fechas] = useCarga<string[]>(
		cedula ? () => actions.agenda.fechas({ cedulaProfesional: cedula }) : null,
		[cedula],
	);
	const [horarios, recargarHorarios] = useCarga<Horario[]>(
		cedula && diaIso
			? () => actions.agenda.horarios({ cedulaProfesional: cedula, fecha: diaIso })
			: null,
		[cedula, diaIso],
	);

	const doctor =
		doctores.estado === "listo"
			? doctores.datos.find((d) => d.cedulaProfesional === cedula)
			: undefined;

	const diasDisponibles = useMemo(
		() => new Set(fechas.estado === "listo" ? fechas.datos : []),
		[fechas],
	);
	const [primerDia, ultimoDia] = useMemo(() => {
		if (fechas.estado !== "listo" || fechas.datos.length === 0) return [undefined, undefined];
		const ordenadas = [...fechas.datos].sort();
		return [aFecha(ordenadas[0]), aFecha(ordenadas[ordenadas.length - 1])];
	}, [fechas]);

	// Cada selección limpia las que dependen de ella.
	function elegirEspecialidad(valor: string) {
		setIdEspecialidad(valor ? Number(valor) : null);
		setCedula(null);
		setDia(undefined);
		setInicio(null);
		setErrorEnvio(null);
	}
	function elegirDoctor(valor: string) {
		setCedula(valor || null);
		setDia(undefined);
		setInicio(null);
		setErrorEnvio(null);
	}
	function elegirDia(valor: Date | undefined) {
		setDia(valor);
		setInicio(null);
		setErrorEnvio(null);
	}

	async function agendar() {
		if (!cedula || !inicio) return;
		setEnviando(true);
		setErrorEnvio(null);
		const { data, error } = await actions.cita.agendar({
			cedulaProfesional: cedula,
			fecha: inicio,
		});

		if (error || !data || data.error || !data.data) {
			setEnviando(false);
			setErrorEnvio(error?.message ?? data?.mensaje ?? "No se pudo agendar la cita.");
			// El horario pudo haberse ocupado mientras tanto.
			setInicio(null);
			recargarHorarios();
			return;
		}

		toast.success(data.mensaje || "Cita agendada");
		window.location.href = `/paciente/cita/${data.data.idCita}`;
	}

	return (
		<>
			<Toaster position="top-center" richColors />
			<div className="mt-6 grid gap-6">
				{/* 1. Especialidad */}
				<div>
					<label htmlFor="especialidad" className="mb-2 block text-sm font-medium">
						Especialidad médica
					</label>
					<select
						id="especialidad"
						className={SELECT}
						value={idEspecialidad ?? ""}
						disabled={enviando}
						onChange={(e) => elegirEspecialidad(e.target.value)}
					>
						<option value="">Selecciona una especialidad</option>
						{especialidades.map((e) => (
							<option key={e.idEspecialidad} value={e.idEspecialidad}>
								{e.nombre} · {formatoMoneda(e.precio)}
							</option>
						))}
					</select>
				</div>

				{/* 2. Médico */}
				<div>
					<label htmlFor="medico" className="mb-2 block text-sm font-medium">
						Médico
					</label>
					<select
						id="medico"
						className={SELECT}
						value={cedula ?? ""}
						disabled={doctores.estado !== "listo" || doctores.datos.length === 0 || enviando}
						onChange={(e) => elegirDoctor(e.target.value)}
					>
						<option value="">
							{doctores.estado === "inactivo"
								? "Se mostrará al elegir una especialidad"
								: doctores.estado === "cargando"
									? "Cargando médicos…"
									: doctores.estado === "listo" && doctores.datos.length === 0
										? "No hay médicos disponibles en esta especialidad"
										: "Selecciona un médico"}
						</option>
						{doctores.estado === "listo" &&
							doctores.datos.map((d) => (
								<option key={d.cedulaProfesional} value={d.cedulaProfesional}>
									{d.nombreCompleto}
								</option>
							))}
					</select>
					{doctores.estado === "error" && (
						<p className="mt-2 text-xs text-destructive">{doctores.mensaje}</p>
					)}
					{doctor && (
						<p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
							<IconBuilding className="size-4" />
							{doctor.piso !== null
								? `Piso ${doctor.piso}, Consultorio ${doctor.consultorio}`
								: "Consultorio por asignar"}
							{" · "}
							{formatoMoneda(doctor.precio)}
						</p>
					)}
				</div>

				{/* 3. Día y 4. Hora */}
				<div className="grid gap-6 sm:grid-cols-[auto_1fr]">
					<div>
						<p className="mb-2 text-sm font-medium">Fecha de consulta</p>
						{!cedula ? (
							<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
								Elige un médico para ver sus días disponibles.
							</p>
						) : fechas.estado === "cargando" ? (
							<p className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
								<IconLoader2 className="size-4 animate-spin" />
								Buscando días disponibles…
							</p>
						) : fechas.estado === "error" ? (
							<p className="text-sm text-destructive">{fechas.mensaje}</p>
						) : diasDisponibles.size === 0 ? (
							<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
								Este médico no tiene días disponibles en los próximos 3 meses.
							</p>
						) : (
							<div className="w-fit rounded-lg border">
								<Calendar
									mode="single"
									locale={es}
									selected={dia}
									onSelect={elegirDia}
									defaultMonth={primerDia}
									startMonth={primerDia}
									endMonth={ultimoDia}
									disabled={(d) => enviando || !diasDisponibles.has(format(d, "yyyy-MM-dd"))}
									className="[--cell-size:--spacing(9)]"
								/>
							</div>
						)}
					</div>

					<div>
						<p className="mb-2 text-sm font-medium">Horario disponible</p>
						{!dia ? (
							<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
								{cedula ? "Elige un día en el calendario." : "Se mostrará al elegir un día."}
							</p>
						) : horarios.estado === "cargando" ? (
							<p className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
								<IconLoader2 className="size-4 animate-spin" />
								Cargando horarios…
							</p>
						) : horarios.estado === "error" ? (
							<p className="text-sm text-destructive">{horarios.mensaje}</p>
						) : horarios.estado === "listo" && horarios.datos.length === 0 ? (
							<p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
								Ya no quedan horarios este día. Elige otro.
							</p>
						) : horarios.estado === "listo" ? (
							<div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
								{horarios.datos.map((h) => (
									<Button
										key={h.inicio}
										type="button"
										variant={inicio === h.inicio ? "default" : "outline"}
										aria-pressed={inicio === h.inicio}
										disabled={enviando}
										onClick={() => {
											setInicio(h.inicio);
											setErrorEnvio(null);
										}}
									>
										{format(new Date(h.inicio), "HH:mm")}
									</Button>
								))}
							</div>
						) : null}
					</div>
				</div>

				{/* Resumen antes de confirmar */}
				{doctor && inicio && (
					<div className="rounded-lg bg-primary/5 p-4 text-sm">
						<p className="font-medium">
							{doctor.nombreCompleto} · {doctor.especialidad}
						</p>
						<p className="mt-1 text-muted-foreground first-letter:uppercase">
							{format(new Date(inicio), "EEEE d 'de' MMMM 'de' yyyy, HH:mm", {
								locale: esFechas,
							})}
							{" · "}
							{formatoMoneda(doctor.precio)}
						</p>
					</div>
				)}

				{errorEnvio && (
					<Alert variant="destructive">
						<IconAlertCircle />
						<AlertTitle>No se pudo agendar la cita</AlertTitle>
						<AlertDescription>{errorEnvio}</AlertDescription>
					</Alert>
				)}

				<div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-end">
					<a href="/paciente" className={buttonVariants({ variant: "outline", size: "lg" })}>
						Cancelar
					</a>
					<Button
						type="button"
						size="lg"
						disabled={!inicio || enviando}
						onClick={agendar}
					>
						{enviando ? (
							<IconLoader2 className="size-4 animate-spin" />
						) : (
							<IconCalendarPlus className="size-4" />
						)}
						Agendar cita
					</Button>
				</div>
			</div>
		</>
	);
}
