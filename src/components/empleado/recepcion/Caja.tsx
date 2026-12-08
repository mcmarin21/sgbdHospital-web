import { useMemo, useState } from "react";
import { actions } from "astro:actions";
import { toast } from "sonner";
import {
	IconLoader2,
	IconMinus,
	IconPlus,
	IconSearch,
	IconShoppingCartOff,
	IconTrash,
	IconUserCheck,
} from "@tabler/icons-react";
import { Button, buttonVariants } from "@/components/core/ui/button";
import { Input } from "@/components/core/ui/input";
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
import { pesos, type ProductoCaja, type ServicioCaja, type Tique, type VacunaCaja } from "@/lib/caja";

interface Props {
	servicios: ServicioCaja[];
	productos: ProductoCaja[];
	vacunas: VacunaCaja[];
}

type Catalogo = "servicios" | "productos" | "vacunas";

interface Renglon {
	clave: string;
	claveProducto?: number;
	idServicio?: number;
	nombre: string;
	detalle: string;
	/** Precio que se muestra; en las vacunas incluye la aplicación. */
	precio: number;
	cantidad: number;
	/** Máximo que se puede pedir (existencias o 1 en vacunas y estudios). */
	maximo: number;
	/** Vacunas y estudios piden la CURP de la persona. */
	pideCurp: boolean;
}

const CLIENTE_VACIO = { curp: "", nombre: "", apePat: "", apeMat: "", telefono: "", correo: "" };
type DatosCliente = typeof CLIENTE_VACIO;

const normalizar = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Nueva venta en caja: se arma el carrito con el catálogo, se capturan los datos del cliente y se cobra. */
export default function Caja({ servicios, productos, vacunas }: Props) {
	const [catalogo, setCatalogo] = useState<Catalogo>("servicios");
	const [filtro, setFiltro] = useState("");
	const [carrito, setCarrito] = useState<Renglon[]>([]);
	const [cliente, setCliente] = useState<DatosCliente>(CLIENTE_VACIO);
	const [registrado, setRegistrado] = useState<boolean | null>(null);
	const [buscando, setBuscando] = useState(false);
	const [confirmar, setConfirmar] = useState(false);
	const [cobrando, setCobrando] = useState(false);
	const [tique, setTique] = useState<Tique | null>(null);

	const opciones: Renglon[] = useMemo(() => {
		const lista: Renglon[] =
			catalogo === "servicios"
				? servicios.map((s) => ({
						clave: `s${s.idServicio}`,
						idServicio: s.idServicio,
						nombre: s.nombre,
						detalle: s.tipo,
						precio: s.precio,
						cantidad: 1,
						maximo: s.tipo === "Estudio" ? 1 : 99,
						pideCurp: s.tipo === "Estudio",
					}))
				: catalogo === "productos"
					? productos.map((p) => ({
							clave: `p${p.claveProducto}`,
							claveProducto: p.claveProducto,
							nombre: p.nombre,
							detalle: `${p.tipoProducto} · ${p.existencias} en existencia`,
							precio: p.precio,
							cantidad: 1,
							maximo: p.existencias,
							pideCurp: false,
						}))
					: vacunas.map((v) => ({
							clave: `p${v.claveProducto}`,
							claveProducto: v.claveProducto,
							nombre: v.nombre,
							detalle: `${pesos(v.precio)} + ${pesos(v.costoAplicacion)} de aplicación · ${v.disponibles} dosis`,
							precio: v.costoTotal,
							cantidad: 1,
							maximo: Math.min(1, v.disponibles),
							pideCurp: true,
						}));
		const palabras = normalizar(filtro).split(/\s+/).filter(Boolean);
		return lista.filter((r) => palabras.every((p) => normalizar(`${r.nombre} ${r.detalle}`).includes(p)));
	}, [catalogo, filtro, servicios, productos, vacunas]);

	const total = carrito.reduce((t, r) => t + r.precio * r.cantidad, 0);
	const pideCurp = carrito.some((r) => r.pideCurp);
	const enCarrito = (clave: string) => carrito.find((r) => r.clave === clave);

	function agregar(r: Renglon) {
		const actual = enCarrito(r.clave);
		if (actual) {
			if (actual.cantidad >= r.maximo) {
				toast.info(
					r.pideCurp
						? `Se cobra una sola ${r.idServicio ? "vez el estudio" : "dosis"} por venta.`
						: `Solo hay ${r.maximo} en existencia.`,
				);
				return;
			}
			cambiarCantidad(r.clave, actual.cantidad + 1);
		} else {
			setCarrito((c) => [...c, { ...r, cantidad: 1 }]);
		}
	}

	function cambiarCantidad(clave: string, cantidad: number) {
		setCarrito((c) =>
			c.flatMap((r) =>
				r.clave !== clave ? [r] : cantidad <= 0 ? [] : [{ ...r, cantidad: Math.min(cantidad, r.maximo) }],
			),
		);
	}

	function editar(campo: keyof DatosCliente, valor: string) {
		setCliente((c) => ({ ...c, [campo]: campo === "curp" ? valor.toUpperCase() : valor }));
		if (campo === "curp") setRegistrado(null);
	}

	async function buscarCliente() {
		const curp = cliente.curp.trim();
		if (curp.length !== 18) {
			toast.error("La CURP tiene 18 caracteres.");
			return;
		}
		setBuscando(true);
		const { data, error } = await actions.caja.cliente({ curp });
		setBuscando(false);
		if (error || !data || data.error || !data.data) {
			setRegistrado(null);
			toast.info(data?.mensaje ?? error?.message ?? "No se encontraron datos de esa CURP.");
			return;
		}
		const c = data.data;
		setCliente({
			curp: c.curp,
			nombre: c.nombre ?? "",
			apePat: c.apePat ?? "",
			apeMat: c.apeMat ?? "",
			telefono: c.telefono ?? "",
			correo: c.correo ?? "",
		});
		setRegistrado(c.pacienteRegistrado);
	}

	function revisar() {
		if (pideCurp && cliente.curp.trim().length !== 18) {
			toast.error("Las vacunas y los estudios requieren la CURP de la persona.");
			return;
		}
		setConfirmar(true);
	}

	async function cobrar() {
		setCobrando(true);
		const { data, error } = await actions.caja.cobrar({
			cliente,
			conceptos: carrito.map((r) => ({
				claveProducto: r.claveProducto,
				idServicio: r.idServicio,
				cantidad: r.cantidad,
			})),
		});
		setCobrando(false);
		if (error || !data || data.error || !data.data) {
			toast.error(data?.mensaje ?? error?.message ?? "No se pudo registrar la venta.");
			return;
		}
		setConfirmar(false);
		setTique(data.data);
	}

	return (
		<div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
			{/* Catálogo */}
			<div className="flex min-w-0 flex-col gap-3">
				<div className="flex flex-wrap items-center gap-3">
					<div className="flex gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label="Catálogo">
						{(
							[
								["servicios", "Servicios"],
								["productos", "Productos"],
								["vacunas", "Vacunas"],
							] as const
						).map(([id, texto]) => (
							<button
								key={id}
								type="button"
								role="tab"
								aria-selected={catalogo === id}
								onClick={() => setCatalogo(id)}
								className={
									catalogo === id
										? "rounded-md bg-background px-3 py-1 text-sm font-medium shadow-sm"
										: "rounded-md px-3 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
								}
							>
								{texto}
							</button>
						))}
					</div>
					<div className="relative min-w-48 flex-1">
						<IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							type="search"
							value={filtro}
							onChange={(e) => setFiltro(e.target.value)}
							placeholder="Filtrar"
							aria-label="Filtrar catálogo"
							className="pl-9"
						/>
					</div>
				</div>

				{opciones.length === 0 ? (
					<p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
						{filtro ? "Nada coincide con el filtro." : "No hay nada disponible en este catálogo."}
					</p>
				) : (
					<ul className="max-h-[28rem] divide-y overflow-y-auto rounded-lg border">
						{opciones.map((r) => {
							const agotado = r.maximo <= 0;
							const cantidad = enCarrito(r.clave)?.cantidad;
							return (
								<li key={r.clave} className="flex items-center gap-3 p-3">
									<div className="min-w-0 flex-1">
										<p className="truncate font-medium">{r.nombre}</p>
										<p className="text-xs text-muted-foreground">{agotado ? "Sin existencias" : r.detalle}</p>
									</div>
									<span className="text-sm font-medium tabular-nums">{pesos(r.precio)}</span>
									<Button
										size="sm"
										variant={cantidad ? "secondary" : "outline"}
										disabled={agotado}
										onClick={() => agregar(r)}
										aria-label={`Agregar ${r.nombre}`}
									>
										<IconPlus />
										{cantidad ? cantidad : "Agregar"}
									</Button>
								</li>
							);
						})}
					</ul>
				)}
			</div>

			{/* Carrito y cliente */}
			<div className="flex flex-col gap-4">
				<div className="rounded-lg border">
					<h2 className="border-b px-3 py-2 text-sm font-semibold">Venta</h2>
					{carrito.length === 0 ? (
						<p className="flex flex-col items-center gap-2 p-6 text-center text-sm text-muted-foreground">
							<IconShoppingCartOff className="size-6" />
							Agrega servicios o productos del catálogo.
						</p>
					) : (
						<ul className="divide-y">
							{carrito.map((r) => (
								<li key={r.clave} className="flex items-center gap-2 p-3">
									<div className="min-w-0 flex-1">
										<p className="truncate text-sm font-medium">{r.nombre}</p>
										<p className="text-xs text-muted-foreground tabular-nums">
											{pesos(r.precio)} c/u
										</p>
									</div>
									{r.maximo > 1 ? (
										<div className="flex items-center gap-1">
											<Button
												size="icon-sm"
												variant="ghost"
												onClick={() => cambiarCantidad(r.clave, r.cantidad - 1)}
												aria-label="Uno menos"
											>
												<IconMinus />
											</Button>
											<span className="w-6 text-center text-sm tabular-nums">{r.cantidad}</span>
											<Button
												size="icon-sm"
												variant="ghost"
												onClick={() => cambiarCantidad(r.clave, r.cantidad + 1)}
												disabled={r.cantidad >= r.maximo}
												aria-label="Uno más"
											>
												<IconPlus />
											</Button>
										</div>
									) : (
										<Button
											size="icon-sm"
											variant="ghost"
											onClick={() => cambiarCantidad(r.clave, 0)}
											aria-label={`Quitar ${r.nombre}`}
										>
											<IconTrash />
										</Button>
									)}
									<span className="w-20 text-right text-sm font-medium tabular-nums">
										{pesos(r.precio * r.cantidad)}
									</span>
								</li>
							))}
						</ul>
					)}
					<div className="flex items-center justify-between border-t px-3 py-2">
						<span className="text-sm text-muted-foreground">Total</span>
						<span className="text-lg font-bold tabular-nums">{pesos(total)}</span>
					</div>
				</div>

				<fieldset className="flex flex-col gap-2 rounded-lg border p-3">
					<legend className="px-1 text-sm font-semibold">
						Cliente{" "}
						<span className="font-normal text-muted-foreground">
							{pideCurp ? "· CURP obligatoria para vacunas y estudios" : "· opcional"}
						</span>
					</legend>
					<div className="flex gap-2">
						<Input
							value={cliente.curp}
							onChange={(e) => editar("curp", e.target.value)}
							placeholder="CURP"
							aria-label="CURP"
							maxLength={18}
							className="font-mono uppercase"
							aria-invalid={pideCurp && cliente.curp.length > 0 && cliente.curp.length !== 18}
						/>
						<Button variant="outline" onClick={buscarCliente} disabled={buscando}>
							{buscando ? <IconLoader2 className="animate-spin" /> : <IconSearch />}
							Buscar
						</Button>
					</div>
					{registrado !== null && (
						<p className="flex items-center gap-1.5 text-xs text-muted-foreground">
							<IconUserCheck className="size-3.5" />
							{registrado ? "Paciente registrado: se usan los datos de su registro." : "Datos de su última compra."}
						</p>
					)}
					<div className="grid grid-cols-2 gap-2">
						<Input value={cliente.nombre} onChange={(e) => editar("nombre", e.target.value)} placeholder="Nombre" aria-label="Nombre" maxLength={50} className="col-span-2" />
						<Input value={cliente.apePat} onChange={(e) => editar("apePat", e.target.value)} placeholder="Apellido paterno" aria-label="Apellido paterno" maxLength={50} />
						<Input value={cliente.apeMat} onChange={(e) => editar("apeMat", e.target.value)} placeholder="Apellido materno" aria-label="Apellido materno" maxLength={50} />
						<Input value={cliente.telefono} onChange={(e) => editar("telefono", e.target.value)} placeholder="Teléfono" aria-label="Teléfono" inputMode="tel" maxLength={15} />
						<Input value={cliente.correo} onChange={(e) => editar("correo", e.target.value)} placeholder="Correo" aria-label="Correo" type="email" maxLength={100} />
					</div>
				</fieldset>

				<div className="flex gap-2">
					<Button
						variant="ghost"
						onClick={() => {
							setCarrito([]);
							setCliente(CLIENTE_VACIO);
							setRegistrado(null);
						}}
						disabled={carrito.length === 0 && !Object.values(cliente).some(Boolean)}
					>
						Limpiar
					</Button>
					<Button className="flex-1" size="lg" onClick={revisar} disabled={carrito.length === 0}>
						Cobrar {carrito.length > 0 && pesos(total)}
					</Button>
				</div>
			</div>

			<AlertDialog
				open={confirmar}
				onOpenChange={(open) => {
					if (!open && !cobrando) setConfirmar(false);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>¿Cobrar {pesos(total)}?</AlertDialogTitle>
						<AlertDialogDescription>
							{carrito.length} {carrito.length === 1 ? "concepto" : "conceptos"}
							{cliente.curp ? ` para ${cliente.nombre || cliente.curp}` : ""}. Recibe el pago antes de
							confirmar: la venta no se puede deshacer.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel disabled={cobrando}>Volver</AlertDialogCancel>
						<AlertDialogAction disabled={cobrando} onClick={cobrar}>
							{cobrando && <IconLoader2 className="animate-spin" />}
							Cobrar
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>

			<AlertDialog
				open={tique !== null}
				onOpenChange={(open) => {
					if (!open) window.location.reload();
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Venta registrada · folio {tique?.folio}</AlertDialogTitle>
						<AlertDialogDescription>
							Total cobrado {tique && pesos(tique.total)}.
						</AlertDialogDescription>
					</AlertDialogHeader>
					{tique && (
						<ul className="max-h-60 divide-y overflow-y-auto rounded-lg border text-sm">
							{tique.conceptos.map((c, i) => (
								<li key={i} className="flex items-center gap-3 p-2.5">
									<span className="w-8 text-muted-foreground tabular-nums">{c.cantidad}×</span>
									<span className="min-w-0 flex-1 truncate">{c.concepto}</span>
									<span className="tabular-nums">{pesos(c.importe)}</span>
								</li>
							))}
						</ul>
					)}
					<AlertDialogFooter>
						<a href={`/empleado/recepcion/caja/tiques/${tique?.folio}`} className={buttonVariants({ variant: "outline" })}>
							Ver tique
						</a>
						<AlertDialogAction onClick={() => window.location.reload()}>Nueva venta</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
