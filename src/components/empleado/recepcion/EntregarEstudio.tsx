import { useState } from "react";
import { actions } from "astro:actions";
import { toast } from "sonner";
import { IconLoader2, IconPackageExport } from "@tabler/icons-react";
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
	idEstudio: number;
	estudio: string;
	persona: string;
	/** Por qué todavía no o ya no se puede entregar; null si se puede. */
	bloqueo: string | null;
}

/** Registra que la persona recogió los resultados del estudio. */
export default function EntregarEstudio({ idEstudio, estudio, persona, bloqueo }: Props) {
	const [abierta, setAbierta] = useState(false);
	const [enviando, setEnviando] = useState(false);

	async function confirmar() {
		setEnviando(true);
		const { data, error } = await actions.estudios.entregar({ idEstudio });
		if (error || !data || data.error) {
			setEnviando(false);
			toast.error(error?.message ?? data?.mensaje ?? "No se pudo registrar la entrega.");
			return;
		}
		toast.success("Resultados entregados");
		setTimeout(() => window.location.reload(), 1000);
	}

	return (
		<>
			<Button size="sm" onClick={() => setAbierta(true)} disabled={!!bloqueo} title={bloqueo ?? undefined}>
				<IconPackageExport />
				Entregar
			</Button>
			<AlertDialog
				open={abierta}
				onOpenChange={(open) => {
					if (!open && !enviando) setAbierta(false);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>¿Entregar resultados?</AlertDialogTitle>
						<AlertDialogDescription>
							{estudio} de {persona}. Revisa la identificación de quien recoge; el estudio quedará como
							“Entregado”.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={enviando}>Volver</AlertDialogCancel>
						<AlertDialogAction disabled={enviando} onClick={confirmar}>
							{enviando && <IconLoader2 className="animate-spin" />}
							Entregar
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}
