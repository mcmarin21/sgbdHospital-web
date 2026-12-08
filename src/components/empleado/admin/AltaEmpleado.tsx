import { useState } from "react";
import { actions } from "astro:actions";
import { IconUserPlus } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import DialogoAccion, { Campo, claseSelect } from "@/components/empleado/DialogoAccion";
import { TURNOS, type Opcion, type Turno } from "@/lib/admin";

interface Props {
	especialidades: Opcion[];
	/** Consultorios que no ocupa ningún doctor activo, por turno. */
	consultoriosLibres: Record<Turno, Opcion[]>;
	/** Fechas límite de nacimiento (18 a 100 años), "yyyy-MM-dd". */
	fNacMin: string;
	fNacMax: string;
}

const VACIO = {
	perfil: "Doctor" as "Doctor" | "Recepcionista",
	nombre: "",
	apePat: "",
	apeMat: "",
	curp: "",
	fNac: "",
	contrasena: "",
	turno: "MATUTINO" as Turno,
	cedulaProfesional: "",
	idEspecialidad: "",
	idConsultorio: "",
	ventanilla: "",
};

/** Alta de un doctor o de un recepcionista; al terminar abre su ficha. */
export default function AltaEmpleado({ especialidades, consultoriosLibres, fNacMin, fNacMax }: Props) {
	const [d, setD] = useState(VACIO);
	const cambiar = (campo: keyof typeof VACIO) => (e: { target: { value: string } }) =>
		setD((v) => ({
			...v,
			[campo]: campo === "curp" ? e.target.value.toUpperCase() : e.target.value,
			// El consultorio elegido puede no estar libre en el otro turno.
			...(campo === "turno" ? { idConsultorio: "" } : {}),
		}));
	const doctor = d.perfil === "Doctor";
	const consultorios = consultoriosLibres[d.turno];

	return (
		<DialogoAccion<{ numeroEmpleado: number }>
			boton={<><IconUserPlus />Dar de alta</>}
			variante="default"
			tamano="default"
			titulo="Dar de alta a un empleado"
			descripcion="Comparte con el empleado su número (lo verás al terminar) y la contraseña para que inicie sesión."
			textoAccion="Dar de alta"
			exito="Empleado dado de alta"
			onAbrir={() => setD(VACIO)}
			despues={(r) => {
				if (r?.numeroEmpleado) window.location.assign(`/empleado/admin/empleado/${r.numeroEmpleado}?nuevo=1`);
				else window.location.reload();
			}}
			enviar={() => {
				const comunes = {
					nombre: d.nombre,
					apePat: d.apePat,
					apeMat: d.apeMat,
					curp: d.curp,
					fNac: d.fNac,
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
			<div className="flex gap-1 rounded-lg border p-1" role="radiogroup" aria-label="Perfil">
				{(["Doctor", "Recepcionista"] as const).map((p) => (
					<button
						key={p}
						type="button"
						role="radio"
						aria-checked={d.perfil === p}
						onClick={() => setD((v) => ({ ...v, perfil: p }))}
						className={`flex-1 rounded-md px-3 py-1 text-sm font-medium transition-colors ${
							d.perfil === p ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
						}`}
					>
						{p}
					</button>
				))}
			</div>
			<div className="grid max-h-[55vh] grid-cols-2 gap-3 overflow-y-auto p-0.5">
				<div className="col-span-2">
					<Campo etiqueta="Nombre">
						<Input value={d.nombre} onChange={cambiar("nombre")} maxLength={50} required />
					</Campo>
				</div>
				<Campo etiqueta="Apellido paterno">
					<Input value={d.apePat} onChange={cambiar("apePat")} maxLength={50} required />
				</Campo>
				<Campo etiqueta="Apellido materno">
					<Input value={d.apeMat} onChange={cambiar("apeMat")} maxLength={50} required />
				</Campo>
				<Campo etiqueta="CURP">
					<Input
						value={d.curp}
						onChange={cambiar("curp")}
						minLength={18}
						maxLength={18}
						pattern="[A-Za-z0-9]{18}"
						title="18 letras y números"
						className="font-mono uppercase"
						required
					/>
				</Campo>
				<Campo etiqueta="Fecha de nacimiento">
					<Input type="date" value={d.fNac} onChange={cambiar("fNac")} min={fNacMin} max={fNacMax} required />
				</Campo>
				<Campo etiqueta="Contraseña" nota="8 a 20 caracteres, al menos 2 números">
					<Input
						value={d.contrasena}
						onChange={cambiar("contrasena")}
						minLength={8}
						maxLength={20}
						pattern="(?:\D*\d){2}.*"
						title="Al menos 2 números"
						autoComplete="new-password"
						required
					/>
				</Campo>
				<Campo etiqueta="Turno">
					<select value={d.turno} onChange={cambiar("turno")} className={claseSelect}>
						{TURNOS.map((t) => (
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
								value={d.cedulaProfesional}
								onChange={cambiar("cedulaProfesional")}
								inputMode="numeric"
								pattern="\d{7,8}"
								maxLength={8}
								title="7 u 8 dígitos"
								required
							/>
						</Campo>
						<Campo etiqueta="Especialidad">
							<select value={d.idEspecialidad} onChange={cambiar("idEspecialidad")} className={claseSelect} required>
								<option value="">Elige…</option>
								{especialidades.map((e) => (
									<option key={e.id} value={e.id}>
										{e.texto}
									</option>
								))}
							</select>
						</Campo>
						<div className="col-span-2">
							<Campo
								etiqueta="Consultorio"
								nota={consultorios.length ? "Solo los libres en ese turno" : "No hay consultorios libres en ese turno"}
							>
								<select value={d.idConsultorio} onChange={cambiar("idConsultorio")} className={claseSelect} required>
									<option value="">Elige…</option>
									{consultorios.map((c) => (
										<option key={c.id} value={c.id}>
											{c.texto}
										</option>
									))}
								</select>
							</Campo>
						</div>
					</>
				) : (
					<Campo etiqueta="Ventanilla">
						<Input
							type="number"
							min="1"
							max="99"
							step="1"
							value={d.ventanilla}
							onChange={cambiar("ventanilla")}
							required
						/>
					</Campo>
				)}
			</div>
		</DialogoAccion>
	);
}
