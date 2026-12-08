import { actions } from "astro:actions";
import { addDays, startOfToday } from "date-fns";
import { useForm } from "react-hook-form";
import { IconPackageImport, IconX } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { TextField } from "@/components/core/forms/TextField";
import { DatePickerField } from "@/components/core/forms/DatePickerField";
import { aIso } from "@/components/core/forms/fechas";

interface Props {
	idSolicitud: number;
	producto: string;
	cantidad: number;
	/** Medicamentos y vacunas siempre traen caducidad. */
	pideCaducidad: boolean;
}

/** Recibir (ya verificado) o cancelar una solicitud de surtido pendiente. */
export default function AccionesSurtido({ idSolicitud, producto, cantidad, pideCaducidad }: Props) {
	const form = useForm<{ lote: string; caducidad?: Date }>({ defaultValues: { lote: "", caducidad: undefined } });
	const manana = addDays(startOfToday(), 1);

	return (
		<div className="flex gap-2">
			<DialogoAccion
				boton={<><IconPackageImport />Recibir</>}
				variante="default"
				titulo="Recibir surtido"
				descripcion={`${cantidad} ${cantidad === 1 ? "pieza" : "piezas"} de ${producto}. Registra solo lo verificado: el producto y la cantidad pedidos, sin caducar.`}
				textoAccion="Registrar"
				exito="Surtido recibido"
				form={form}
				enviar={() => {
					const { lote, caducidad } = form.getValues();
					return actions.almacen.recibirSurtido({
						idSolicitud,
						lote: lote.toUpperCase(),
						fCaducidad: aIso(caducidad) || null,
						cantidad,
					});
				}}
			>
				<div className="grid grid-cols-2 gap-3">
					<TextField name="lote" label="Lote" maxLength={30} required autoFocus inputClassName="font-mono uppercase" />
					<DatePickerField
						name="caducidad"
						label="Caducidad"
						description={pideCaducidad ? undefined : "Opcional en insumos"}
						placeholder="Elige la fecha"
						startMonth={manana}
						endMonth={new Date(manana.getFullYear() + 10, 11)}
						disabledDates={{ before: manana }}
						required={pideCaducidad}
					/>
				</div>
			</DialogoAccion>
			<DialogoAccion
				boton={<><IconX />Cancelar</>}
				variante="ghost"
				titulo="¿Cancelar la solicitud de surtido?"
				descripcion={`${cantidad} ${cantidad === 1 ? "pieza" : "piezas"} de ${producto}. Después se podrá pedir de nuevo.`}
				textoAccion="Cancelar solicitud"
				destructiva
				exito="Solicitud de surtido cancelada"
				enviar={() => actions.almacen.cancelarSurtido({ idSolicitud })}
			/>
		</div>
	);
}
