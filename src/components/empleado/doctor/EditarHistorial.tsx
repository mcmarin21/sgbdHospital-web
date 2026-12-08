import { useMemo, useState } from "react";
import { actions } from "astro:actions";
import { useForm, useWatch } from "react-hook-form";
import { IconPencil } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import { Checkbox } from "@/components/core/ui/checkbox";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { SelectField } from "@/components/core/forms/SelectField";
import { TextareaField } from "@/components/core/forms/TextAreaField";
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
							<Checkbox
								checked={marcadas.includes(o.id)}
								onCheckedChange={(marcada) =>
									alCambiar(marcada ? [...marcadas, o.id] : marcadas.filter((id) => id !== o.id))
								}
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

interface Datos {
	padecimientosPrevios: string;
	tipoSangre: string;
	alergias: number[];
	enfermedadesCronicas: number[];
}

/** Corrección del historial del paciente en consulta: padecimientos, tipo de sangre, alergias y enfermedades. */
export default function EditarHistorial(props: Props) {
	const form = useForm<Datos>({
		defaultValues: {
			padecimientosPrevios: props.padecimientosPrevios ?? "",
			tipoSangre: props.tipoSangre ?? "",
			alergias: props.alergias,
			enfermedadesCronicas: props.enfermedadesCronicas,
		},
	});
	const [alergias, enfermedadesCronicas] = useWatch({
		control: form.control,
		name: ["alergias", "enfermedadesCronicas"],
	});

	return (
		<DialogoAccion
			boton={<><IconPencil />Editar historial</>}
			titulo="Editar historial médico"
			descripcion="Los cambios de tipo de sangre, alergias y enfermedades también se guardan en el perfil del paciente."
			textoAccion="Guardar"
			exito="Historial médico actualizado"
			form={form}
			enviar={() => {
				const datos = form.getValues();
				return actions.atencion.actualizarHistorial({
					curp: props.curp,
					...datos,
					tipoSangre: datos.tipoSangre || null,
				});
			}}
		>
			<SelectField
				name="tipoSangre"
				label="Tipo de sangre"
				placeholder="Sin registrar"
				options={props.tiposSangre.map((t) => ({ label: t, value: t }))}
			/>
			<Casillas
				titulo="Alergias"
				opciones={props.catalogoAlergias}
				marcadas={alergias}
				alCambiar={(ids) => form.setValue("alergias", ids)}
			/>
			<Casillas
				titulo="Enfermedades crónicas"
				opciones={props.catalogoEnfermedades}
				marcadas={enfermedadesCronicas}
				alCambiar={(ids) => form.setValue("enfermedadesCronicas", ids)}
			/>
			<TextareaField name="padecimientosPrevios" label="Padecimientos previos" maxLength={500} rows={3} />
		</DialogoAccion>
	);
}
