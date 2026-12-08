import { useState } from "react";
import { actions } from "astro:actions";
import { IconClockEdit, IconUserOff } from "@tabler/icons-react";
import DialogoAccion, { Campo, claseSelect } from "@/components/empleado/DialogoAccion";
import CitasCanceladas from "@/components/empleado/CitasCanceladas";
import { TURNOS, type AccionEmpleado, type Turno } from "@/lib/admin";
import type { CitaCancelada } from "@/lib/doctores";

interface Props {
	numeroEmpleado: number;
	nombre: string;
	perfil: string;
	/** "Matutino", "Vespertino" o null. */
	turno: string | null;
	/** El administrador no puede darse de baja a sí mismo. */
	esYo: boolean;
}

/** Cambio de turno y baja de un empleado activo; muestra las citas que se cancelaron. */
export default function AccionesEmpleado({ numeroEmpleado, nombre, perfil, turno, esYo }: Props) {
	const otro: Turno = turno === "Matutino" ? "VESPERTINO" : "MATUTINO";
	const [nuevo, setNuevo] = useState<Turno>(otro);
	const [resultado, setResultado] = useState<{ titulo: string; citas: CitaCancelada[] } | null>(null);
	const doctor = perfil === "Doctor";
	const mostrar = (titulo: string) => (r: AccionEmpleado | undefined) => {
		// Solo los doctores tienen citas; para los demás basta con recargar.
		if (doctor) setResultado({ titulo, citas: r?.citasCanceladas ?? [] });
		else window.location.reload();
	};

	return (
		<div className="flex flex-wrap gap-2">
			<DialogoAccion<AccionEmpleado>
				boton={<><IconClockEdit />Cambiar turno</>}
				titulo="Cambiar turno"
				descripcion={
					doctor
						? `${nombre}. Sus citas pendientes que queden fuera del nuevo turno se cancelan como “Cancelada Doctor” y se reembolsan las pagadas.`
						: `${nombre}. Su ventanilla debe estar libre en el nuevo turno.`
				}
				textoAccion="Cambiar turno"
				exito="Turno actualizado"
				onAbrir={() => setNuevo(otro)}
				enviar={() => actions.admin.cambiarTurno({ numeroEmpleado, turno: nuevo })}
				despues={mostrar("Turno actualizado")}
			>
				<Campo etiqueta="Nuevo turno" nota={turno ? `Ahora: ${turno}` : "Sin turno asignado"}>
					<select value={nuevo} onChange={(e) => setNuevo(e.target.value as Turno)} className={claseSelect}>
						{TURNOS.map((t) => (
							<option key={t.valor} value={t.valor}>
								{t.texto}
							</option>
						))}
					</select>
				</Campo>
			</DialogoAccion>
			<DialogoAccion<AccionEmpleado>
				boton={<><IconUserOff />Dar de baja</>}
				deshabilitado={esYo}
				destructiva
				titulo="¿Dar de baja a este empleado?"
				descripcion={
					doctor
						? `${nombre} ya no podrá iniciar sesión. Todas sus citas pendientes se cancelan como “Cancelada Doctor” y se reembolsan las pagadas.`
						: `${nombre} ya no podrá iniciar sesión.`
				}
				textoAccion="Dar de baja"
				exito="Empleado dado de baja"
				enviar={() => actions.admin.bajaEmpleado({ numeroEmpleado })}
				despues={mostrar("Empleado dado de baja")}
			/>
			<CitasCanceladas
				citas={resultado?.citas ?? null}
				titulo={resultado?.titulo ?? ""}
				deQuien={nombre}
				sinCitas={`${nombre} no tenía citas pendientes afectadas.`}
				conFecha
			/>
		</div>
	);
}
