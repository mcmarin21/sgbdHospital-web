import { useState } from "react";
import { actions } from "astro:actions";
import { IconCalendarX } from "@tabler/icons-react";
import DialogoAccion from "@/components/empleado/DialogoAccion";
import { formatoMoneda } from "@/lib/citas";

type Origen = "PACIENTE" | "DOCTOR";

interface Props {
	idCita: number;
	curp: string;
	/** "Cita con … el lunes 7 dic, 10:00", para confirmar que es la cita correcta. */
	resumen: string;
	pagada: boolean;
	importe: number | null;
	/** Reembolso si cancela el paciente ahora (política de cancelación). */
	porcentajePaciente: 0 | 50 | 100;
}

const OPCIONES: { valor: Origen; texto: string }[] = [
	{ valor: "PACIENTE", texto: "A petición del paciente" },
	{ valor: "DOCTOR", texto: "Por el doctor o la administración" },
];

/** Cancela una cita a petición del paciente (con su política) o en representación del doctor o la administración. */
export default function CancelarCita({ idCita, curp, resumen, pagada, importe, porcentajePaciente }: Props) {
	const [origen, setOrigen] = useState<Origen>("PACIENTE");
	const porcentaje = !pagada ? 0 : origen === "DOCTOR" ? 100 : porcentajePaciente;
	const monto = importe != null ? (importe * porcentaje) / 100 : null;

	const efecto =
		origen === "DOCTOR"
			? "Quedará como “Cancelada Doctor” y se avisa al paciente."
			: pagada
				? "Quedará como “Cancelada por paciente”."
				: "Quedará como “Cancelada sin pago” (no cuenta como cita no pagada).";
	const reembolso = !pagada
		? "No está pagada: no hay reembolso."
		: porcentaje === 0
			? "Faltan menos de 24 horas: no hay reembolso."
			: `Se reembolsa el ${porcentaje} %${monto != null ? ` (${formatoMoneda(monto)})` : ""}.`;

	return (
		<DialogoAccion
			boton={<><IconCalendarX />Cancelar cita</>}
			titulo="¿Cancelar la cita?"
			descripcion={`${resumen}.`}
			textoAccion="Cancelar cita"
			destructiva
			exito={origen === "DOCTOR" ? "Cita cancelada en nombre del doctor o la administración" : "Cita cancelada a petición del paciente"}
			onAbrir={() => setOrigen("PACIENTE")}
			enviar={() => actions.atencion.cancelarCita({ idCita, curp, origen })}
		>
			<div className="flex gap-1 rounded-lg border p-1" role="radiogroup" aria-label="Quién cancela">
				{OPCIONES.map((o) => (
					<button
						key={o.valor}
						type="button"
						role="radio"
						aria-checked={origen === o.valor}
						onClick={() => setOrigen(o.valor)}
						className={`flex-1 rounded-md px-3 py-1 text-sm font-medium transition-colors ${
							origen === o.valor ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
						}`}
					>
						{o.texto}
					</button>
				))}
			</div>
			<p className="text-sm">
				{efecto} <span className="font-medium">{reembolso}</span>
			</p>
		</DialogoAccion>
	);
}
