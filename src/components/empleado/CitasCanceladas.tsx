import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/core/ui/alert-dialog";
import type { CitaCancelada } from "@/lib/doctores";

interface Props {
	/** null: cerrado. */
	citas: CitaCancelada[] | null;
	titulo: string;
	/** Texto cuando no se canceló ninguna cita. */
	sinCitas: string;
	/** Quién tenía las citas, para el texto "Se cancelaron N citas de …". */
	deQuien: string;
	/** Con fecha además de la hora (si las citas pueden ser de varios días). */
	conFecha?: boolean;
}

const pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const formatoDia = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short" });

/** Muestra las citas que quedaron "Cancelada Doctor" para avisar a los pacientes; al cerrar recarga. */
export default function CitasCanceladas({ citas, titulo, sinCitas, deQuien, conFecha }: Props) {
	const recargar = () => window.location.reload();
	const cuando = (f: string) =>
		conFecha ? `${formatoDia.format(new Date(f.slice(0, 10) + "T00:00:00"))} ${f.slice(11, 16)}` : f.slice(11, 16);

	return (
		<AlertDialog
			open={citas !== null}
			onOpenChange={(open) => {
				if (!open) recargar();
			}}
		>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{titulo}</AlertDialogTitle>
					<AlertDialogDescription>
						{citas?.length
							? `Se cancelaron ${citas.length} ${citas.length === 1 ? "cita" : "citas"} de ${deQuien}. Avisa a los pacientes.`
							: sinCitas}
					</AlertDialogDescription>
				</AlertDialogHeader>
				{!!citas?.length && (
					<ul className="max-h-72 divide-y overflow-y-auto rounded-lg border text-sm">
						{citas.map((c) => (
							<li key={c.idCita} className="flex items-center gap-3 p-2.5">
								<span className={`${conFecha ? "w-24" : "w-12"} font-medium tabular-nums`}>{cuando(c.fecha)}</span>
								<div className="min-w-0 flex-1">
									<p className="truncate">{c.nombrePaciente}</p>
									<p className="text-xs text-muted-foreground">{c.curp}</p>
								</div>
								<span className="text-right text-xs text-muted-foreground">
									{c.montoReembolsado != null ? `Reembolso ${pesos.format(c.montoReembolsado)}` : "Sin pago"}
								</span>
							</li>
						))}
					</ul>
				)}
				<AlertDialogFooter>
					<AlertDialogAction onClick={recargar}>Entendido</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
