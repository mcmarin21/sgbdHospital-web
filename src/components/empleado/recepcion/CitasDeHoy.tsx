import { useEffect, useMemo, useState } from "react";
import { actions } from "astro:actions";
import { toast } from "sonner";
import { format } from "date-fns";
import { IconRefresh, IconSearch, IconUserCheck } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";
import { Input } from "@/components/core/ui/input";
import { EstadoCitaPastilla } from "@/components/citas/EstadoCitaPastilla";
import { ESTADO } from "@/lib/citas";
import { ventanaLlegada, type CitaDelDia } from "@/lib/atencion";

interface Props {
	inicial: CitaDelDia[];
}

/** Sin acentos ni mayúsculas, para buscar "jose" y encontrar "José". */
const normalizar = (s: string) =>
	s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const hora = (fecha: string) => format(new Date(fecha), "HH:mm");

export default function CitasDeHoy({ inicial }: Props) {
	const [citas, setCitas] = useState(inicial);
	const [busqueda, setBusqueda] = useState("");
	const [ocupado, setOcupado] = useState<number | null>(null);
	const [refrescando, setRefrescando] = useState(false);
	// La ventana de llegada depende de la hora: se reevalúa cada 30 s.
	const [ahora, setAhora] = useState(() => new Date());
	useEffect(() => {
		const id = setInterval(() => setAhora(new Date()), 30_000);
		return () => clearInterval(id);
	}, []);

	const visibles = useMemo(() => {
		const q = normalizar(busqueda.trim());
		if (!q) return citas;
		return citas.filter((c) =>
			[c.nombrePaciente, c.curp, c.nombreDoctor].some((v) => normalizar(v).includes(q)),
		);
	}, [citas, busqueda]);

	async function refrescar() {
		setRefrescando(true);
		const { data, error } = await actions.atencion.citasDeHoy();
		setRefrescando(false);
		if (error || !data || data.error) {
			toast.error(error?.message ?? data?.mensaje ?? "No se pudo actualizar la lista.");
			return;
		}
		setCitas(data.data ?? []);
		setAhora(new Date());
	}

	async function registrarLlegada(cita: CitaDelDia) {
		setOcupado(cita.idCita);
		const { data, error } = await actions.atencion.registrarLlegada({ idCita: cita.idCita });
		setOcupado(null);
		if (error || !data || data.error) {
			toast.error(error?.message ?? data?.mensaje ?? "No se pudo registrar la llegada.");
			return;
		}
		toast.success(`Llegada de ${cita.nombrePaciente} registrada`);
		setCitas((cs) =>
			cs.map((c) => (c.idCita === cita.idCita ? { ...c, estado: ESTADO.EN_ATENCION } : c)),
		);
	}

	return (
		<section className="flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm">
			<header className="flex flex-wrap items-end justify-between gap-3">
				<div>
					<h2 className="text-lg font-semibold">Citas de hoy</h2>
					<p className="mt-1 text-sm text-muted-foreground">
						Registra la llegada del paciente desde 5 minutos antes de su cita y hasta 15 minutos
						después.
					</p>
				</div>
				<div className="flex w-full gap-2 sm:w-auto">
					<div className="relative flex-1 sm:w-72">
						<IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							className="pl-9"
							placeholder="Buscar paciente, CURP o doctor"
							aria-label="Buscar cita"
							value={busqueda}
							onChange={(e) => setBusqueda(e.target.value)}
						/>
					</div>
					<Button
						variant="outline"
						size="icon"
						onClick={refrescar}
						disabled={refrescando}
						aria-label="Actualizar lista"
						title="Actualizar lista"
					>
						<IconRefresh className={refrescando ? "animate-spin" : undefined} />
					</Button>
				</div>
			</header>

			{visibles.length === 0 ? (
				<p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
					{citas.length === 0 ? "No hay citas para hoy." : "Ninguna cita coincide con la búsqueda."}
				</p>
			) : (
				<ul className="divide-y">
					{visibles.map((c) => (
						<li key={c.idCita} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
							<span className="w-14 text-lg font-semibold tabular-nums">{hora(c.fecha)}</span>
							<div className="min-w-0 flex-1">
								<a
									href={`/empleado/recepcion/pacientes/${c.curp}`}
									className="block truncate font-medium hover:underline"
								>
									{c.nombrePaciente}
								</a>
								<p className="truncate text-xs text-muted-foreground">{c.curp}</p>
							</div>
							<div className="min-w-0 flex-1 text-sm">
								<p className="truncate">{c.nombreDoctor}</p>
								<p className="truncate text-xs text-muted-foreground">
									{c.especialidad}
									{c.consultorio != null && ` · Piso ${c.piso}, consultorio ${c.consultorio}`}
								</p>
							</div>
							<div className="flex w-full items-center justify-between gap-3 sm:w-64 sm:justify-end">
								<EstadoCitaPastilla estado={c.estado} />
								<AccionLlegada
									cita={c}
									ahora={ahora}
									ocupado={ocupado === c.idCita}
									onRegistrar={() => registrarLlegada(c)}
								/>
							</div>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}

interface AccionProps {
	cita: CitaDelDia;
	ahora: Date;
	ocupado: boolean;
	onRegistrar: () => void;
}

/** Botón de llegada solo para citas pagadas; fuera de la ventana dice por qué no se puede. */
function AccionLlegada({ cita, ahora, ocupado, onRegistrar }: AccionProps) {
	if (cita.estado !== ESTADO.PAGADA) return null;
	const ventana = ventanaLlegada(cita.fecha, ahora);
	if (ventana === "antes") {
		return <span className="text-xs text-muted-foreground">Aún es temprano</span>;
	}
	if (ventana === "cerrada") {
		return <span className="text-xs text-destructive">Pasó la tolerancia</span>;
	}
	return (
		<Button size="sm" onClick={onRegistrar} disabled={ocupado}>
			<IconUserCheck />
			{ocupado ? "Registrando…" : "Registrar llegada"}
		</Button>
	);
}
