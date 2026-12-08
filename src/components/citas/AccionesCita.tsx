import { useState } from "react";
import { actions } from "astro:actions";
import { toast } from "sonner";
import {
	IconCalendarX,
	IconCreditCard,
	IconLoader2,
} from "@tabler/icons-react";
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
import { Toaster } from "@/components/core/ui/sonner";

type Accion = "pagar" | "cancelar";

interface Props {
	idCita: number;
	puedePagar: boolean;
	puedeCancelar: boolean;
	/** Importe formateado, p. ej. "$500.00". */
	importe: string;
	/** Texto con lo que pasará con el dinero si cancela ahora. */
	avisoReembolso: string;
}

const TEXTOS: Record<
	Accion,
	{ titulo: string; confirmar: string; exito: string }
> = {
	pagar: {
		titulo: "¿Pagar esta cita?",
		confirmar: "Pagar",
		exito: "Pago registrado",
	},
	cancelar: {
		titulo: "¿Cancelar esta cita?",
		confirmar: "Sí, cancelar cita",
		exito: "Cita cancelada",
	},
};

export default function AccionesCita({
	idCita,
	puedePagar,
	puedeCancelar,
	importe,
	avisoReembolso,
}: Props) {
	// La acción se conserva al cerrar para que el texto no cambie durante la animación.
	const [accion, setAccion] = useState<Accion>("pagar");
	const [abierta, setAbierta] = useState(false);
	const [enviando, setEnviando] = useState(false);

	if (!puedePagar && !puedeCancelar) return null;

	async function confirmar() {
		setEnviando(true);
		const { data, error } = await actions.cita[accion]({ idCita });
		const mensaje =
			error?.message ?? data?.mensaje ?? "No se pudo completar la acción.";

		if (error || data?.error) {
			toast.error(mensaje);
			setEnviando(false);
			setAbierta(false);
			return;
		}

		toast.success(data?.mensaje || TEXTOS[accion].exito);
		// Recarga para mostrar el nuevo estado que calcula el server (con pausa para que se lea el aviso).
		setTimeout(() => window.location.reload(), 1200);
	}

	const descripcion =
		accion === "pagar"
			? `Se registrará el pago de ${importe} para esta cita.`
			: `${avisoReembolso} Esta acción no se puede deshacer.`;

	return (
		<>
			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				{puedeCancelar && (
					<Button
						type="button"
						variant="destructive"
						size="lg"
						onClick={() => {
							setAccion("cancelar");
							setAbierta(true);
						}}
					>
						<IconCalendarX />
						Cancelar cita
					</Button>
				)}
				{puedePagar && (
					<Button
						type="button"
						size="lg"
						onClick={() => {
							setAccion("pagar");
							setAbierta(true);
						}}
					>
						<IconCreditCard />
						Pagar cita
					</Button>
				)}
			</div>

			<AlertDialog
				open={abierta}
				onOpenChange={(open) => {
					if (!open && !enviando) setAbierta(false);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							{TEXTOS[accion].titulo}
						</AlertDialogTitle>
						<AlertDialogDescription>{descripcion}</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={enviando}>Volver</AlertDialogCancel>
						<AlertDialogAction
							variant={accion === "cancelar" ? "destructive" : "default"}
							disabled={enviando}
							onClick={confirmar}
						>
							{enviando && <IconLoader2 className="animate-spin" />}
							{TEXTOS[accion].confirmar}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<Toaster position="top-center" richColors />
		</>
	);
}
