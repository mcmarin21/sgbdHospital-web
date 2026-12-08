import { useState } from "react";
import { actions } from "astro:actions";
import { toast } from "sonner";
import { IconCheck, IconLoader2, IconX } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/core/ui/alert-dialog";
import type { CitaCancelada } from "@/lib/doctores";
import CitasCanceladas from "@/components/empleado/CitasCanceladas";

interface Props {
	idSolicitud: number;
	nombreDoctor: string;
	/** "lunes 7 de diciembre", día de la emergencia. */
	dia: string;
	/** Solo se aprueba el mismo día de la emergencia. */
	deHoy: boolean;
}


/** Aprueba o rechaza la emergencia de un doctor; al aprobar muestra las citas que se cancelaron. */
export default function ResolverEmergencia({ idSolicitud, nombreDoctor, dia, deHoy }: Props) {
	const [accion, setAccion] = useState<"aprobar" | "rechazar" | null>(null);
	const [enviando, setEnviando] = useState(false);
	const [canceladas, setCanceladas] = useState<CitaCancelada[] | null>(null);

	async function confirmar() {
		const aprobar = accion === "aprobar";
		setEnviando(true);
		const { data, error } = await actions.emergencias.resolver({ idSolicitud, aprobar });
		setEnviando(false);
		if (error || !data || data.error) {
			toast.error(error?.message ?? data?.mensaje ?? "No se pudo resolver la emergencia.");
			return;
		}
		setAccion(null);
		if (aprobar) {
			toast.success("Emergencia aprobada");
			setCanceladas(data.data?.citasCanceladas ?? []);
		} else {
			toast.success("Emergencia rechazada");
			setTimeout(() => window.location.reload(), 1000);
		}
	}

	return (
		<>
			<div className="flex gap-2">
				<Button
					size="sm"
					onClick={() => setAccion("aprobar")}
					disabled={!deHoy}
					title={deHoy ? undefined : "Solo se aprueba el mismo día de la emergencia"}
				>
					<IconCheck />
					Aprobar
				</Button>
				<Button variant="outline" size="sm" onClick={() => setAccion("rechazar")}>
					<IconX />
					Rechazar
				</Button>
			</div>

			<AlertDialog
				open={accion !== null}
				onOpenChange={(open) => {
					if (!open && !enviando) setAccion(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							{accion === "aprobar" ? "¿Aprobar la emergencia?" : "¿Rechazar la emergencia?"}
						</AlertDialogTitle>
						<AlertDialogDescription>
							{nombreDoctor} · {dia}.{" "}
							{accion === "aprobar"
								? "Se cancelarán como “Cancelada Doctor” todas sus citas pendientes de hoy y se reembolsará el 100 % de las que estén pagadas."
								: "El doctor conservará sus citas de hoy."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={enviando}>Volver</AlertDialogCancel>
						<AlertDialogAction
							variant={accion === "aprobar" ? "default" : "destructive"}
							disabled={enviando}
							onClick={confirmar}
						>
							{enviando && <IconLoader2 className="animate-spin" />}
							{accion === "aprobar" ? "Aprobar" : "Rechazar"}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<CitasCanceladas
				citas={canceladas}
				titulo="Emergencia aprobada"
				deQuien={nombreDoctor}
				sinCitas={`${nombreDoctor} no tenía citas pendientes hoy.`}
			/>
		</>
	);
}
