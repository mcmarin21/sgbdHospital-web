import React from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { IconFilter, IconSearch, IconX } from "@tabler/icons-react";
import { cn } from "cn";
import { DatePickerField } from "@/components/core/forms/DatePickerField";
import { SelectField } from "@/components/core/forms/SelectField";
import { TextField } from "@/components/core/forms/TextField";
import { CheckboxField } from "@/components/core/forms/CheckBoxField";
import type { Option } from "@/components/core/forms/FieldProps";
import { aFecha, aIso } from "@/components/core/forms/fechas";
import { Button, buttonVariants } from "@/components/core/ui/button";

/*
 * Formulario de filtros por query string (GET) armado con los campos de core/forms.
 * Se usa como isla desde las páginas .astro: recibe los valores ya leídos y validados por la
 * página y, al enviar, navega a la misma ruta con los filtros como parámetros. Los campos vacíos
 * no se mandan, así que la página sigue aplicando sus valores por defecto.
 */

const ICONOS = { buscar: IconSearch, filtro: IconFilter, quitar: IconX } as const;
type Icono = keyof typeof ICONOS;

// Valor interno del select para "sin filtro" (el Select no maneja bien el valor vacío).
const SIN_FILTRO = "__todos__";

interface CampoBase {
	name: string;
	label: string;
	/** Oculta la etiqueta (queda para lectores de pantalla). */
	ocultarEtiqueta?: boolean;
	className?: string;
}

export type CampoFiltro =
	| (CampoBase & {
			tipo: "fecha";
			/** yyyy-MM-dd o "". */
			valor: string;
			placeholder?: string;
			/** Límites fijos (yyyy-MM-dd). */
			min?: string;
			max?: string;
			/** Nombre de otro campo fecha que funciona como límite inferior / superior. */
			despuesDe?: string;
			antesDe?: string;
	  })
	| (CampoBase & {
			tipo: "select";
			valor: string;
			opciones: Option[];
			/** Si se da, agrega una opción sin filtro con este texto. */
			todos?: string;
	  })
	| (CampoBase & {
			tipo: "texto";
			valor: string;
			placeholder?: string;
			maxLength?: number;
			numero?: boolean;
			min?: number;
			icono?: Icono;
			/** Para claves como la CURP: monoespaciada y en mayúsculas. */
			clave?: boolean;
			autoFocus?: boolean;
	  })
	| (CampoBase & { tipo: "check"; valor: boolean });

interface Enlace {
	texto: string;
	href: string;
	icono?: Icono;
}

export interface FormularioFiltrosProps {
	campos: CampoFiltro[];
	/** Parámetros que se conservan tal cual (p. ej. la pestaña activa). */
	ocultos?: Record<string, string>;
	/** Texto del botón; sin botón si autoEnviar. */
	boton?: string;
	botonIcono?: Icono;
	botonVariante?: "default" | "outline";
	/** Envía en cuanto cambia un campo (para filtros de un solo campo). */
	autoEnviar?: boolean;
	enlaces?: Enlace[];
	/** Ruta destino; por defecto la actual. */
	accion?: string;
	/** Ancla que se agrega al navegar (sin #). */
	ancla?: string;
	className?: string;
	role?: string;
}

function valorInicial(c: CampoFiltro) {
	switch (c.tipo) {
		case "fecha":
			return aFecha(c.valor);
		case "select":
			return c.valor || (c.todos ? SIN_FILTRO : "");
		case "check":
			return c.valor;
		default:
			return c.valor;
	}
}

function aParametro(c: CampoFiltro, v: unknown): string {
	if (v === undefined || v === null) return "";
	switch (c.tipo) {
		case "fecha":
			return v instanceof Date ? aIso(v) : "";
		case "select":
			return v === SIN_FILTRO ? "" : String(v);
		case "check":
			return v ? "1" : "";
		default: {
			const s = String(v).trim();
			return c.clave ? s.toUpperCase() : s;
		}
	}
}

export default function FormularioFiltros({
	campos,
	ocultos,
	boton = "Consultar",
	botonIcono,
	botonVariante = "default",
	autoEnviar = false,
	enlaces,
	accion,
	ancla,
	className,
	role,
}: FormularioFiltrosProps) {
	const form = useForm<Record<string, unknown>>({
		defaultValues: Object.fromEntries(campos.map((c) => [c.name, valorInicial(c)])),
	});
	const valores = useWatch({ control: form.control }) as Record<string, unknown>;

	const enviar = (datos: Record<string, unknown>) => {
		const query = new URLSearchParams(ocultos);
		for (const c of campos) {
			const v = aParametro(c, datos[c.name]);
			if (v) query.set(c.name, v);
		}
		const qs = query.toString();
		const ruta = accion ?? window.location.pathname;
		window.location.href = `${ruta}${qs ? `?${qs}` : ""}${ancla ? `#${ancla}` : ""}`;
	};

	// Con autoEnviar, cualquier cambio del usuario dispara la navegación.
	React.useEffect(() => {
		if (!autoEnviar) return;
		const sub = form.watch((datos, { type }) => {
			if (type === "change") enviar(datos);
		});
		return () => sub.unsubscribe();
	});

	const BotonIcono = botonIcono ? ICONOS[botonIcono] : null;

	return (
		<FormProvider {...form}>
			<form
				noValidate
				role={role}
				onSubmit={form.handleSubmit(enviar)}
				className={cn("flex flex-wrap items-end gap-3", className)}
			>
				{campos.map((c) => {
					const comun = { name: c.name, label: c.label, hideLabel: c.ocultarEtiqueta };
					switch (c.tipo) {
						case "fecha": {
							const limiteInf = c.despuesDe ? (valores[c.despuesDe] as Date | undefined) : aFecha(c.min ?? "");
							const limiteSup = c.antesDe ? (valores[c.antesDe] as Date | undefined) : aFecha(c.max ?? "");
							const deshabilitadas = [
								...(limiteInf ? [{ before: limiteInf }] : []),
								...(limiteSup ? [{ after: limiteSup }] : []),
							];
							const anio = new Date().getFullYear();
							return (
								<DatePickerField
									key={c.name}
									{...comun}
									className={cn("w-auto", c.className)}
									placeholder={c.placeholder ?? "Cualquier fecha"}
									startMonth={new Date(anio - 10, 0)}
									endMonth={new Date(anio + 1, 11)}
									disabledDates={deshabilitadas.length ? deshabilitadas : undefined}
								/>
							);
						}
						case "select":
							return (
								<SelectField
									key={c.name}
									{...comun}
									className={cn("w-48", c.className)}
									options={c.todos ? [{ label: c.todos, value: SIN_FILTRO }, ...c.opciones] : c.opciones}
								/>
							);
						case "texto":
							return (
								<TextField
									key={c.name}
									{...comun}
									className={cn("w-56", c.className)}
									type={c.numero ? "number" : "search"}
									placeholder={c.placeholder}
									maxLength={c.maxLength}
									min={c.min}
									autoFocus={c.autoFocus}
									icon={c.icono ? ICONOS[c.icono] : undefined}
									inputClassName={
										c.clave ? "font-mono uppercase placeholder:font-sans placeholder:normal-case" : undefined
									}
								/>
							);
						case "check":
							return (
								<CheckboxField
									key={c.name}
									{...comun}
									className={cn("h-8 w-auto items-center", c.className)}
								/>
							);
					}
				})}
				{!autoEnviar && (
					<Button type="submit" variant={botonVariante}>
						{BotonIcono && <BotonIcono />}
						{boton}
					</Button>
				)}
				{enlaces?.map((e) => {
					const EnlaceIcono = e.icono ? ICONOS[e.icono] : null;
					return (
						<a key={e.href} href={e.href} className={buttonVariants({ variant: "ghost" })}>
							{EnlaceIcono && <EnlaceIcono />}
							{e.texto}
						</a>
					);
				})}
			</form>
		</FormProvider>
	);
}
