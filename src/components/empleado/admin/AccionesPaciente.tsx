import { useState } from "react";
import { actions } from "astro:actions";
import { IconPencil, IconUserOff } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import DialogoAccion, { Campo, claseSelect } from "@/components/empleado/DialogoAccion";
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

/** Corregir los datos de identidad del paciente y darlo de baja (situación legal o fallecimiento). */
export default function AccionesPaciente({ actual, activo, fNacMin, fNacMax }: Props) {
	const [d, setD] = useState<Datos>(actual);
	const [motivo, setMotivo] = useState("");
	const cambiar = (campo: keyof Datos) => (e: { target: { value: string } }) =>
		setD((v) => ({ ...v, [campo]: campo === "curp" ? e.target.value.toUpperCase() : e.target.value }));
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
				onAbrir={() => setD(actual)}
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
				<Campo etiqueta="Nombre">
					<Input value={d.nombre} onChange={cambiar("nombre")} maxLength={50} required />
				</Campo>
				<div className="grid grid-cols-2 gap-3">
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
					onAbrir={() => setMotivo("")}
					enviar={() => actions.admin.bajaPaciente({ curp: actual.curp, idMotivoBaja: Number(motivo) })}
				>
					<Campo etiqueta="Motivo" nota="Las bajas voluntarias las hace el paciente desde su cuenta.">
						<select value={motivo} onChange={(e) => setMotivo(e.target.value)} className={claseSelect} required>
							<option value="">Elige…</option>
							{MOTIVOS_BAJA_ADMIN.map((m) => (
								<option key={m.id} value={m.id}>
									{m.texto}
								</option>
							))}
						</select>
					</Campo>
				</DialogoAccion>
			)}
		</div>
	);
}
