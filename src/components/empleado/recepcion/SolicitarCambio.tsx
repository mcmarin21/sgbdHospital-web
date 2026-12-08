import { useState } from "react";
import { actions } from "astro:actions";
import { IconPencil } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import DialogoAccion, { Campo } from "@/components/empleado/recepcion/almacen/DialogoAccion";

const VACIO = { nombre: "", apePat: "", apeMat: "", curp: "", fNac: "", ventanilla: "" };

/** Formulario para pedir a la administración el cambio de datos sensibles; solo se mandan los llenos. */
export default function SolicitarCambio({ ventanillaActual }: { ventanillaActual: number | null }) {
	const [datos, setDatos] = useState(VACIO);
	const cambiar = (campo: keyof typeof VACIO) => (e: { target: { value: string } }) =>
		setDatos((d) => ({ ...d, [campo]: campo === "curp" ? e.target.value.toUpperCase() : e.target.value }));

	return (
		<DialogoAccion
			boton={<><IconPencil />Solicitar cambio</>}
			variante="default"
			tamano="default"
			titulo="Solicitar cambio de datos"
			descripcion="Llena solo lo que quieres cambiar. Cada dato es una solicitud que revisa la administración."
			textoAccion="Enviar solicitud"
			exito="Solicitud de cambio enviada"
			onAbrir={() => setDatos(VACIO)}
			enviar={() =>
				actions.cuenta.solicitarCambio({
					...datos,
					ventanilla: datos.ventanilla ? Number(datos.ventanilla) : undefined,
				})
			}
		>
			<Campo etiqueta="Nombre">
				<Input value={datos.nombre} onChange={cambiar("nombre")} maxLength={50} />
			</Campo>
			<div className="grid grid-cols-2 gap-3">
				<Campo etiqueta="Apellido paterno">
					<Input value={datos.apePat} onChange={cambiar("apePat")} maxLength={50} />
				</Campo>
				<Campo etiqueta="Apellido materno">
					<Input value={datos.apeMat} onChange={cambiar("apeMat")} maxLength={50} />
				</Campo>
				<Campo etiqueta="CURP">
					<Input
						value={datos.curp}
						onChange={cambiar("curp")}
						maxLength={18}
						minLength={18}
						className="font-mono uppercase"
					/>
				</Campo>
				<Campo etiqueta="Fecha de nacimiento">
					<Input type="date" value={datos.fNac} onChange={cambiar("fNac")} />
				</Campo>
				<Campo etiqueta="Ventanilla" nota={ventanillaActual != null ? `Ahora: ${ventanillaActual}` : undefined}>
					<Input type="number" min="1" max="99" step="1" value={datos.ventanilla} onChange={cambiar("ventanilla")} />
				</Campo>
			</div>
		</DialogoAccion>
	);
}
