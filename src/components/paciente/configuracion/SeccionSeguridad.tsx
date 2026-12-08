import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { actions } from "astro:actions";
import { IconLock } from "@tabler/icons-react";
import { TextField } from "@/components/core/forms/TextField";
import { cambioContrasena, type CambioContrasena } from "@/schemas/account/PerfilPaciente";
import TarjetaEditable from "./TarjetaEditable";
import { useSeccion } from "./useSeccion";

const VACIO: CambioContrasena = { contrasenaActual: "", contrasenaNueva: "", confirmacion: "" };

export default function SeccionSeguridad() {
	const seccion = useSeccion();
	const form = useForm<CambioContrasena>({
		resolver: zodResolver(cambioContrasena),
		defaultValues: VACIO,
		mode: "onTouched",
	});

	async function onSubmit({ contrasenaActual, contrasenaNueva }: CambioContrasena) {
		const res = await seccion.guardar(
			() => actions.perfil.cambiarContrasena({ contrasenaActual, contrasenaNueva }),
			"Contraseña actualizada",
		);
		if (res.ok) form.reset(VACIO);
	}

	return (
		<FormProvider {...form}>
			<TarjetaEditable
				titulo="Seguridad"
				descripcion="Tu sesión seguirá abierta después de cambiar la contraseña."
				editando={seccion.editando}
				guardando={seccion.guardando}
				error={seccion.error}
				onEditar={seccion.abrir}
				onCancelar={() => {
					form.reset(VACIO);
					seccion.cerrar();
				}}
				onSubmit={form.handleSubmit(onSubmit)}
				vista={
					<p className="flex items-center gap-2 text-sm text-muted-foreground">
						<IconLock className="size-4" />
						Contraseña: ••••••••
					</p>
				}
			>
				<TextField
					name="contrasenaActual"
					label="Contraseña actual"
					type="password"
					autoComplete="current-password"
				/>
				<TextField
					name="contrasenaNueva"
					label="Contraseña nueva"
					type="password"
					autoComplete="new-password"
					description="De 8 a 20 caracteres, con al menos 2 números."
				/>
				<TextField
					name="confirmacion"
					label="Confirma la contraseña nueva"
					type="password"
					autoComplete="new-password"
				/>
			</TarjetaEditable>
		</FormProvider>
	);
}
