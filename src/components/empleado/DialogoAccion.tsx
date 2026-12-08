import { useState, type ComponentProps, type ReactNode } from "react";
import { FormProvider, type FieldValues, type UseFormReturn } from "react-hook-form";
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
	/**
	 * Formulario (react-hook-form) con los campos de core/forms; si se da, se valida antes de `enviar`.
	 * Al abrir el diálogo se reinicia a sus valores por defecto.
	 */
	form?: UseFormReturn<any>;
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
	form,
	enviar,
	onAbrir,
	exito,
	despues,
}: Props<T>) {
	const [abierta, setAbierta] = useState(false);
	const [enviando, setEnviando] = useState(false);

	async function confirmar() {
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
					form?.reset();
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
					<Formulario form={form} alEnviar={confirmar}>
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
					</Formulario>
				</AlertDialogContent>
			</AlertDialog>
		</>
	);
}

/** El <form> del diálogo: con react-hook-form valida primero; sin él, envía directo. */
function Formulario({
	form,
	alEnviar,
	children,
}: {
	form?: UseFormReturn<FieldValues>;
	alEnviar: () => void;
	children: ReactNode;
}) {
	if (!form) {
		return (
			<form
				onSubmit={(e) => {
					e.preventDefault();
					alEnviar();
				}}
				className="flex flex-col gap-4"
			>
				{children}
			</form>
		);
	}
	return (
		<FormProvider {...form}>
			<form onSubmit={form.handleSubmit(alEnviar)} className="flex flex-col gap-4">
				{children}
			</form>
		</FormProvider>
	);
}
