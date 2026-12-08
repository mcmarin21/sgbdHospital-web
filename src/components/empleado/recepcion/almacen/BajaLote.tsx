import { useState } from "react";
import { actions } from "astro:actions";
import { IconTrash } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import DialogoAccion, { Campo, claseSelect } from "@/components/empleado/DialogoAccion";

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

/** Baja de piezas de un lote por anomalía (dañado o manipulado) o por caducidad. */
export default function BajaLote({ idLote, lote, producto, existencias, caducado, texto = "Dar de baja" }: Props) {
	const [cantidad, setCantidad] = useState(String(existencias));
	const [motivo, setMotivo] = useState<"ANOMALIA" | "CADUCIDAD">(caducado ? "CADUCIDAD" : "ANOMALIA");
	return (
		<DialogoAccion
			boton={<><IconTrash />{texto}</>}
			deshabilitado={existencias <= 0}
			titulo={`Dar de baja piezas del lote ${lote}`}
			descripcion={`${producto}: el lote tiene ${existencias} ${existencias === 1 ? "pieza" : "piezas"}. La baja no se puede deshacer.`}
			textoAccion="Dar de baja"
			destructiva
			exito="Lote dado de baja"
			onAbrir={() => {
				setCantidad(String(existencias));
				setMotivo(caducado ? "CADUCIDAD" : "ANOMALIA");
			}}
			enviar={() => actions.almacen.bajaLote({ idLote, cantidad: Number(cantidad), motivo })}
		>
			<div className="grid grid-cols-2 gap-3">
				<Campo etiqueta="Piezas">
					<Input
						type="number"
						min="1"
						max={existencias}
						step="1"
						value={cantidad}
						onChange={(e) => setCantidad(e.target.value)}
						required
					/>
				</Campo>
				<Campo etiqueta="Motivo" nota={caducado ? undefined : "El lote no ha caducado"}>
					<select
						value={motivo}
						onChange={(e) => setMotivo(e.target.value as typeof motivo)}
						className={claseSelect}
					>
						<option value="ANOMALIA">Anomalía</option>
						<option value="CADUCIDAD" disabled={!caducado}>
							Caducidad
						</option>
					</select>
				</Campo>
			</div>
		</DialogoAccion>
	);
}
