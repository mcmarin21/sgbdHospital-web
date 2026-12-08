import { actions } from "astro:actions";
import { useForm } from "react-hook-form";
import { IconTruckDelivery } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { TextField } from "@/components/core/forms/TextField";

interface Props {
	claveProducto: number;
	nombre: string;
	existencias: number;
	/** Por qué no se puede pedir (más de 15 piezas o ya hay una solicitud); null si se puede. */
	bloqueo: string | null;
}

/** Solicitud de surtido de un producto con 15 piezas o menos. */
export default function PedirSurtido({ claveProducto, nombre, existencias, bloqueo }: Props) {
	const form = useForm<{ cantidad?: number }>({ defaultValues: { cantidad: undefined } });
	return (
		<DialogoAccion
			boton={<><IconTruckDelivery />Pedir surtido</>}
			variante="default"
			deshabilitado={!!bloqueo}
			titulo="Pedir surtido"
			descripcion={`${nombre}: quedan ${existencias} ${existencias === 1 ? "pieza" : "piezas"}. Al llegar se registra en Surtido con la cantidad pedida.`}
			textoAccion="Pedir"
			exito="Solicitud de surtido registrada"
			form={form}
			enviar={() => actions.almacen.pedirSurtido({ claveProducto, cantidad: Number(form.getValues("cantidad")) })}
		>
			<TextField name="cantidad" label="Cantidad" type="number" min="1" max="10000" step="1" required autoFocus />
		</DialogoAccion>
	);
}
