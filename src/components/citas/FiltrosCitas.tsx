import { FormProvider, useForm, useWatch } from "react-hook-form";
import { format, parse } from "date-fns";
import { IconFilter, IconX } from "@tabler/icons-react";
import { DatePickerField } from "@/components/core/forms/DatePickerField";
import { SelectField } from "@/components/core/forms/SelectField";
import type { Option } from "@/components/core/forms/FieldProps";
import { Button, buttonVariants } from "@/components/core/ui/button";
import { ESTATUS_CITA } from "@/lib/citas";

// Valor del select para "sin filtro de estatus". Igual a su etiqueta porque SelectValue muestra el valor crudo.
const TODOS = "Todos";

const opcionesEstatus: Option[] = [
	{ label: "Todos", value: TODOS },
	...ESTATUS_CITA.map((e) => ({ label: e, value: e })),
];

interface Filtros {
	desde?: Date;
	hasta?: Date;
	estado: string;
}

interface Props {
	/** Fechas en formato yyyy-MM-dd ("" si no hay). */
	desde: string;
	hasta: string;
	estado: string;
	/** Ruta a la que se navega con los filtros como query. */
	accion?: string;
}

const aFecha = (v: string) => (v ? parse(v, "yyyy-MM-dd", new Date()) : undefined);

export default function FiltrosCitas({ desde, hasta, estado, accion = "/paciente" }: Props) {
	const form = useForm<Filtros>({
		defaultValues: { desde: aFecha(desde), hasta: aFecha(hasta), estado: estado || TODOS },
	});
	const [desdeSel, hastaSel] = useWatch({ control: form.control, name: ["desde", "hasta"] });
	const filtrando = Boolean(desde || hasta || estado);
	const anio = new Date().getFullYear();

	const onSubmit = (f: Filtros) => {
		const query = new URLSearchParams();
		if (f.desde) query.set("desde", format(f.desde, "yyyy-MM-dd"));
		if (f.hasta) query.set("hasta", format(f.hasta, "yyyy-MM-dd"));
		if (f.estado && f.estado !== TODOS) query.set("estado", f.estado);
		const qs = query.toString();
		window.location.href = qs ? `${accion}?${qs}` : accion;
	};

	return (
		<FormProvider {...form}>
			<form
				noValidate
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4 shadow-sm"
			>
				<DatePickerField
					name="desde"
					label="Desde"
					placeholder="Cualquier fecha"
					className="w-auto"
					startMonth={new Date(anio - 10, 0)}
					endMonth={new Date(anio + 1, 11)}
					disabledDates={hastaSel ? { after: hastaSel } : undefined}
				/>
				<DatePickerField
					name="hasta"
					label="Hasta"
					placeholder="Cualquier fecha"
					className="w-auto"
					startMonth={new Date(anio - 10, 0)}
					endMonth={new Date(anio + 1, 11)}
					disabledDates={desdeSel ? { before: desdeSel } : undefined}
				/>
				<SelectField name="estado" label="Estatus" options={opcionesEstatus} className="w-56" />
				<Button type="submit" variant="outline">
					<IconFilter />
					Filtrar
				</Button>
				{filtrando && (
					<a href={accion} className={buttonVariants({ variant: "ghost" })}>
						<IconX />
						Quitar filtros
					</a>
				)}
			</form>
		</FormProvider>
	);
}
