import { useState } from "react";
import { actions } from "astro:actions";
import { IconCheck, IconX } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import CitasCanceladas from "@/components/empleado/CitasCanceladas";
import type { CitaCancelada } from "@/lib/doctores";

interface Props {
	tipo: "cambio" | "vacaciones";
	idSolicitud: number;
	/** Campo del cambio de datos (p. ej. "turno"); cambia el texto de confirmación. */
	campo?: string;
	nombreEmpleado: string;
	/** Qué se pide, para el texto de confirmación (p. ej. "Ana López: CURP → …"). */
	resumen: string;
	/** Si no, solo se puede rechazar (p. ej. vacaciones cuyo periodo ya empezó). */
	puedeAprobar?: boolean;
	motivoNoAprobar?: string;
}

const TEXTOS = {
	cambio: {
		aprobar: "Se cambia el dato del empleado. Antes se revisa que no choque con otro (CURP, cédula, consultorio o ventanilla).",
		rechazar: "El dato del empleado queda como está.",
	},
	turno: {
		aprobar:
			"Se revisa que su consultorio o ventanilla esté libre en el nuevo turno. Si es doctor, sus citas fuera del nuevo turno se cancelan como “Cancelada Doctor” y se reembolsan las pagadas.",
		rechazar: "El empleado sigue en su turno.",
	},
	vacaciones: {
		aprobar: "Se revisa que el doctor no tenga citas en esas fechas; durante el periodo no se le podrán agendar.",
		rechazar: "El doctor seguirá disponible en esas fechas.",
	},
};

/** Aprobar o rechazar una solicitud de un empleado; al terminar recarga la página. */
export default function ResolverSolicitud({
	tipo,
	idSolicitud,
	campo,
	nombreEmpleado,
	resumen,
	puedeAprobar = true,
	motivoNoAprobar,
}: Props) {
	const [canceladas, setCanceladas] = useState<CitaCancelada[] | null>(null);
	const textos = TEXTOS[campo === "turno" ? "turno" : tipo];

	return (
		<div className="flex gap-2" title={puedeAprobar ? undefined : motivoNoAprobar}>
			<DialogoAccion
				boton={<><IconCheck />Aprobar</>}
				variante="default"
				deshabilitado={!puedeAprobar}
				titulo="¿Aprobar la solicitud?"
				descripcion={`${resumen}. ${textos.aprobar}`}
				textoAccion="Aprobar"
				exito="Solicitud aprobada"
				enviar={() =>
					tipo === "cambio"
						? actions.admin.resolverCambio({ idSolicitud, aprobar: true })
						: actions.admin.resolverVacaciones({ idSolicitud, aprobar: true })
				}
				despues={(r) => {
					// Solo un cambio de turno de un doctor cancela citas; si hubo, se muestran para avisar.
					const citas = (r as { citasCanceladas?: CitaCancelada[] } | undefined)?.citasCanceladas;
					if (citas?.length) setCanceladas(citas);
					else window.location.reload();
				}}
			/>
			<DialogoAccion
				boton={<><IconX />Rechazar</>}
				destructiva
				titulo="¿Rechazar la solicitud?"
				descripcion={`${resumen}. ${textos.rechazar}`}
				textoAccion="Rechazar"
				exito="Solicitud rechazada"
				enviar={() =>
					tipo === "cambio"
						? actions.admin.resolverCambio({ idSolicitud, aprobar: false })
						: actions.admin.resolverVacaciones({ idSolicitud, aprobar: false })
				}
			/>
			<CitasCanceladas
				citas={canceladas}
				titulo="Turno actualizado"
				deQuien={nombreEmpleado}
				sinCitas=""
				conFecha
			/>
		</div>
	);
}
