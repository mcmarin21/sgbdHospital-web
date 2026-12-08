import { useMemo, useState } from "react";
import { actions } from "astro:actions";
import { IconPencil } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import { Textarea } from "@/components/core/ui/textarea";
import DialogoAccion, { Campo, claseSelect } from "@/components/empleado/recepcion/almacen/DialogoAccion";
import type { ElementoCatalogo } from "@/lib/atencion";

interface Props {
	curp: string;
	padecimientosPrevios: string | null;
	tipoSangre: string | null;
	alergias: number[];
	enfermedadesCronicas: number[];
	/** Catálogos públicos del server. */
	catalogoAlergias: ElementoCatalogo[];
	catalogoEnfermedades: ElementoCatalogo[];
	tiposSangre: string[];
}

const normalizar = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Lista de casillas con filtro; las marcadas aparecen primero. */
function Casillas({
	titulo,
	opciones,
	marcadas,
	alCambiar,
}: {
	titulo: string;
	opciones: ElementoCatalogo[];
	marcadas: number[];
	alCambiar: (ids: number[]) => void;
}) {
	const [filtro, setFiltro] = useState("");
	const visibles = useMemo(() => {
		const f = normalizar(filtro);
		return opciones
			.filter((o) => !f || normalizar(`${o.nombre} ${o.tipo ?? ""}`).includes(f))
			.sort((a, b) => Number(marcadas.includes(b.id)) - Number(marcadas.includes(a.id)));
	}, [filtro, opciones, marcadas]);

	return (
		<fieldset className="flex flex-col gap-2">
			<legend className="mb-1 text-sm font-medium">
				{titulo} <span className="font-normal text-muted-foreground">· {marcadas.length} marcadas</span>
			</legend>
			<Input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Filtrar" aria-label={`Filtrar ${titulo}`} />
			<div className="max-h-36 overflow-y-auto rounded-lg border p-1">
				{visibles.length === 0 ? (
					<p className="p-2 text-xs text-muted-foreground">Nada coincide.</p>
				) : (
					visibles.map((o) => (
						<label key={o.id} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm hover:bg-muted">
							<input
								type="checkbox"
								checked={marcadas.includes(o.id)}
								onChange={(e) =>
									alCambiar(e.target.checked ? [...marcadas, o.id] : marcadas.filter((id) => id !== o.id))
								}
								className="size-4 accent-primary"
							/>
							<span className="flex-1">{o.nombre}</span>
							{o.tipo && <span className="text-xs text-muted-foreground">{o.tipo}</span>}
						</label>
					))
				)}
			</div>
		</fieldset>
	);
}

/** Corrección del historial del paciente en consulta: padecimientos, tipo de sangre, alergias y enfermedades. */
export default function EditarHistorial(props: Props) {
	const inicial = () => ({
		padecimientosPrevios: props.padecimientosPrevios ?? "",
		tipoSangre: props.tipoSangre ?? "",
		alergias: props.alergias,
		enfermedadesCronicas: props.enfermedadesCronicas,
	});
	const [datos, setDatos] = useState(inicial);

	return (
		<DialogoAccion
			boton={<><IconPencil />Editar historial</>}
			titulo="Editar historial médico"
			descripcion="Los cambios de tipo de sangre, alergias y enfermedades también se guardan en el perfil del paciente."
			textoAccion="Guardar"
			exito="Historial médico actualizado"
			onAbrir={() => setDatos(inicial())}
			enviar={() =>
				actions.atencion.actualizarHistorial({
					curp: props.curp,
					...datos,
					tipoSangre: datos.tipoSangre || null,
				})
			}
		>
			<Campo etiqueta="Tipo de sangre">
				<select
					value={datos.tipoSangre}
					onChange={(e) => setDatos((d) => ({ ...d, tipoSangre: e.target.value }))}
					className={claseSelect}
				>
					<option value="" disabled>
						Sin registrar
					</option>
					{props.tiposSangre.map((t) => (
						<option key={t} value={t}>
							{t}
						</option>
					))}
				</select>
			</Campo>
			<Casillas
				titulo="Alergias"
				opciones={props.catalogoAlergias}
				marcadas={datos.alergias}
				alCambiar={(alergias) => setDatos((d) => ({ ...d, alergias }))}
			/>
			<Casillas
				titulo="Enfermedades crónicas"
				opciones={props.catalogoEnfermedades}
				marcadas={datos.enfermedadesCronicas}
				alCambiar={(enfermedadesCronicas) => setDatos((d) => ({ ...d, enfermedadesCronicas }))}
			/>
			<Campo etiqueta="Padecimientos previos">
				<Textarea
					value={datos.padecimientosPrevios}
					onChange={(e) => setDatos((d) => ({ ...d, padecimientosPrevios: e.target.value }))}
					maxLength={500}
					rows={3}
				/>
			</Campo>
		</DialogoAccion>
	);
}
