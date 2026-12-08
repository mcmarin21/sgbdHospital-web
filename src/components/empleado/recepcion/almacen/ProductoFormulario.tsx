import { actions } from "astro:actions";
import { useForm } from "react-hook-form";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TIPOS_PRODUCTO, type Producto } from "@/lib/almacen";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { TextField } from "@/components/core/forms/TextField";
import { SelectField } from "@/components/core/forms/SelectField";

interface Props {
	/** Sin producto da de alta uno nuevo; con él, edita nombre, precio y fabricante. */
	producto?: Pick<Producto, "claveProducto" | "nombre" | "precio" | "fabricante" | "tipoProducto">;
}

interface Datos {
	nombre: string;
	idTipoProducto: string;
	precio?: number;
	fabricante: string;
}

/** Alta o edición de un producto del catálogo. Las existencias solo cambian con surtidos y bajas. */
export default function ProductoFormulario({ producto }: Props) {
	const form = useForm<Datos>({
		defaultValues: {
			nombre: producto?.nombre ?? "",
			idTipoProducto: String(TIPOS_PRODUCTO[0].id),
			precio: producto?.precio,
			fabricante: producto?.fabricante ?? "",
		},
	});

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
			form={form}
			enviar={() => {
				const datos = form.getValues();
				const comun = { nombre: datos.nombre, precio: Number(datos.precio), fabricante: datos.fabricante };
				return producto
					? actions.almacen.actualizarProducto({ claveProducto: producto.claveProducto, ...comun })
					: actions.almacen.altaProducto({ ...comun, idTipoProducto: Number(datos.idTipoProducto) });
			}}
		>
			<TextField name="nombre" label="Nombre" maxLength={50} required />
			{!producto && (
				<SelectField
					name="idTipoProducto"
					label="Tipo"
					options={TIPOS_PRODUCTO.map((t) => ({ label: t.nombre, value: String(t.id) }))}
				/>
			)}
			<div className="grid grid-cols-2 gap-3">
				<TextField name="precio" label="Precio" type="number" min="0.01" max="9999.99" step="0.01" required />
				<TextField name="fabricante" label="Fabricante" maxLength={30} required />
			</div>
		</DialogoAccion>
	);
}
