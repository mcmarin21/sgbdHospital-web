import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { actions } from "astro:actions";
import { IconAlertTriangle } from "@tabler/icons-react";
import { TextField } from "@/components/core/forms/TextField";
import { PhoneField } from "@/components/core/forms/PhoneField";
import { contactoPaciente, type ContactoPaciente } from "@/schemas/account/PerfilPaciente";
import { telefonoE164 } from "@/lib/perfil";
import TarjetaEditable, { Datos } from "./TarjetaEditable";
import { useSeccion } from "./useSeccion";

interface Props {
	correo: string;
	telefono: string;
	contactoDelTutor: boolean;
	actualizacionPendiente: boolean;
}

export default function SeccionContacto(props: Props) {
	const [actual, setActual] = useState({ correo: props.correo, telefono: telefonoE164(props.telefono) });
	const [pendiente, setPendiente] = useState(props.actualizacionPendiente);
	const seccion = useSeccion();
	const form = useForm<ContactoPaciente>({
		resolver: zodResolver(contactoPaciente),
		values: actual,
		mode: "onTouched",
	});

	async function onSubmit(valores: ContactoPaciente) {
		// Comparar directamente contra los valores originales para evitar que el guard
		// silencie el envío cuando el usuario no hizo blur en ningún campo.
		const cambios: Partial<ContactoPaciente> = {};
		if (valores.correo.trim().toLowerCase() !== actual.correo) cambios.correo = valores.correo.trim().toLowerCase();
		if (valores.telefono !== actual.telefono) cambios.telefono = valores.telefono;
		if (Object.keys(cambios).length === 0) return seccion.cerrar();

		const res = await seccion.guardar(() => actions.perfil.actualizar(cambios), "Contacto actualizado");
		if (res.ok) {
			setActual({ correo: valores.correo.trim().toLowerCase(), telefono: valores.telefono });
			if (cambios.correo && cambios.telefono) setPendiente(false);
		}
	}

	return (
		<FormProvider {...form}>
			<TarjetaEditable
				titulo="Contacto"
				descripcion={
					props.contactoDelTutor
						? "Por ser menor de edad, el correo y el teléfono son de tu padre, madre o tutor."
						: "Aquí te avisamos de tus citas y pagos."
				}
				editando={seccion.editando}
				guardando={seccion.guardando}
				error={seccion.error}
				onEditar={seccion.abrir}
				onCancelar={() => {
					form.reset(actual);
					seccion.cerrar();
				}}
				onSubmit={form.handleSubmit(onSubmit)}
				vista={
					<>
						{pendiente && (
							<p className="flex items-start gap-2 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
								<IconAlertTriangle className="mt-0.5 size-4 shrink-0" />
								Ya cumpliste 18 años: actualiza tu correo y teléfono para poder agendar citas.
							</p>
						)}
						<Datos filas={[["Correo", actual.correo], ["Teléfono", actual.telefono]]} />
					</>
				}
			>
				<TextField name="correo" label="Correo" type="email" autoComplete="email" />
				<PhoneField name="telefono" label="Teléfono" />
			</TarjetaEditable>
		</FormProvider>
	);
}
