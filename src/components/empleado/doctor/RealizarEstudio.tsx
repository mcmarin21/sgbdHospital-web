import { actions } from "astro:actions";
import { startOfToday } from "date-fns";
import { useForm } from "react-hook-form";
import { IconClipboardCheck } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { DatePickerField } from "@/components/core/forms/DatePickerField";
import { aIso } from "@/components/core/forms/fechas";

interface Props {
	idEstudio: number;
	estudio: string;
	persona: string;
}

/** Registra que el estudio se realizó y desde qué día se pueden recoger los resultados. */
export default function RealizarEstudio({ idEstudio, estudio, persona }: Props) {
	const hoy = startOfToday();
	const form = useForm<{ fDisponible?: Date }>({ defaultValues: { fDisponible: hoy } });
	return (
		<DialogoAccion
			boton={<><IconClipboardCheck />Registrar realización</>}
			variante="default"
			titulo="Registrar realización"
			descripcion={`${estudio} de ${persona}. El plazo para recoger los resultados lo calcula el sistema a partir de esta fecha.`}
			textoAccion="Registrar"
			exito="Estudio registrado como realizado"
			form={form}
			enviar={() =>
				actions.atencion.registrarRealizacion({ idEstudio, fDisponible: aIso(form.getValues("fDisponible")) })
			}
		>
			<DatePickerField
				name="fDisponible"
				label="Resultados disponibles desde"
				placeholder="Elige la fecha"
				startMonth={hoy}
				endMonth={new Date(hoy.getFullYear() + 1, 11)}
				disabledDates={{ before: hoy }}
				required
			/>
		</DialogoAccion>
	);
}
