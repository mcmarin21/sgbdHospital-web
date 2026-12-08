import { useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { IconLoader2 } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/core/ui/alert-dialog";

type Resultado<T> = { data?: { error: boolean; mensaje: string; data?: T }; error?: { message: string } };

interface Props<T> {
	/** Botón que abre el diálogo. */
	boton: ReactNode;
	variante?: ComponentProps<typeof Button>["variant"];
	tamano?: ComponentProps<typeof Button>["size"];
	deshabilitado?: boolean;
	titulo: string;
	descripcion: ReactNode;
	/** Campos del formulario; sin ellos es una simple confirmación. */
	children?: ReactNode;
	textoAccion: string;
	destructiva?: boolean;
	/** Llama a la acción; se reinicia el formulario al abrir con `onAbrir`. */
	enviar: () => Promise<Resultado<T>>;
	onAbrir?: () => void;
	exito: string;
	/** Si se da, se llama con la respuesta en vez de recargar la página. */
	despues?: (data: T | undefined) => void;
}

/** Diálogo con un formulario corto que llama a una acción y recarga la página al terminar. */
export default function DialogoAccion<T = unknown>({
	boton,
	variante = "outline",
	tamano = "sm",
	deshabilitado,
	titulo,
	descripcion,
	children,
	textoAccion,
	destructiva,
	enviar,
	onAbrir,
	exito,
	despues,
}: Props<T>) {
	const [abierta, setAbierta] = useState(false);
	const [enviando, setEnviando] = useState(false);

	async function confirmar(e: FormEvent) {
		e.preventDefault();
		setEnviando(true);
		const { data, error } = await enviar();
		if (error || !data || data.error) {
			setEnviando(false);
			toast.error(error?.message ?? data?.mensaje ?? "No se pudo completar la operación.");
			return;
		}
		toast.success(exito);
		if (despues) {
			setEnviando(false);
			setAbierta(false);
			despues(data.data);
			return;
		}
		setTimeout(() => window.location.reload(), 900);
	}

	return (
		<>
			<Button
				variant={variante}
				size={tamano}
				disabled={deshabilitado}
				onClick={() => {
					onAbrir?.();
					setAbierta(true);
				}}
			>
				{boton}
			</Button>
			<AlertDialog
				open={abierta}
				onOpenChange={(open) => {
					if (!open && !enviando) setAbierta(false);
				}}
			>
				<AlertDialogContent>
					<form onSubmit={confirmar} className="flex flex-col gap-4">
						<AlertDialogHeader>
							<AlertDialogTitle>{titulo}</AlertDialogTitle>
							<AlertDialogDescription>{descripcion}</AlertDialogDescription>
						</AlertDialogHeader>
						{children && <div className="flex flex-col gap-3">{children}</div>}
						<AlertDialogFooter>
							<AlertDialogCancel type="button" disabled={enviando}>
								Volver
							</AlertDialogCancel>
							<Button type="submit" variant={destructiva ? "destructive" : "default"} disabled={enviando}>
								{enviando && <IconLoader2 className="animate-spin" />}
								{textoAccion}
							</Button>
						</AlertDialogFooter>
					</form>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}

/** Etiqueta con su campo, para los formularios de los diálogos. */
export function Campo({ etiqueta, nota, children }: { etiqueta: string; nota?: string; children: ReactNode }) {
	return (
		<label className="flex flex-col gap-1 text-sm font-medium">
			{etiqueta}
			{children}
			{nota && <span className="text-xs font-normal text-muted-foreground">{nota}</span>}
		</label>
	);
}

export const claseSelect =
	"h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";
