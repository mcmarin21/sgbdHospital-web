import { useState } from "react";
import { actions } from "astro:actions";
import { IconTruckDelivery } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import DialogoAccion, { Campo } from "@/components/empleado/DialogoAccion";

interface Props {
	claveProducto: number;
	nombre: string;
	existencias: number;
	/** Por qué no se puede pedir (más de 15 piezas o ya hay una solicitud); null si se puede. */
	bloqueo: string | null;
}

/** Solicitud de surtido de un producto con 15 piezas o menos. */
export default function PedirSurtido({ claveProducto, nombre, existencias, bloqueo }: Props) {
	const [cantidad, setCantidad] = useState("");
	return (
		<DialogoAccion
			boton={<><IconTruckDelivery />Pedir surtido</>}
			variante="default"
			deshabilitado={!!bloqueo}
			titulo="Pedir surtido"
			descripcion={`${nombre}: quedan ${existencias} ${existencias === 1 ? "pieza" : "piezas"}. Al llegar se registra en Surtido con la cantidad pedida.`}
			textoAccion="Pedir"
			exito="Solicitud de surtido registrada"
			onAbrir={() => setCantidad("")}
			enviar={() => actions.almacen.pedirSurtido({ claveProducto, cantidad: Number(cantidad) })}
		>
			<Campo etiqueta="Cantidad">
				<Input
					type="number"
					min="1"
					max="10000"
					step="1"
					value={cantidad}
					onChange={(e) => setCantidad(e.target.value)}
					required
					autoFocus
				/>
			</Campo>
		</DialogoAccion>
	);
}
