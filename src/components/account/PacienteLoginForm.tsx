import { useEffect, useRef, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { actions } from "astro:actions";
import { toast } from "sonner";
import { IconAlertCircle, IconLoader2, IconLogin } from "@tabler/icons-react";

import { loginPaciente, type LoginPaciente } from "@/schemas/account/LoginPaciente";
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
import { toSubmitResult, type LoginData } from "@/lib/submit-form";

export default function PacienteLoginForm() {
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const shownRegisteredToast = useRef(false);

    const form = useForm<LoginPaciente>({
        resolver: zodResolver(loginPaciente as never) as unknown as Resolver<LoginPaciente>,
        defaultValues: {
            curp: "",
            contrasena: "",
        },
        mode: "onTouched",
    });

    useEffect(() => {
        if (shownRegisteredToast.current) return;
        const params = new URLSearchParams(window.location.search);
        // Avisos de una sola vez que llegan por la URL: ?registered=1 (registro) o ?baja=1 (baja de cuenta).
        const avisos: Record<string, string> = {
            registered: "Tu cuenta se creó correctamente.",
            baja: "Tu cuenta se dio de baja. Gracias por atenderte con nosotros.",
        };
        const aviso = Object.keys(avisos).find((k) => params.get(k) === "1");
        if (aviso) {
            shownRegisteredToast.current = true;
            toast.success(avisos[aviso]);
            params.delete(aviso);
            const nextSearch = params.toString();
            const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
            window.history.replaceState({}, "", nextUrl);
        }
    }, []);

    async function onSubmit(values: LoginPaciente) {
        setSubmitting(true);
        setErrorMessage(null);

        const result = toSubmitResult<LoginData>(
            await actions.paciente.login(values),
            "CURP o contraseña incorrectos. Inténtalo de nuevo."
        );

        setSubmitting(false);

        if (!result.ok) {
            setErrorMessage(result.message);
            return;
        }

        toast.success(result.mensaje?.trim() || "Sesión iniciada correctamente.");

        window.location.href = "/paciente";
    }

    return (
        <>
            <Toaster position="top-center" richColors />
            <form
                id="paciente-login-form"
                noValidate
                onSubmit={form.handleSubmit(onSubmit)}
                className="bg-card text-card-foreground mx-auto flex w-full max-w-md flex-col gap-6 rounded-xl border p-6 shadow-sm"
            >
                <header className="space-y-1">
                    <h1 className="text-xl font-semibold leading-tight">
                        Iniciar sesión
                    </h1>
                    <p className="text-muted-foreground text-sm">
                        Ingresa tu CURP y contraseña para acceder a tu cuenta.
                    </p>
                </header>

                <fieldset disabled={submitting}>
                    <FieldGroup>
                        <Controller
                            name="curp"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor={field.name}>
                                        CURP
                                    </FieldLabel>
                                    <Input
                                        {...field}
                                        id={field.name}
                                        value={field.value ?? ""}
                                        onChange={(e) =>
                                            field.onChange(
                                                e.target.value.toUpperCase()
                                            )
                                        }
                                        maxLength={18}
                                        autoComplete="username"
                                        placeholder="ABCD123456HDFXYZ01"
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
                                    <FieldLabel htmlFor={field.name}>
                                        Contraseña
                                    </FieldLabel>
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
                        ¿No tienes cuenta?{" "}
                        <a
                            href="/account/signup"
                            className={buttonVariants({
                                variant: "link",
                                size: "sm",
                                className: "h-auto p-0",
                            })}
                        >
                            Regístrate
                        </a>
                    </p>
                    <p className="text-muted-foreground text-center text-sm">
                        ¿Eres personal del hospital?{" "}
                        <a
                            href="/account/empleado/login"
                            className={buttonVariants({
                                variant: "link",
                                size: "sm",
                                className: "h-auto p-0",
                            })}
                        >
                            Entra aquí
                        </a>
                    </p>
                </footer>
            </form>
        </>
    );
}
