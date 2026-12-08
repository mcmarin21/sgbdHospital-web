import { useEffect } from "react";
import { actions } from "astro:actions";
import { useForm, useWatch } from "react-hook-form";
import { IconUserPlus } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { TextField } from "@/components/core/forms/TextField";
import { SelectField } from "@/components/core/forms/SelectField";
import { DatePickerField } from "@/components/core/forms/DatePickerField";
import { RadioGroupField } from "@/components/core/forms/RadioGroupField";
import { aFecha, aIso } from "@/components/core/forms/fechas";
import { TURNOS, type Opcion, type Turno } from "@/lib/admin";

interface Props {
	especialidades: Opcion[];
	/** Consultorios que no ocupa ningún doctor activo, por turno. */
	consultoriosLibres: Record<Turno, Opcion[]>;
	/** Fechas límite de nacimiento (18 a 100 años), "yyyy-MM-dd". */
	fNacMin: string;
	fNacMax: string;
}

interface Datos {
	perfil: "Doctor" | "Recepcionista";
	nombre: string;
	apePat: string;
	apeMat: string;
	curp: string;
	fNac?: Date;
	contrasena: string;
	turno: Turno;
	cedulaProfesional: string;
	idEspecialidad: string;
	idConsultorio: string;
	ventanilla?: number;
}

const VACIO: Datos = {
	perfil: "Doctor",
	nombre: "",
	apePat: "",
	apeMat: "",
	curp: "",
	fNac: undefined,
	contrasena: "",
	turno: "MATUTINO",
	cedulaProfesional: "",
	idEspecialidad: "",
	idConsultorio: "",
	ventanilla: undefined,
};

const opciones = (lista: Opcion[]) => lista.map((o) => ({ label: o.texto, value: String(o.id) }));

/** Alta de un doctor o de un recepcionista; al terminar abre su ficha. */
export default function AltaEmpleado({ especialidades, consultoriosLibres, fNacMin, fNacMax }: Props) {
	const form = useForm<Datos>({ defaultValues: VACIO });
	const [perfil, turno] = useWatch({ control: form.control, name: ["perfil", "turno"] });
	const doctor = perfil === "Doctor";
	const consultorios = consultoriosLibres[turno];
	const min = aFecha(fNacMin)!;
	const max = aFecha(fNacMax)!;

	// El consultorio elegido puede no estar libre en el otro turno.
	useEffect(() => {
		const sub = form.watch((_, { name }) => {
			if (name === "turno") form.setValue("idConsultorio", "");
		});
		return () => sub.unsubscribe();
	}, [form]);

	return (
		<DialogoAccion<{ numeroEmpleado: number }>
			boton={<><IconUserPlus />Dar de alta</>}
			variante="default"
			tamano="default"
			titulo="Dar de alta a un empleado"
			descripcion="Comparte con el empleado su número (lo verás al terminar) y la contraseña para que inicie sesión."
			textoAccion="Dar de alta"
			exito="Empleado dado de alta"
			form={form}
			despues={(r) => {
				if (r?.numeroEmpleado) window.location.assign(`/empleado/admin/empleado/${r.numeroEmpleado}?nuevo=1`);
				else window.location.reload();
			}}
			enviar={() => {
				const d = form.getValues();
				const comunes = {
					nombre: d.nombre,
					apePat: d.apePat,
					apeMat: d.apeMat,
					curp: d.curp.toUpperCase(),
					fNac: aIso(d.fNac),
					contrasena: d.contrasena,
					turno: d.turno,
				};
				return doctor
					? actions.admin.altaDoctor({
							...comunes,
							cedulaProfesional: d.cedulaProfesional,
							idEspecialidad: Number(d.idEspecialidad),
							idConsultorio: Number(d.idConsultorio),
						})
					: actions.admin.altaRecepcionista({ ...comunes, ventanilla: Number(d.ventanilla) });
			}}
		>
			<RadioGroupField
				name="perfil"
				label="Perfil"
				hideLabel
				orientation="horizontal"
				options={[
					{ label: "Doctor", value: "Doctor" },
					{ label: "Recepcionista", value: "Recepcionista" },
				]}
			/>
			<div className="grid max-h-[55vh] grid-cols-2 gap-3 overflow-y-auto p-0.5">
				<TextField name="nombre" label="Nombre" className="col-span-2" maxLength={50} required />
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
					startMonth={min}
					endMonth={max}
					disabledDates={[{ before: min }, { after: max }]}
					required
				/>
				<TextField
					name="contrasena"
					label="Contraseña"
					description="8 a 20 caracteres, al menos 2 números"
					minLength={8}
					maxLength={20}
					pattern="(?:\D*\d){2}.*"
					title="Al menos 2 números"
					autoComplete="new-password"
					required
				/>
				<SelectField name="turno" label="Turno" options={TURNOS.map((t) => ({ label: t.texto, value: t.valor }))} />
				{doctor ? (
					<>
						<TextField
							name="cedulaProfesional"
							label="Cédula profesional"
							inputMode="numeric"
							pattern="\d{7,8}"
							maxLength={8}
							title="7 u 8 dígitos"
							required
						/>
						<SelectField
							name="idEspecialidad"
							label="Especialidad"
							placeholder="Elige…"
							options={opciones(especialidades)}
							required
						/>
						<SelectField
							name="idConsultorio"
							label="Consultorio"
							className="col-span-2"
							description={
								consultorios.length ? "Solo los libres en ese turno" : "No hay consultorios libres en ese turno"
							}
							placeholder="Elige…"
							options={opciones(consultorios)}
							required
						/>
					</>
				) : (
					<TextField name="ventanilla" label="Ventanilla" type="number" min="1" max="99" step="1" required />
				)}
			</div>
		</DialogoAccion>
	);
}
