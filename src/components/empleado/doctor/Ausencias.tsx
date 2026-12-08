import { useState } from "react";
import { actions } from "astro:actions";
import { addMonths, format } from "date-fns";
import { IconAlertTriangle, IconBeach } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import { Textarea } from "@/components/core/ui/textarea";
import DialogoAccion, { Campo } from "@/components/empleado/recepcion/almacen/DialogoAccion";

/** Aviso de emergencia de hoy; recepción lo resuelve. */
export function NotificarEmergencia({ bloqueo }: { bloqueo: string | null }) {
	const [motivo, setMotivo] = useState("");
	return (
		<DialogoAccion
			boton={<><IconAlertTriangle />Avisar emergencia</>}
			variante="destructive"
			tamano="default"
			deshabilitado={!!bloqueo}
			titulo="Avisar una emergencia"
			descripcion="Si recepción la aprueba, se cancelan tus citas de hoy y se reembolsa a los pacientes que ya pagaron."
			textoAccion="Avisar"
			destructiva
			exito="Emergencia notificada a recepción"
			onAbrir={() => setMotivo("")}
			enviar={() => actions.ausencias.notificarEmergencia({ motivo })}
		>
			<Campo etiqueta="Motivo">
				<Textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={200} rows={3} required autoFocus />
			</Campo>
		</DialogoAccion>
	);
}

/** Solicitud de vacaciones: entre 1 y 5 meses de anticipación. */
export function SolicitarVacaciones() {
	const hoy = new Date();
	const min = format(addMonths(hoy, 1), "yyyy-MM-dd");
	const max = format(addMonths(hoy, 5), "yyyy-MM-dd");
	const [fInicio, setFInicio] = useState("");
	const [fFin, setFFin] = useState("");
	return (
		<DialogoAccion
			boton={<><IconBeach />Solicitar vacaciones</>}
			variante="default"
			tamano="default"
			titulo="Solicitar vacaciones"
			descripcion="El inicio debe estar entre 1 y 5 meses a partir de hoy y no debes tener citas en esas fechas. La administración aprueba la solicitud."
			textoAccion="Enviar solicitud"
			exito="Solicitud de vacaciones enviada"
			onAbrir={() => {
				setFInicio("");
				setFFin("");
			}}
			enviar={() => actions.ausencias.solicitarVacaciones({ fInicio, fFin })}
		>
			<div className="grid grid-cols-2 gap-3">
				<Campo etiqueta="Desde">
					<Input
						type="date"
						min={min}
						max={max}
						value={fInicio}
						onChange={(e) => {
							setFInicio(e.target.value);
							if (fFin && fFin < e.target.value) setFFin(e.target.value);
						}}
						required
					/>
				</Campo>
				<Campo etiqueta="Hasta">
					<Input type="date" min={fInicio || min} value={fFin} onChange={(e) => setFFin(e.target.value)} required />
				</Campo>
			</div>
		</DialogoAccion>
	);
}
