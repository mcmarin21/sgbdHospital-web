import { useState } from "react";
import { actions } from "astro:actions";
import { IconAlertCircle, IconLoader2, IconUserOff } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";
import { Input } from "@/components/core/ui/input";
import { Alert, AlertDescription } from "@/components/core/ui/alert";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/core/ui/alert-dialog";

/** Baja voluntaria: irreversible para esta sesión; se confirma con la contraseña. */
export default function SeccionBaja() {
	const [abierto, setAbierto] = useState(false);
	const [contrasena, setContrasena] = useState("");
	const [enviando, setEnviando] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function confirmar(e: React.FormEvent) {
		e.preventDefault();
		if (!contrasena) return;
		setEnviando(true);
		setError(null);
		const { data, error: errorAccion } = await actions.perfil.darDeBaja({ contrasena });
		if (errorAccion || !data || data.error) {
			setEnviando(false);
			setError(errorAccion?.message ?? data?.mensaje ?? "No se pudo dar de baja la cuenta.");
			return;
		}
		window.location.href = "/account/login?baja=1";
	}

	return (
		<section className="flex flex-col gap-4 rounded-xl border border-destructive/40 bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h2 className="text-lg font-semibold text-destructive">Dar de baja mi cuenta</h2>
				<p className="mt-1 text-sm text-muted-foreground">
					Ya no podrás iniciar sesión ni agendar citas. Antes debes cancelar tus citas pendientes.
				</p>
			</div>
			<Button type="button" variant="destructive" onClick={() => setAbierto(true)}>
				<IconUserOff />
				Dar de baja
			</Button>

			<AlertDialog
				open={abierto}
				onOpenChange={(open) => {
					if (enviando) return;
					setAbierto(open);
					if (!open) {
						setContrasena("");
						setError(null);
					}
				}}
			>
				<AlertDialogContent>
					<form onSubmit={confirmar} className="contents">
						<AlertDialogHeader>
							<AlertDialogTitle>¿Dar de baja tu cuenta?</AlertDialogTitle>
							<AlertDialogDescription>
								Esta acción no se puede deshacer desde aquí. Escribe tu contraseña para confirmar.
							</AlertDialogDescription>
						</AlertDialogHeader>
						<Input
							type="password"
							aria-label="Contraseña"
							placeholder="Contraseña"
							autoComplete="current-password"
							value={contrasena}
							disabled={enviando}
							onChange={(e) => setContrasena(e.target.value)}
						/>
						{error && (
							<Alert variant="destructive">
								<IconAlertCircle />
								<AlertDescription>{error}</AlertDescription>
							</Alert>
						)}
						<AlertDialogFooter>
							<AlertDialogCancel disabled={enviando}>Volver</AlertDialogCancel>
							<Button type="submit" variant="destructive" disabled={!contrasena || enviando}>
								{enviando && <IconLoader2 className="animate-spin" />}
								Sí, dar de baja
							</Button>
						</AlertDialogFooter>
					</form>
				</AlertDialogContent>
			</AlertDialog>
		</section>
	);
}
