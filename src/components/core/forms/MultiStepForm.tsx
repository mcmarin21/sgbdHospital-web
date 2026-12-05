import * as React from "react"
import {
    FormProvider,
    useForm,
    type DefaultValues,
    type FieldValues,
    type Path,
    type Resolver,
} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import type {z} from "astro/zod"
import {
    IconAlertCircle,
    IconChevronLeft,
    IconChevronRight,
    IconLoader2,
    IconSend,
} from "@tabler/icons-react"

import {FieldGroup} from "@/components/core/ui/field"
import {Button} from "@/components/core/ui/button"
import {Progress} from "@/components/core/ui/progress"
import {Alert, AlertDescription, AlertTitle} from "@/components/core/ui/alert"
import {cn} from "cn"
import {type SubmitResult} from "@/lib/submit-form"

export interface FormStepProps {
    title: string
    description?: string
    schema: z.ZodType
    children: React.ReactNode
}

export function FormStep({children}: FormStepProps) {
    return <>{children}</>
}

type Status = "idle" | "submitting" | "success" | "error"

export interface MultiStepFormProps<T extends FieldValues> {
    children: React.ReactNode
    defaultValues?: DefaultValues<T>
    onSubmit: (values: T) => Promise<SubmitResult>
    onSuccess: (response: unknown, values: T) => void
    submitLabel?: string
    className?: string
}

export function MultiStepForm<T extends FieldValues>({
                                                         children,
                                                         defaultValues,
                                                         onSubmit,
                                                         onSuccess,
                                                         submitLabel = "Enviar",
                                                         className,
                                                     }: MultiStepFormProps<T>) {
    const steps = React.Children.toArray(children).filter(
        (child): child is React.ReactElement<FormStepProps> =>
            React.isValidElement(child) && child.type === FormStep
    )

    if (steps.length === 0) {
        throw new Error("MultiStepForm necesita al menos un <FormStep> como hijo.")
    }

    const [current, setCurrent] = React.useState(0)
    const [status, setStatus] = React.useState<Status>("idle")
    const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

    // Refs para que el resolver siempre use el esquema del paso activo
    const stepRef = React.useRef(0)
    const schemasRef = React.useRef(steps.map((s) => s.props.schema))
    schemasRef.current = steps.map((s) => s.props.schema)

    const resolver = React.useCallback<Resolver<T>>((values, context, options) => {
        const schema = schemasRef.current[stepRef.current]
        const stepResolver = zodResolver(schema as never) as unknown as Resolver<T>
        return stepResolver(values, context, options)
    }, [])

    const form = useForm<T>({
        resolver,
        defaultValues,
        mode: "onTouched",
        shouldUnregister: false,
    })

    const goTo = (index: number) => {
        stepRef.current = index
        setCurrent(index)
        form.clearErrors()
    }

    const total = steps.length
    const isFirst = current === 0
    const isLast = current === total - 1
    const step = steps[current].props
    const progress = status === "success" ? 100 : Math.round(((current + 1) / total) * 100)

    // 2. Avanzar validando solo el paso actual
    const goNext = async () => {
        const valid = await form.trigger(undefined, {shouldFocus: true})
        if (valid) goTo(current + 1)
    }

    const goPrev = () => {
        if (!isFirst) goTo(current - 1)
    }

    // 3. Envío final: valida todos los pasos y llama a la Astro Action
    const finish = async () => {
        // getValues() y no el argumento de handleSubmit: el resolver solo devuelve
        // los campos del paso actual, y aquí necesitamos los de todos los pasos.
        const values = form.getValues()
        let payload = {} as T

        for (let i = 0; i < schemasRef.current.length; i++) {
            const result = schemasRef.current[i].safeParse(values)
            if (!result.success) {
                // Lleva al usuario al primer paso con errores y los muestra
                stepRef.current = i
                setCurrent(i)
                await form.trigger(undefined, {shouldFocus: true})
                return
            }
            payload = {...payload, ...(result.data as T)}
        }

        setStatus("submitting")
        setErrorMessage(null)

        const result = await onSubmit(payload)

        if (result.ok) {
            setStatus("success")
            onSuccess(result.data, payload)
        } else {
            setStatus("error")
            setErrorMessage(result.message)
            result.fieldErrors &&
            Object.entries(result.fieldErrors).forEach(([name, messages]) => {
                if (messages?.length) {
                    form.setError(name as Path<T>, {type: "server", message: messages[0]})
                }
            })
        }
    }

    const handleSubmit: React.ComponentProps<"form">["onSubmit"] = (event) => {
        event.preventDefault()
        if (isLast) void form.handleSubmit(finish)(event)
        else void goNext()
    }

    const restart = () => {
        form.reset(defaultValues)
        setStatus("idle")
        setErrorMessage(null)
        goTo(0)
    }

    const submitting = status === "submitting"

    return (
        <FormProvider {...form}>
            <form
                noValidate
                onSubmit={handleSubmit}
                className={cn(
                    "bg-card text-card-foreground mx-auto flex w-full max-w-2xl flex-col gap-2 rounded-xl border shadow-sm overflow-clip",
                    className
                )}
            >
                <section aria-label="Progreso">
                    <Progress value={progress} aria-label={`Progreso ${progress}%`}/>

                </section>
                <section className={"py-4 px-6 flex flex-col gap-6"}>
                    <header className="flex items-start gap-4 rounded-lg">
                        <div className="space-y-1">
                            <h2 className="text-xl font-semibold leading-tight">{step.title}</h2>
                            {step.description && (
                                <p className="text-muted-foreground text-sm">{step.description}</p>
                            )}
                        </div>
                    </header>
                    <fieldset
                        key={current}
                        disabled={submitting}
                        className="min-h-64 rounded-lg"
                    >
                        <FieldGroup>{step.children}</FieldGroup>
                    </fieldset>
                    {status === "error" && errorMessage && (
                        <Alert variant="destructive">
                            <IconAlertCircle/>
                            <AlertTitle>No se pudo enviar el formulario</AlertTitle>
                            <AlertDescription>{errorMessage}</AlertDescription>
                        </Alert>
                    )}
                    <footer className="flex items-center justify-between gap-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={goPrev}
                            disabled={isFirst || submitting}
                        >
                            <IconChevronLeft/> Anterior
                        </Button>
                        {isLast ? (
                            <Button type="submit" disabled={submitting}>
                                {submitting ? (
                                    <>
                                        <IconLoader2 className="animate-spin"/> Enviando…
                                    </>
                                ) : (
                                    <>
                                        {submitLabel} <IconSend/>
                                    </>
                                )}
                            </Button>
                        ) : (
                            <Button type="submit">
                                Siguiente <IconChevronRight/>
                            </Button>
                        )}
                    </footer>
                </section>
            </form>
        </FormProvider>
    )
}
