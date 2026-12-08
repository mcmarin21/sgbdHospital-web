import { actions } from "astro:actions";
import { useForm } from "react-hook-form";
import { IconPencil } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { TextField } from "@/components/core/forms/TextField";
import { SelectField } from "@/components/core/forms/SelectField";
import { DatePickerField } from "@/components/core/forms/DatePickerField";
import { aIso } from "@/components/core/forms/fechas";
import type { Option } from "@/components/core/forms/FieldProps";
import { TURNOS, type Turno } from "@/lib/admin";

interface Props {
	/** Recepcionista: ventanilla. Doctor: cédula, especialidad y consultorio. */
	perfil: "Recepcionista" | "Doctor";
	ventanillaActual?: number | null;
	/** "Matutino", "Vespertino" o null. */
	turnoActual?: string | null;
	especialidades?: { id: number; nombre: string }[];
	consultorios?: { id: number; texto: string }[];
}

// Valor de los select para no pedir cambio (el Select no maneja bien el valor vacío).
const SIN_CAMBIO = "-";
const conSinCambio = (opciones: Option[]): Option[] => [{ label: "Sin cambio", value: SIN_CAMBIO }, ...opciones];

interface Datos {
	nombre: string;
	apePat: string;
	apeMat: string;
	curp: string;
	fNac?: Date;
	ventanilla?: number;
	cedulaProfesional: string;
	idEspecialidad: string;
	idConsultorio: string;
	turno: string;
}

const VACIO: Datos = {
	nombre: "",
	apePat: "",
	apeMat: "",
	curp: "",
	fNac: undefined,
	ventanilla: undefined,
	cedulaProfesional: "",
	idEspecialidad: SIN_CAMBIO,
	idConsultorio: SIN_CAMBIO,
	turno: SIN_CAMBIO,
};

const elegido = (v: string) => (v && v !== SIN_CAMBIO ? v : undefined);
const numero = (v: string) => (elegido(v) ? Number(v) : undefined);

/** Formulario para pedir a la administración el cambio de datos sensibles; solo se mandan los llenos. */
export default function SolicitarCambio({
	perfil,
	ventanillaActual,
	turnoActual,
	especialidades = [],
	consultorios = [],
}: Props) {
	const form = useForm<Datos>({ defaultValues: VACIO });
	const doctor = perfil === "Doctor";

	return (
		<DialogoAccion
			boton={<><IconPencil />Solicitar cambio</>}
			variante="default"
			tamano="default"
			titulo="Solicitar cambio de datos"
			descripcion="Llena solo lo que quieres cambiar. Cada dato es una solicitud que revisa la administración."
			textoAccion="Enviar solicitud"
			exito="Solicitud de cambio enviada"
			form={form}
			enviar={() => {
				const datos = form.getValues();
				return actions.cuenta.solicitarCambio({
					nombre: datos.nombre,
					apePat: datos.apePat,
					apeMat: datos.apeMat,
					curp: datos.curp.toUpperCase(),
					fNac: aIso(datos.fNac),
					turno: elegido(datos.turno) as Turno | undefined,
					...(doctor
						? {
								cedulaProfesional: datos.cedulaProfesional,
								idEspecialidad: numero(datos.idEspecialidad),
								idConsultorio: numero(datos.idConsultorio),
							}
						: { ventanilla: datos.ventanilla }),
				});
			}}
		>
			<TextField name="nombre" label="Nombre" maxLength={50} />
			<div className="grid grid-cols-2 gap-3">
				<TextField name="apePat" label="Apellido paterno" maxLength={50} />
				<TextField name="apeMat" label="Apellido materno" maxLength={50} />
				<TextField name="curp" label="CURP" maxLength={18} minLength={18} inputClassName="font-mono uppercase" />
				<DatePickerField
					name="fNac"
					label="Fecha de nacimiento"
					placeholder="Sin cambio"
					startMonth={new Date(new Date().getFullYear() - 100, 0)}
					endMonth={new Date()}
					disabledDates={{ after: new Date() }}
				/>
				<SelectField
					name="turno"
					label="Turno"
					description={
						perfil === "Doctor"
							? "Si se aprueba, tus citas fuera del nuevo turno se cancelan."
							: turnoActual
								? `Ahora: ${turnoActual}`
								: undefined
					}
					options={conSinCambio(
						TURNOS.filter((t) => !turnoActual || !t.texto.startsWith(turnoActual)).map((t) => ({
							label: t.texto,
							value: t.valor,
						})),
					)}
				/>
				{doctor ? (
					<>
						<TextField
							name="cedulaProfesional"
							label="Cédula profesional"
							inputMode="numeric"
							pattern="\d{7,8}"
							maxLength={8}
							title="7 u 8 dígitos"
						/>
						<SelectField
							name="idEspecialidad"
							label="Especialidad"
							options={conSinCambio(especialidades.map((e) => ({ label: e.nombre, value: String(e.id) })))}
						/>
						<SelectField
							name="idConsultorio"
							label="Consultorio"
							options={conSinCambio(consultorios.map((c) => ({ label: c.texto, value: String(c.id) })))}
						/>
					</>
				) : (
					<TextField
						name="ventanilla"
						label="Ventanilla"
						description={ventanillaActual != null ? `Ahora: ${ventanillaActual}` : undefined}
						type="number"
						min="1"
						max="99"
						step="1"
					/>
				)}
			</div>
		</DialogoAccion>
	);
}
