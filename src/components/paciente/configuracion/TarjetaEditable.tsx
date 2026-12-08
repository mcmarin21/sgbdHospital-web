import type { ReactNode } from "react";
import { IconAlertCircle, IconLoader2, IconPencil } from "@tabler/icons-react";
import { Button } from "@/components/core/ui/button";
import { Alert, AlertDescription } from "@/components/core/ui/alert";

interface Props {
	titulo: string;
	descripcion?: string;
	editando: boolean;
	onEditar: () => void;
	onCancelar: () => void;
	guardando: boolean;
	error: string | null;
	/** Lo que se ve fuera del modo de edición. */
	vista: ReactNode;
	/** Los campos del formulario; el submit lo maneja quien usa la tarjeta. */
	children: ReactNode;
	onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

/** Sección de la configuración que se ve como ficha y se vuelve formulario al pulsar "Editar". */
export default function TarjetaEditable({
	titulo,
	descripcion,
	editando,
	onEditar,
	onCancelar,
	guardando,
	error,
	vista,
	children,
	onSubmit,
}: Props) {
	return (
		<section className="flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm">
			<header className="flex items-start justify-between gap-4">
				<div>
					<h2 className="text-lg font-semibold">{titulo}</h2>
					{descripcion && (
						<p className="mt-1 text-sm text-muted-foreground">{descripcion}</p>
					)}
				</div>
				{!editando && (
					<Button type="button" variant="outline" onClick={onEditar}>
						<IconPencil />
						Editar
					</Button>
				)}
			</header>

			{editando ? (
				<form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
					<fieldset disabled={guardando} className="flex flex-col gap-4">
						{children}
					</fieldset>
					{error && (
						<Alert variant="destructive">
							<IconAlertCircle />
							<AlertDescription>{error}</AlertDescription>
						</Alert>
					)}
					<div className="flex justify-end gap-2">
						<Button type="button" variant="outline" disabled={guardando} onClick={onCancelar}>
							Cancelar
						</Button>
						<Button type="submit" disabled={guardando}>
							{guardando && <IconLoader2 className="animate-spin" />}
							Guardar
						</Button>
					</div>
				</form>
			) : (
				vista
			)}
		</section>
	);
}

/** Lista de dato y valor para el modo de lectura. */
export function Datos({ filas }: { filas: [string, ReactNode][] }) {
	return (
		<dl className="grid gap-4 text-sm sm:grid-cols-2">
			{filas.map(([etiqueta, valor]) => (
				<div key={etiqueta}>
					<dt className="text-muted-foreground">{etiqueta}</dt>
					<dd className="font-medium break-words">{valor || "—"}</dd>
				</div>
			))}
		</dl>
	);
}
