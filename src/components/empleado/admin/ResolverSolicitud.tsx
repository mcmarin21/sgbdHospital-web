import { actions } from "astro:actions";
import { IconCheck, IconX } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";

interface Props {
	tipo: "cambio" | "vacaciones";
	idSolicitud: number;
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
	vacaciones: {
		aprobar: "Se revisa que el doctor no tenga citas en esas fechas; durante el periodo no se le podrán agendar.",
		rechazar: "El doctor seguirá disponible en esas fechas.",
	},
};

/** Aprobar o rechazar una solicitud de un empleado; al terminar recarga la página. */
export default function ResolverSolicitud({ tipo, idSolicitud, resumen, puedeAprobar = true, motivoNoAprobar }: Props) {
	const enviar = (aprobar: boolean) => () =>
		tipo === "cambio"
			? actions.admin.resolverCambio({ idSolicitud, aprobar })
			: actions.admin.resolverVacaciones({ idSolicitud, aprobar });

	return (
		<div className="flex gap-2" title={puedeAprobar ? undefined : motivoNoAprobar}>
			<DialogoAccion
				boton={<><IconCheck />Aprobar</>}
				variante="default"
				deshabilitado={!puedeAprobar}
				titulo="¿Aprobar la solicitud?"
				descripcion={`${resumen}. ${TEXTOS[tipo].aprobar}`}
				textoAccion="Aprobar"
				exito="Solicitud aprobada"
				enviar={enviar(true)}
			/>
			<DialogoAccion
				boton={<><IconX />Rechazar</>}
				destructiva
				titulo="¿Rechazar la solicitud?"
				descripcion={`${resumen}. ${TEXTOS[tipo].rechazar}`}
				textoAccion="Rechazar"
				exito="Solicitud rechazada"
				enviar={enviar(false)}
			/>
		</div>
	);
}
