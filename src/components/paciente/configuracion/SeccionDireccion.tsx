import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { actions } from "astro:actions";
import { TextField } from "@/components/core/forms/TextField";
import { direccionPaciente, type DireccionForm } from "@/schemas/account/PerfilPaciente";
import type { DireccionPaciente } from "@/lib/perfil";
import TarjetaEditable, { Datos } from "./TarjetaEditable";
import { useSeccion } from "./useSeccion";

const VACIA: DireccionForm = {
	codigoP: "",
	calle: "",
	numExt: "",
	numInt: "",
	localidad: "",
	municipio: "",
	entidadFed: "",
};

function aFormulario(d: DireccionPaciente | null): DireccionForm {
	return d ? { ...d, numInt: d.numInt ?? "" } : VACIA;
}

export default function SeccionDireccion({ direccion }: { direccion: DireccionPaciente | null }) {
	const [actual, setActual] = useState<DireccionForm>(aFormulario(direccion));
	const seccion = useSeccion();
	const form = useForm<DireccionForm>({
		resolver: zodResolver(direccionPaciente),
		values: actual,
		mode: "onTouched",
	});

	async function onSubmit(valores: DireccionForm) {
		// Comparar directamente contra los valores originales para evitar que el guard
		// silencie el envío cuando el usuario no hizo blur en ningún campo.
		const esIgual =
			valores.calle === actual.calle &&
			valores.numExt === actual.numExt &&
			valores.numInt === actual.numInt &&
			valores.localidad === actual.localidad &&
			valores.municipio === actual.municipio &&
			valores.entidadFed === actual.entidadFed &&
			valores.codigoP === actual.codigoP;
		if (esIgual) return seccion.cerrar();
		// El server reemplaza la dirección completa.
		const { numInt, ...resto } = valores;
		const res = await seccion.guardar(
			() => actions.perfil.actualizar({ direccion: { ...resto, ...(numInt ? { numInt } : {}) } }),
			"Dirección actualizada",
		);
		if (res.ok) setActual(valores);
	}

	const numero = actual.numExt
		? `${actual.numExt}${actual.numInt ? `, int. ${actual.numInt}` : ""}`
		: "";

	return (
		<FormProvider {...form}>
			<TarjetaEditable
				titulo="Dirección"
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
					<Datos
						filas={[
							["Calle", actual.calle],
							["Número", numero],
							["Colonia o localidad", actual.localidad],
							["Código postal", actual.codigoP],
							["Municipio o alcaldía", actual.municipio],
							["Entidad federativa", actual.entidadFed],
						]}
					/>
				}
			>
				<TextField name="calle" label="Calle" maxLength={40} />
				<div className="grid gap-4 sm:grid-cols-3">
					<TextField name="numExt" label="Núm. exterior" maxLength={4} />
					<TextField name="numInt" label="Núm. interior (opcional)" maxLength={4} />
					<TextField name="codigoP" label="Código postal" inputMode="numeric" maxLength={5} />
				</div>
				<TextField name="localidad" label="Colonia o localidad" maxLength={30} />
				<div className="grid gap-4 sm:grid-cols-2">
					<TextField name="municipio" label="Municipio o alcaldía" maxLength={20} />
					<TextField name="entidadFed" label="Entidad federativa" maxLength={20} />
				</div>
			</TarjetaEditable>
		</FormProvider>
	);
}
