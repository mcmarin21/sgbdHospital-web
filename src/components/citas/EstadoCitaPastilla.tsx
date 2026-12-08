import { colorEstado } from "@/lib/citas";

/** Versión React de EstadoCitaBadge.astro, para las islas. */
export function EstadoCitaPastilla({ estado }: { estado: string }) {
	return (
		<span
			className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${colorEstado(estado)}`}
		>
			{estado}
		</span>
	);
}
