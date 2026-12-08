import { useEffect } from "react";
import { actions } from "astro:actions";
import { addMonths, startOfToday } from "date-fns";
import { useForm, useWatch } from "react-hook-form";
import { IconAlertTriangle, IconBeach } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { TextareaField } from "@/components/core/forms/TextAreaField";
import { DatePickerField } from "@/components/core/forms/DatePickerField";
import { aIso } from "@/components/core/forms/fechas";

/** Aviso de emergencia de hoy; recepción lo resuelve. */
export function NotificarEmergencia({ bloqueo }: { bloqueo: string | null }) {
	const form = useForm<{ motivo: string }>({ defaultValues: { motivo: "" } });
	return (
		<DialogoAccion
			boton={<><IconAlertTriangle />Avisar emergencia</>}
			variante="destructive"
			tamano="default"
			deshabilitado={!!bloqueo}
			titulo="Avisar una emergencia"
			descripcion="Si recepción la aprueba, se cancelan tus citas de hoy y se reembolsa a los pacientes que ya pagaron."
			textoAccion="Avisar"
			destructiva
			exito="Emergencia notificada a recepción"
			form={form}
			enviar={() => actions.ausencias.notificarEmergencia({ motivo: form.getValues("motivo") })}
		>
			<TextareaField name="motivo" label="Motivo" maxLength={200} rows={3} required autoFocus />
		</DialogoAccion>
	);
}

/** Solicitud de vacaciones: entre 1 y 5 meses de anticipación. */
export function SolicitarVacaciones() {
	const hoy = startOfToday();
	const min = addMonths(hoy, 1);
	const max = addMonths(hoy, 5);
	const form = useForm<{ fInicio?: Date; fFin?: Date }>({ defaultValues: { fInicio: undefined, fFin: undefined } });
	const fInicio = useWatch({ control: form.control, name: "fInicio" });

	// Si el inicio queda después del fin, el fin se recorre al inicio.
	useEffect(() => {
		const fFin = form.getValues("fFin");
		if (fInicio && fFin && fFin < fInicio) form.setValue("fFin", fInicio);
	}, [fInicio, form]);

	return (
		<DialogoAccion
			boton={<><IconBeach />Solicitar vacaciones</>}
			variante="default"
			tamano="default"
			titulo="Solicitar vacaciones"
			descripcion="El inicio debe estar entre 1 y 5 meses a partir de hoy y no debes tener citas en esas fechas. La administración aprueba la solicitud."
			textoAccion="Enviar solicitud"
			exito="Solicitud de vacaciones enviada"
			form={form}
			enviar={() => {
				const { fInicio, fFin } = form.getValues();
				return actions.ausencias.solicitarVacaciones({ fInicio: aIso(fInicio), fFin: aIso(fFin) });
			}}
		>
			<div className="grid grid-cols-2 gap-3">
				<DatePickerField
					name="fInicio"
					label="Desde"
					placeholder="Elige la fecha"
					startMonth={min}
					endMonth={max}
					disabledDates={[{ before: min }, { after: max }]}
					required
				/>
				<DatePickerField
					name="fFin"
					label="Hasta"
					placeholder="Elige la fecha"
					startMonth={fInicio ?? min}
					endMonth={new Date(max.getFullYear() + 1, 11)}
					disabledDates={{ before: fInicio ?? min }}
					required
				/>
			</div>
		</DialogoAccion>
	);
}
