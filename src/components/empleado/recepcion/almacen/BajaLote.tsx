import { actions } from "astro:actions";
import { useForm } from "react-hook-form";
import { IconTrash } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { TextField } from "@/components/core/forms/TextField";
import { SelectField } from "@/components/core/forms/SelectField";

interface Props {
	idLote: number;
	lote: string;
	producto: string;
	existencias: number;
	/** Solo los lotes caducados se dan de baja por caducidad. */
	caducado: boolean;
	/** Botón compacto para las listas. */
	texto?: string;
}

type Motivo = "ANOMALIA" | "CADUCIDAD";

/** Baja de piezas de un lote por anomalía (dañado o manipulado) o por caducidad. */
export default function BajaLote({ idLote, lote, producto, existencias, caducado, texto = "Dar de baja" }: Props) {
	const form = useForm<{ cantidad?: number; motivo: Motivo }>({
		defaultValues: { cantidad: existencias, motivo: caducado ? "CADUCIDAD" : "ANOMALIA" },
	});
	return (
		<DialogoAccion
			boton={<><IconTrash />{texto}</>}
			deshabilitado={existencias <= 0}
			titulo={`Dar de baja piezas del lote ${lote}`}
			descripcion={`${producto}: el lote tiene ${existencias} ${existencias === 1 ? "pieza" : "piezas"}. La baja no se puede deshacer.`}
			textoAccion="Dar de baja"
			destructiva
			exito="Lote dado de baja"
			form={form}
			enviar={() => {
				const { cantidad, motivo } = form.getValues();
				return actions.almacen.bajaLote({ idLote, cantidad: Number(cantidad), motivo });
			}}
		>
			<div className="grid grid-cols-2 gap-3">
				<TextField name="cantidad" label="Piezas" type="number" min="1" max={existencias} step="1" required />
				<SelectField
					name="motivo"
					label="Motivo"
					description={caducado ? undefined : "El lote no ha caducado"}
					options={[
						{ label: "Anomalía", value: "ANOMALIA" },
						{ label: "Caducidad", value: "CADUCIDAD", disabled: !caducado },
					]}
				/>
			</div>
		</DialogoAccion>
	);
}
