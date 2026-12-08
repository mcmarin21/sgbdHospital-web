import { useState } from "react";
import { FormProvider, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { actions } from "astro:actions";
import { toast } from "sonner";
import { IconPill, IconPlus, IconTrash } from "@tabler/icons-react";
import { Alert, AlertDescription } from "@/components/core/ui/alert";
import { Button } from "@/components/core/ui/button";
import { TextField } from "@/components/core/forms/TextField";
import { TextareaField } from "@/components/core/forms/TextAreaField";
import { consulta, type Consulta, type TratamientoForm } from "@/schemas/empleado/Receta";

interface Props {
	idCita: number;
	/** Último peso y estatura del historial, para no capturarlos desde cero. */
	peso: number | null;
	estatura: number | null;
}

const TRATAMIENTO_VACIO: TratamientoForm = { medicamento: "", dosis: "", duracion: "", observacion: "" };

export default function FormularioConsulta({ idCita, peso, estatura }: Props) {
	const [error, setError] = useState<string | null>(null);
	const form = useForm<Consulta>({
		resolver: zodResolver(consulta),
		defaultValues: {
			peso: peso ?? undefined,
			estatura: estatura ?? undefined,
			diagnostico: "",
			observacion: "",
			tratamientos: [TRATAMIENTO_VACIO],
		},
		mode: "onTouched",
	});
	const tratamientos = useFieldArray({ control: form.control, name: "tratamientos" });
	const enviando = form.formState.isSubmitting;

	async function onSubmit(valores: Consulta) {
		setError(null);
		const { data, error: errorAccion } = await actions.atencion.emitirReceta({ idCita, ...valores });
		if (errorAccion || !data || data.error) {
			setError(errorAccion?.message ?? data?.mensaje ?? "No se pudo emitir la receta.");
			return;
		}
		toast.success("Receta emitida; la cita quedó como atendida.");
		// Al recargar, la página ya encuentra la receta, la muestra y la manda a imprimir.
		const url = new URL(window.location.href);
		url.searchParams.set("imprimir", "1");
		window.location.replace(url);
	}

	return (
		<FormProvider {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex flex-col gap-5 rounded-xl border bg-card p-6 shadow-sm"
				noValidate
			>
				<header>
					<h2 className="text-lg font-semibold">Consulta</h2>
					<p className="mt-1 text-sm text-muted-foreground">
						Al emitir la receta la cita queda como atendida y ya no se puede modificar.
					</p>
				</header>

				<div className="grid gap-4 sm:grid-cols-2">
					<TextField name="peso" label="Peso (kg)" type="number" step="0.01" min="0" inputMode="decimal" />
					<TextField
						name="estatura"
						label="Estatura (cm)"
						type="number"
						step="0.01"
						min="0"
						inputMode="decimal"
					/>
				</div>
				<TextareaField name="diagnostico" label="Diagnóstico" maxLength={250} rows={3} />
				<TextareaField
					name="observacion"
					label="Observaciones (opcional)"
					maxLength={250}
					rows={2}
				/>

				<fieldset className="flex flex-col gap-3">
					<legend className="mb-1 flex items-center gap-2 text-sm font-semibold">
						<IconPill className="size-4" />
						Tratamiento
					</legend>
					{tratamientos.fields.length === 0 && (
						<p className="text-sm text-muted-foreground">Sin medicamentos.</p>
					)}
					{tratamientos.fields.map((campo, i) => (
						<div key={campo.id} className="flex flex-col gap-3 rounded-lg border p-4">
							<div className="flex items-center justify-between">
								<span className="text-sm font-medium">Medicamento {i + 1}</span>
								<Button
									type="button"
									variant="ghost"
									size="icon-sm"
									onClick={() => tratamientos.remove(i)}
									aria-label={`Quitar medicamento ${i + 1}`}
								>
									<IconTrash />
								</Button>
							</div>
							<div className="grid gap-3 sm:grid-cols-3">
								<TextField name={`tratamientos.${i}.medicamento`} label="Medicamento" maxLength={50} />
								<TextField
									name={`tratamientos.${i}.dosis`}
									label="Dosis"
									maxLength={60}
									placeholder="1 tableta cada 8 h"
								/>
								<TextField
									name={`tratamientos.${i}.duracion`}
									label="Duración"
									maxLength={30}
									placeholder="7 días"
								/>
							</div>
							<TextField
								name={`tratamientos.${i}.observacion`}
								label="Indicaciones (opcional)"
								maxLength={250}
							/>
						</div>
					))}
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="self-start"
						onClick={() => tratamientos.append(TRATAMIENTO_VACIO)}
					>
						<IconPlus />
						Agregar medicamento
					</Button>
				</fieldset>

				{error && (
					<Alert variant="destructive">
						<AlertDescription>{error}</AlertDescription>
					</Alert>
				)}

				<Button type="submit" className="self-end" disabled={enviando}>
					{enviando ? "Emitiendo…" : "Emitir receta"}
				</Button>
			</form>
		</FormProvider>
	);
}
