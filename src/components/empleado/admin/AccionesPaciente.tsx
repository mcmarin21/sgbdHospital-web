import { actions } from "astro:actions";
import { useForm, useWatch } from "react-hook-form";
import { IconPencil, IconUserOff } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { TextField } from "@/components/core/forms/TextField";
import { SelectField } from "@/components/core/forms/SelectField";
import { DatePickerField } from "@/components/core/forms/DatePickerField";
import { aFecha, aIso } from "@/components/core/forms/fechas";
import { MOTIVOS_BAJA_ADMIN } from "@/lib/admin";

interface Datos {
	curp: string;
	nombre: string;
	apePat: string;
	apeMat: string;
	fNac: string;
}

interface Props {
	actual: Datos;
	/** Un paciente dado de baja todavía se puede corregir, pero no volver a dar de baja. */
	activo: boolean;
	/** Límites de la fecha de nacimiento, "yyyy-MM-dd". */
	fNacMin: string;
	fNacMax: string;
}

const ETIQUETAS: Record<keyof Datos, string> = {
	nombre: "Nombre",
	apePat: "Apellido paterno",
	apeMat: "Apellido materno",
	curp: "CURP",
	fNac: "Fecha de nacimiento",
};

type Formulario = Omit<Datos, "fNac"> & { fNac?: Date };

/** Corregir los datos de identidad del paciente y darlo de baja (situación legal o fallecimiento). */
export default function AccionesPaciente({ actual, activo, fNacMin, fNacMax }: Props) {
	const formDatos = useForm<Formulario>({ defaultValues: { ...actual, fNac: aFecha(actual.fNac) } });
	const formBaja = useForm<{ motivo: string }>({ defaultValues: { motivo: "" } });
	const valores = useWatch({ control: formDatos.control });
	const d: Datos = {
		nombre: valores.nombre ?? "",
		apePat: valores.apePat ?? "",
		apeMat: valores.apeMat ?? "",
		curp: (valores.curp ?? "").toUpperCase(),
		fNac: aIso(valores.fNac),
	};
	// Solo se mandan los datos que cambiaron.
	const cambios = Object.fromEntries(
		(Object.keys(ETIQUETAS) as (keyof Datos)[])
			.filter((k) => d[k].trim() !== actual[k])
			.map((k) => [k, d[k].trim()]),
	) as Partial<Datos>;
	const resumen = Object.keys(cambios)
		.map((k) => ETIQUETAS[k as keyof Datos])
		.join(", ");

	return (
		<div className="flex flex-wrap gap-2">
			<DialogoAccion<{ curp: string }>
				boton={<><IconPencil />Corregir datos</>}
				titulo="Corregir datos del paciente"
				descripcion="Para errores de captura. Si cambias la CURP, sus citas, recetas y demás registros pasan a la nueva."
				textoAccion={resumen ? "Guardar" : "Sin cambios"}
				exito="Datos del paciente corregidos"
				form={formDatos}
				enviar={async () => {
					if (!resumen) return { data: { error: true, mensaje: "No cambiaste ningún dato." } };
					return actions.admin.corregirPaciente({ curpActual: actual.curp, ...cambios });
				}}
				despues={(p) => {
					const nueva = p?.curp ?? cambios.curp;
					if (nueva && nueva !== actual.curp) window.location.assign(`/empleado/admin/pacientes/${nueva}`);
					else window.location.reload();
				}}
			>
				<TextField name="nombre" label="Nombre" maxLength={50} required />
				<div className="grid grid-cols-2 gap-3">
					<TextField name="apePat" label="Apellido paterno" maxLength={50} required />
					<TextField name="apeMat" label="Apellido materno" maxLength={50} required />
					<TextField
						name="curp"
						label="CURP"
						minLength={18}
						maxLength={18}
						pattern="[A-Za-z0-9]{18}"
						title="18 letras y números"
						inputClassName="font-mono uppercase"
						required
					/>
					<DatePickerField
						name="fNac"
						label="Fecha de nacimiento"
						placeholder="Elige la fecha"
						startMonth={aFecha(fNacMin)}
						endMonth={aFecha(fNacMax)}
						disabledDates={[{ before: aFecha(fNacMin)! }, { after: aFecha(fNacMax)! }]}
						required
					/>
				</div>
				{resumen && <p className="text-xs text-muted-foreground">Se cambiará: {resumen}.</p>}
			</DialogoAccion>
			{activo && (
				<DialogoAccion
					boton={<><IconUserOff />Dar de baja</>}
					destructiva
					titulo="¿Dar de baja al paciente?"
					descripcion={`${actual.nombre} ${actual.apePat} ${actual.apeMat} ya no podrá iniciar sesión ni agendar. Sus citas pendientes se cancelan.`}
					textoAccion="Dar de baja"
					exito="Paciente dado de baja"
					form={formBaja}
					enviar={() =>
						actions.admin.bajaPaciente({ curp: actual.curp, idMotivoBaja: Number(formBaja.getValues("motivo")) })
					}
				>
					<SelectField
						name="motivo"
						label="Motivo"
						description="Las bajas voluntarias las hace el paciente desde su cuenta."
						placeholder="Elige…"
						options={MOTIVOS_BAJA_ADMIN.map((m) => ({ label: m.texto, value: String(m.id) }))}
						required
					/>
				</DialogoAccion>
			)}
		</div>
	);
}
