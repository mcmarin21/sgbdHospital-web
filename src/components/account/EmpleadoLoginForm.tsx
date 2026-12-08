import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { actions } from "astro:actions";
import { toast } from "sonner";
import type { z } from "astro/zod";
import { IconAlertCircle, IconLoader2, IconLogin } from "@tabler/icons-react";

import {
	loginEmpleado,
	type LoginEmpleado,
} from "@/schemas/account/LoginEmpleado";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/core/ui/field";
import { Input } from "@/components/core/ui/input";
import { Button, buttonVariants } from "@/components/core/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/core/ui/alert";
import { Toaster } from "@/components/core/ui/sonner";
import { toSubmitResult } from "@/lib/submit-form";

/** Lo que guarda el formulario: el número llega como texto y zod lo convierte. */
type LoginEmpleadoForm = z.input<typeof loginEmpleado>;

export default function EmpleadoLoginForm() {
	const [submitting, setSubmitting] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const form = useForm<LoginEmpleadoForm, unknown, LoginEmpleado>({
		resolver: zodResolver(loginEmpleado),
		defaultValues: { numeroEmpleado: "", contrasena: "" },
		mode: "onTouched",
	});

	async function onSubmit(values: LoginEmpleado) {
		setSubmitting(true);
		setErrorMessage(null);

		const result = toSubmitResult<{ redirect: string }>(
			await actions.empleado.login(values),
			"Número de empleado o contraseña incorrectos.",
		);

		if (!result.ok) {
			setSubmitting(false);
			setErrorMessage(result.message);
			return;
		}

		toast.success(result.mensaje?.trim() || "Sesión iniciada correctamente.");
		window.location.href = result.data?.redirect ?? "/";
	}

	return (
		<>
			<Toaster position="top-center" richColors />
			<form
				id="empleado-login-form"
				noValidate
				onSubmit={form.handleSubmit(onSubmit)}
				className="bg-card text-card-foreground mx-auto flex w-full max-w-md flex-col gap-6 rounded-xl border p-6 shadow-sm"
			>
				<header className="space-y-1">
					<p className="text-sm font-medium text-primary">
						Personal del hospital
					</p>
					<h1 className="text-xl font-semibold leading-tight">
						Iniciar sesión
					</h1>
					<p className="text-muted-foreground text-sm">
						Ingresa tu número de empleado y contraseña.
					</p>
				</header>

				<fieldset disabled={submitting}>
					<FieldGroup>
						<Controller
							name="numeroEmpleado"
							control={form.control}
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel htmlFor={field.name}>
										Número de empleado
									</FieldLabel>
									<Input
										{...field}
										id={field.name}
										value={String(field.value ?? "")}
										onChange={(e) =>
											field.onChange(e.target.value.replace(/\D/g, ""))
										}
										inputMode="numeric"
										maxLength={9}
										autoComplete="username"
										placeholder="12"
										aria-invalid={fieldState.invalid}
										required
									/>
									{fieldState.invalid && (
										<FieldError errors={[fieldState.error]} />
									)}
								</Field>
							)}
						/>
						<Controller
							name="contrasena"
							control={form.control}
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid}>
									<FieldLabel htmlFor={field.name}>Contraseña</FieldLabel>
									<Input
										{...field}
										id={field.name}
										type="password"
										value={field.value ?? ""}
										autoComplete="current-password"
										aria-invalid={fieldState.invalid}
										required
									/>
									{fieldState.invalid && (
										<FieldError errors={[fieldState.error]} />
									)}
								</Field>
							)}
						/>
					</FieldGroup>
				</fieldset>

				{errorMessage && (
					<Alert variant="destructive">
						<IconAlertCircle />
						<AlertTitle>No se pudo iniciar sesión</AlertTitle>
						<AlertDescription>{errorMessage}</AlertDescription>
					</Alert>
				)}

				<footer className="flex flex-col gap-3">
					<Button type="submit" disabled={submitting} className="w-full">
						{submitting ? (
							<>
								<IconLoader2 className="animate-spin" />
								Iniciando sesión…
							</>
						) : (
							<>
								Iniciar sesión
								<IconLogin />
							</>
						)}
					</Button>
					<p className="text-muted-foreground text-center text-sm">
						¿Eres paciente?{" "}
						<a
							href="/account/login"
							className={buttonVariants({
								variant: "link",
								size: "sm",
								className: "h-auto p-0",
							})}
						>
							Inicia sesión aquí
						</a>
					</p>
				</footer>
			</form>
		</>
	);
}
