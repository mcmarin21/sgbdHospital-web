import { useState } from "react";
import { actions } from "astro:actions";
import { IconPencil } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import DialogoAccion, { Campo, claseSelect } from "@/components/empleado/DialogoAccion";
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

const VACIO = {
	nombre: "",
	apePat: "",
	apeMat: "",
	curp: "",
	fNac: "",
	ventanilla: "",
	cedulaProfesional: "",
	idEspecialidad: "",
	idConsultorio: "",
	turno: "",
};

const numero = (v: string) => (v ? Number(v) : undefined);

/** Formulario para pedir a la administración el cambio de datos sensibles; solo se mandan los llenos. */
export default function SolicitarCambio({
	perfil,
	ventanillaActual,
	turnoActual,
	especialidades = [],
	consultorios = [],
}: Props) {
	const [datos, setDatos] = useState(VACIO);
	const cambiar = (campo: keyof typeof VACIO) => (e: { target: { value: string } }) =>
		setDatos((d) => ({ ...d, [campo]: campo === "curp" ? e.target.value.toUpperCase() : e.target.value }));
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
			onAbrir={() => setDatos(VACIO)}
			enviar={() =>
				actions.cuenta.solicitarCambio({
					nombre: datos.nombre,
					apePat: datos.apePat,
					apeMat: datos.apeMat,
					curp: datos.curp,
					fNac: datos.fNac,
					turno: (datos.turno || undefined) as Turno | undefined,
					...(doctor
						? {
								cedulaProfesional: datos.cedulaProfesional,
								idEspecialidad: numero(datos.idEspecialidad),
								idConsultorio: numero(datos.idConsultorio),
							}
						: { ventanilla: numero(datos.ventanilla) }),
				})
			}
		>
			<Campo etiqueta="Nombre">
				<Input value={datos.nombre} onChange={cambiar("nombre")} maxLength={50} />
			</Campo>
			<div className="grid grid-cols-2 gap-3">
				<Campo etiqueta="Apellido paterno">
					<Input value={datos.apePat} onChange={cambiar("apePat")} maxLength={50} />
				</Campo>
				<Campo etiqueta="Apellido materno">
					<Input value={datos.apeMat} onChange={cambiar("apeMat")} maxLength={50} />
				</Campo>
				<Campo etiqueta="CURP">
					<Input value={datos.curp} onChange={cambiar("curp")} maxLength={18} minLength={18} className="font-mono uppercase" />
				</Campo>
				<Campo etiqueta="Fecha de nacimiento">
					<Input type="date" value={datos.fNac} onChange={cambiar("fNac")} />
				</Campo>
				<Campo
					etiqueta="Turno"
					nota={
						perfil === "Doctor"
							? "Si se aprueba, tus citas fuera del nuevo turno se cancelan."
							: turnoActual
								? `Ahora: ${turnoActual}`
								: undefined
					}
				>
					<select value={datos.turno} onChange={cambiar("turno")} className={claseSelect}>
						<option value="">Sin cambio</option>
						{TURNOS.filter((t) => !turnoActual || !t.texto.startsWith(turnoActual)).map((t) => (
							<option key={t.valor} value={t.valor}>
								{t.texto}
							</option>
						))}
					</select>
				</Campo>
				{doctor ? (
					<>
						<Campo etiqueta="Cédula profesional">
							<Input
								value={datos.cedulaProfesional}
								onChange={cambiar("cedulaProfesional")}
								inputMode="numeric"
								pattern="\d{7,8}"
								maxLength={8}
								title="7 u 8 dígitos"
							/>
						</Campo>
						<Campo etiqueta="Especialidad">
							<select value={datos.idEspecialidad} onChange={cambiar("idEspecialidad")} className={claseSelect}>
								<option value="">Sin cambio</option>
								{especialidades.map((e) => (
									<option key={e.id} value={e.id}>
										{e.nombre}
									</option>
								))}
							</select>
						</Campo>
						<Campo etiqueta="Consultorio">
							<select value={datos.idConsultorio} onChange={cambiar("idConsultorio")} className={claseSelect}>
								<option value="">Sin cambio</option>
								{consultorios.map((c) => (
									<option key={c.id} value={c.id}>
										{c.texto}
									</option>
								))}
							</select>
						</Campo>
					</>
				) : (
					<Campo etiqueta="Ventanilla" nota={ventanillaActual != null ? `Ahora: ${ventanillaActual}` : undefined}>
						<Input type="number" min="1" max="99" step="1" value={datos.ventanilla} onChange={cambiar("ventanilla")} />
					</Campo>
				)}
			</div>
		</DialogoAccion>
	);
}
