import { useState } from "react";
import { actions } from "astro:actions";
import { toast } from "sonner";
import { IconCalendarX, IconLoader2 } from "@tabler/icons-react";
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

interface Props {
	idCita: number;
	curp: string;
	/** "Dr. … · lunes 7 de diciembre, 10:00", para confirmar que es la cita correcta. */
	resumen: string;
	pagada: boolean;
}

/** Cancela una cita en representación del doctor (estatus "Cancelada Doctor"). */
export default function CancelarPorDoctor({ idCita, curp, resumen, pagada }: Props) {
	const [abierta, setAbierta] = useState(false);
	const [enviando, setEnviando] = useState(false);

	async function confirmar() {
		setEnviando(true);
		const { data, error } = await actions.atencion.cancelarPorDoctor({ idCita, curp });
		if (error || !data || data.error) {
			setEnviando(false);
			toast.error(error?.message ?? data?.mensaje ?? "No se pudo cancelar la cita.");
			return;
		}
		toast.success("Cita cancelada en nombre del doctor");
		setTimeout(() => window.location.reload(), 1000);
	}

	return (
		<>
			<Button variant="outline" size="sm" onClick={() => setAbierta(true)}>
				<IconCalendarX />
				Cancelar por el doctor
			</Button>
			<AlertDialog
				open={abierta}
				onOpenChange={(open) => {
					if (!open && !enviando) setAbierta(false);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>¿Cancelar en nombre del doctor?</AlertDialogTitle>
						<AlertDialogDescription>
							{resumen}. La cita quedará como “Cancelada Doctor”
							{pagada
								? " y se reembolsará el 100 % del pago al paciente."
								: "; como no está pagada, no hay reembolso."}
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={enviando}>Volver</AlertDialogCancel>
						<AlertDialogAction variant="destructive" disabled={enviando} onClick={confirmar}>
							{enviando && <IconLoader2 className="animate-spin" />}
							Cancelar cita
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
