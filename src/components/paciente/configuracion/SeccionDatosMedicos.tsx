import { useState } from "react";
import { actions } from "astro:actions";
import { toast } from "sonner";
import { IconLoader2, IconPencil, IconPlus, IconX } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";
import { Input } from "@/components/core/ui/input";
import type { Padecimiento, TipoPadecimiento } from "@/lib/perfil";

interface Props {
	tipoSangre: string | null;
	/** Catálogo del server (GET /v1/tipo-sangre). */
	tiposSangre: string[];
	alergias: Padecimiento[];
	enfermedadesCronicas: Padecimiento[];
}

const SELECT =
	"h-8 rounded-lg border bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default function SeccionDatosMedicos(props: Props) {
	return (
		<section className="flex flex-col gap-6 rounded-xl border bg-card p-6 shadow-sm">
			<header>
				<h2 className="text-lg font-semibold">Datos médicos</h2>
				<p className="mt-1 text-sm text-muted-foreground">
					Los doctores ven esta información al atenderte.
				</p>
			</header>
			<TipoSangre actual={props.tipoSangre} opciones={props.tiposSangre} />
			<ListaPadecimientos
				tipo="alergia"
				titulo="Alergias"
				placeholder="Ej. Penicilina"
				inicial={props.alergias}
			/>
			<ListaPadecimientos
				tipo="enfermedad-cronica"
				titulo="Enfermedades crónicas"
				placeholder="Ej. Hipertensión"
				inicial={props.enfermedadesCronicas}
			/>
		</section>
	);
}

/** Mensaje de error de una acción tal como llega al cliente. */
function errorDe(res: { data?: { error: boolean; mensaje: string }; error?: { message: string } }) {
	if (res.error) return res.error.message;
	if (!res.data || res.data.error) return res.data?.mensaje || "No se pudo guardar el cambio.";
	return null;
}

function TipoSangre({ actual, opciones }: { actual: string | null; opciones: string[] }) {
	const [valor, setValor] = useState(actual);
	const [editando, setEditando] = useState(false);
	const [elegido, setElegido] = useState(actual ?? "");
	const [guardando, setGuardando] = useState(false);

	async function guardar() {
		if (!elegido || elegido === valor) return setEditando(false);
		setGuardando(true);
		const res = await actions.perfil.actualizar({ tipoSangre: elegido });
		setGuardando(false);
		const error = errorDe(res);
		if (error) return toast.error(error);
		toast.success("Tipo de sangre actualizado");
		setValor(elegido);
		setEditando(false);
	}

	return (
		<div className="flex flex-wrap items-center gap-3 text-sm">
			<span className="text-muted-foreground">Tipo de sangre</span>
			{editando ? (
				<>
					<select
						aria-label="Tipo de sangre"
						className={SELECT}
						value={elegido}
						disabled={guardando}
						onChange={(e) => setElegido(e.target.value)}
					>
						<option value="" disabled>
							Elige uno
						</option>
						{opciones.map((o) => (
							<option key={o} value={o}>
								{o}
							</option>
						))}
					</select>
					<Button type="button" size="sm" disabled={guardando} onClick={guardar}>
						{guardando && <IconLoader2 className="animate-spin" />}
						Guardar
					</Button>
					<Button
						type="button"
						size="sm"
						variant="ghost"
						disabled={guardando}
						onClick={() => {
							setElegido(valor ?? "");
							setEditando(false);
						}}
					>
						Cancelar
					</Button>
				</>
			) : (
				<>
					<span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary">
						{valor ?? "Sin registrar"}
					</span>
					<Button type="button" size="sm" variant="ghost" onClick={() => setEditando(true)}>
						<IconPencil />
						Cambiar
					</Button>
				</>
			)}
		</div>
	);
}

interface ListaProps {
	tipo: TipoPadecimiento;
	titulo: string;
	placeholder: string;
	inicial: Padecimiento[];
}

/** Alergias o enfermedades crónicas: se agregan por nombre y se quitan al momento. */
function ListaPadecimientos({ tipo, titulo, placeholder, inicial }: ListaProps) {
	const [lista, setLista] = useState(inicial);
	const [nombre, setNombre] = useState("");
	const [ocupado, setOcupado] = useState<number | "nuevo" | null>(null);

	async function agregar(e: React.FormEvent) {
		e.preventDefault();
		const limpio = nombre.trim();
		if (!limpio) return;
		setOcupado("nuevo");
		const res = await actions.perfil.agregarPadecimiento({ tipo, nombre: limpio });
		setOcupado(null);
		const error = errorDe(res);
		if (error) return toast.error(error);
		setLista(res.data?.data ?? lista);
		setNombre("");
	}

	async function quitar(p: Padecimiento) {
		setOcupado(p.id);
		const res = await actions.perfil.quitarPadecimiento({ tipo, id: p.id });
		setOcupado(null);
		const error = errorDe(res);
		if (error) return toast.error(error);
		setLista((l) => l.filter((x) => x.id !== p.id));
	}

	return (
		<div className="flex flex-col gap-3">
			<h3 className="text-sm font-medium">{titulo}</h3>
			{lista.length === 0 ? (
				<p className="text-sm text-muted-foreground">Ninguna registrada.</p>
			) : (
				<ul className="flex flex-wrap gap-2">
					{lista.map((p) => (
						<li
							key={p.id}
							className="flex items-center gap-1 rounded-full border bg-background py-0.5 pr-1 pl-3 text-sm"
						>
							{p.nombre}
							<Button
								type="button"
								variant="ghost"
								size="icon-xs"
								aria-label={`Quitar ${p.nombre}`}
								disabled={ocupado !== null}
								onClick={() => quitar(p)}
							>
								{ocupado === p.id ? <IconLoader2 className="animate-spin" /> : <IconX />}
							</Button>
						</li>
					))}
				</ul>
			)}
			<form onSubmit={agregar} className="flex max-w-sm gap-2">
				<Input
					aria-label={`Agregar ${titulo.toLowerCase()}`}
					placeholder={placeholder}
					value={nombre}
					maxLength={30}
					disabled={ocupado !== null}
					onChange={(e) => setNombre(e.target.value)}
				/>
				<Button type="submit" variant="outline" disabled={!nombre.trim() || ocupado !== null}>
					{ocupado === "nuevo" ? <IconLoader2 className="animate-spin" /> : <IconPlus />}
					Agregar
				</Button>
			</form>
		</div>
	);
}
