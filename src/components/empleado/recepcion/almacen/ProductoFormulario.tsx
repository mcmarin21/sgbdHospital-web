import { useState } from "react";
import { actions } from "astro:actions";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import { TIPOS_PRODUCTO, type Producto } from "@/lib/almacen";
import DialogoAccion, { Campo, claseSelect } from "@/components/empleado/DialogoAccion";

interface Props {
	/** Sin producto da de alta uno nuevo; con él, edita nombre, precio y fabricante. */
	producto?: Pick<Producto, "claveProducto" | "nombre" | "precio" | "fabricante" | "tipoProducto">;
}

/** Alta o edición de un producto del catálogo. Las existencias solo cambian con surtidos y bajas. */
export default function ProductoFormulario({ producto }: Props) {
	const inicial = () => ({
		nombre: producto?.nombre ?? "",
		idTipoProducto: String(TIPOS_PRODUCTO[0].id),
		precio: producto ? String(producto.precio) : "",
		fabricante: producto?.fabricante ?? "",
	});
	const [datos, setDatos] = useState(inicial);
	const cambiar = (campo: keyof ReturnType<typeof inicial>) => (e: { target: { value: string } }) =>
		setDatos((d) => ({ ...d, [campo]: e.target.value }));

	return (
		<DialogoAccion
			boton={producto ? <><IconPencil />Editar</> : <><IconPlus />Nuevo producto</>}
			variante={producto ? "outline" : "default"}
			tamano={producto ? "sm" : "default"}
			titulo={producto ? `Editar ${producto.nombre}` : "Nuevo producto"}
			descripcion={
				producto
					? `${producto.tipoProducto}. Las existencias no se editan: cambian con surtidos y bajas.`
					: "Se da de alta sin existencias; después pide su surtido."
			}
			textoAccion={producto ? "Guardar" : "Dar de alta"}
			exito={producto ? "Producto actualizado" : "Producto dado de alta"}
			onAbrir={() => setDatos(inicial())}
			enviar={() => {
				const comun = { nombre: datos.nombre, precio: Number(datos.precio), fabricante: datos.fabricante };
				return producto
					? actions.almacen.actualizarProducto({ claveProducto: producto.claveProducto, ...comun })
					: actions.almacen.altaProducto({ ...comun, idTipoProducto: Number(datos.idTipoProducto) });
			}}
		>
			<Campo etiqueta="Nombre">
				<Input value={datos.nombre} onChange={cambiar("nombre")} maxLength={50} required />
			</Campo>
			{!producto && (
				<Campo etiqueta="Tipo">
					<select value={datos.idTipoProducto} onChange={cambiar("idTipoProducto")} className={claseSelect}>
						{TIPOS_PRODUCTO.map((t) => (
							<option key={t.id} value={t.id}>
								{t.nombre}
							</option>
						))}
					</select>
				</Campo>
			)}
			<div className="grid grid-cols-2 gap-3">
				<Campo etiqueta="Precio">
					<Input
						type="number"
						min="0.01"
						max="9999.99"
						step="0.01"
						value={datos.precio}
						onChange={cambiar("precio")}
						required
					/>
				</Campo>
				<Campo etiqueta="Fabricante">
					<Input value={datos.fabricante} onChange={cambiar("fabricante")} maxLength={30} required />
				</Campo>
			</div>
		</DialogoAccion>
	);
}
