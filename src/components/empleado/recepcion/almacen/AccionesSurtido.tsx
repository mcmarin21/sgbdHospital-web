import { useState } from "react";
import { actions } from "astro:actions";
import { format } from "date-fns";
import { IconPackageImport, IconX } from "@tabler/icons-react";
import { Input } from "@/components/core/ui/input";
import DialogoAccion, { Campo } from "@/components/empleado/DialogoAccion";

interface Props {
	idSolicitud: number;
	producto: string;
	cantidad: number;
	/** Medicamentos y vacunas siempre traen caducidad. */
	pideCaducidad: boolean;
}

/** Recibir (ya verificado) o cancelar una solicitud de surtido pendiente. */
export default function AccionesSurtido({ idSolicitud, producto, cantidad, pideCaducidad }: Props) {
	const [lote, setLote] = useState("");
	const [caducidad, setCaducidad] = useState("");
	const manana = format(new Date(Date.now() + 86_400_000), "yyyy-MM-dd");

	return (
		<div className="flex gap-2">
			<DialogoAccion
				boton={<><IconPackageImport />Recibir</>}
				variante="default"
				titulo="Recibir surtido"
				descripcion={`${cantidad} ${cantidad === 1 ? "pieza" : "piezas"} de ${producto}. Registra solo lo verificado: el producto y la cantidad pedidos, sin caducar.`}
				textoAccion="Registrar"
				exito="Surtido recibido"
				onAbrir={() => {
					setLote("");
					setCaducidad("");
				}}
				enviar={() =>
					actions.almacen.recibirSurtido({ idSolicitud, lote, fCaducidad: caducidad || null, cantidad })
				}
			>
				<div className="grid grid-cols-2 gap-3">
					<Campo etiqueta="Lote">
						<Input
							value={lote}
							onChange={(e) => setLote(e.target.value.toUpperCase())}
							maxLength={30}
							required
							autoFocus
							className="font-mono uppercase"
						/>
					</Campo>
					<Campo etiqueta="Caducidad" nota={pideCaducidad ? undefined : "Opcional en insumos"}>
						<Input
							type="date"
							min={manana}
							value={caducidad}
							onChange={(e) => setCaducidad(e.target.value)}
							required={pideCaducidad}
						/>
					</Campo>
				</div>
			</DialogoAccion>
			<DialogoAccion
				boton={<><IconX />Cancelar</>}
				variante="ghost"
				titulo="¿Cancelar la solicitud de surtido?"
				descripcion={`${cantidad} ${cantidad === 1 ? "pieza" : "piezas"} de ${producto}. Después se podrá pedir de nuevo.`}
				textoAccion="Cancelar solicitud"
				destructiva
				exito="Solicitud de surtido cancelada"
				enviar={() => actions.almacen.cancelarSurtido({ idSolicitud })}
			/>
		</div>
	);
}
