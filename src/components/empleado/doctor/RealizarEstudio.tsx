import { useState } from "react";
import { actions } from "astro:actions";
import { format } from "date-fns";
import { IconClipboardCheck } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import DialogoAccion, { Campo } from "@/components/empleado/recepcion/almacen/DialogoAccion";

interface Props {
	idEstudio: number;
	estudio: string;
	persona: string;
}

/** Registra que el estudio se realizó y desde qué día se pueden recoger los resultados. */
export default function RealizarEstudio({ idEstudio, estudio, persona }: Props) {
	const hoy = format(new Date(), "yyyy-MM-dd");
	const [fDisponible, setFDisponible] = useState(hoy);
	return (
		<DialogoAccion
			boton={<><IconClipboardCheck />Registrar realización</>}
			variante="default"
			titulo="Registrar realización"
			descripcion={`${estudio} de ${persona}. El plazo para recoger los resultados lo calcula el sistema a partir de esta fecha.`}
			textoAccion="Registrar"
			exito="Estudio registrado como realizado"
			onAbrir={() => setFDisponible(hoy)}
			enviar={() => actions.atencion.registrarRealizacion({ idEstudio, fDisponible })}
		>
			<Campo etiqueta="Resultados disponibles desde">
				<Input type="date" min={hoy} value={fDisponible} onChange={(e) => setFDisponible(e.target.value)} required />
			</Campo>
		</DialogoAccion>
	);
}
