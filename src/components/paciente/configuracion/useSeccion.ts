import { useState } from "react";
import { toast } from "sonner";

/** Respuesta de una acción `perfil.*` tal como llega al cliente. */
type ResultadoAccion<T> = {
	data?: { error: boolean; mensaje: string; data?: T };
	error?: { message: string };
};

/**
 * Estado común de una sección editable: abierta o no, guardando y el último error.
 * `guardar` corre la acción; si sale bien, avisa con un toast y cierra la edición.
 */
export function useSeccion() {
	const [editando, setEditando] = useState(false);
	const [guardando, setGuardando] = useState(false);
	const [error, setError] = useState<string | null>(null);

	async function guardar<T>(
		accion: () => Promise<ResultadoAccion<T>>,
		exito: string,
	): Promise<{ ok: true; data?: T } | { ok: false }> {
		setGuardando(true);
		setError(null);
		const { data, error: errorAccion } = await accion();
		setGuardando(false);

		if (errorAccion || !data || data.error) {
			setError(errorAccion?.message ?? data?.mensaje ?? "No se pudieron guardar los cambios.");
			return { ok: false };
		}
		toast.success(data.mensaje || exito);
		setEditando(false);
		return { ok: true, data: data.data };
	}

	return {
		editando,
		guardando,
		error,
		guardar,
		abrir: () => {
			setError(null);
			setEditando(true);
		},
		cerrar: () => {
			setError(null);
			setEditando(false);
		},
	};
}
