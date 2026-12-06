import * as React from "react"
import { Controller, useFormContext } from "react-hook-form"
import { AsYouType } from "libphonenumber-js"
import type { Icon as TablerIcon } from "@tabler/icons-react"

import { cn } from "cn"
import { Input } from "@/components/core/ui/input"
import {
    Field,
    FieldDescription,
    FieldError,
    FieldLabel,
} from "@/components/core/ui/field"

import type { BaseFieldProps } from "@/components/core/forms/FieldProps.ts"

const MAX_E164_DIGITS = 15

const onlyDigits = (value: string) => value.replace(/\D/g, "")

/** Convierte cualquier texto en un valor E.164: "+" seguido de dígitos (el primero de 1 a 9) */
function toE164(digits: string): string {
    const clean = digits.replace(/^0+/, "").slice(0, MAX_E164_DIGITS)
    return clean ? `+${clean}` : ""
}

/** Formatea el valor E.164 para mostrarlo según el código de país detectado */
function formatForDisplay(e164: string): string {
    if (!e164) return ""
    return new AsYouType().input(e164)
}

/** Devuelve la posición del cursor que queda justo después del dígito número N */
function caretAfterDigits(formatted: string, digitCount: number): number {
    if (digitCount <= 0) return formatted.startsWith("+") ? 1 : 0
    let seen = 0
    for (let i = 0; i < formatted.length; i++) {
        if (/\d/.test(formatted[i]) && ++seen === digitCount) return i + 1
    }
    return formatted.length
}

export interface PhoneFieldProps
    extends BaseFieldProps,
        Omit<
            React.ComponentProps<typeof Input>,
            "name" | "className" | "type" | "value" | "onChange" | "defaultValue"
        > {
    icon?: TablerIcon
}

export function PhoneField({
                               name,
                               label,
                               description,
                               className,
                               icon: Icon,
                               placeholder = "+52 55 1234 5678",
                               ...inputProps
                           }: PhoneFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()
    const inputRef = React.useRef<HTMLInputElement | null>(null)
    const pendingCaret = React.useRef<number | null>(null)

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                const e164: string = field.value ?? ""
                const displayValue = formatForDisplay(e164)

                const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                    const input = e.target
                    const raw = input.value
                    const caret = input.selectionStart ?? raw.length

                    let digits = onlyDigits(raw)
                    let digitsBeforeCaret = onlyDigits(raw.slice(0, caret)).length

                    // Si el usuario borró solo un separador (espacio, guion, paréntesis),
                    // se borra también el dígito anterior para que el borrado no se "atasque".
                    const deletedOnlyFormatting =
                        raw.length < displayValue.length &&
                        digits === onlyDigits(displayValue)
                    if (deletedOnlyFormatting && digitsBeforeCaret > 0) {
                        digits =
                            digits.slice(0, digitsBeforeCaret - 1) +
                            digits.slice(digitsBeforeCaret)
                        digitsBeforeCaret -= 1
                    }

                    const next = toE164(digits)
                    const nextDigits = onlyDigits(next)
                    // Ajusta el conteo si se eliminaron ceros iniciales o dígitos de más
                    digitsBeforeCaret = Math.max(
                        0,
                        Math.min(
                            digitsBeforeCaret - (digits.length - digits.replace(/^0+/, "").length),
                            nextDigits.length
                        )
                    )

                    const nextDisplay = formatForDisplay(next)
                    const nextCaret = caretAfterDigits(nextDisplay, digitsBeforeCaret)

                    if (next === e164) {
                        // El valor no cambió (p. ej. se tecleó una letra): se restaura en el momento
                        input.value = nextDisplay
                        input.setSelectionRange(nextCaret, nextCaret)
                        return
                    }

                    pendingCaret.current = nextCaret
                    field.onChange(next)
                }

                return (
                    <Field data-invalid={fieldState.invalid} className={className}>
                        <FieldLabel htmlFor={id}>{label}</FieldLabel>
                        <div className="relative">
                            {Icon && (
                                <Icon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            )}
                            <CaretRestorer
                                inputRef={inputRef}
                                pendingCaret={pendingCaret}
                                value={displayValue}
                            />
                            <Input
                                {...inputProps}
                                id={id}
                                name={field.name}
                                type="tel"
                                inputMode="tel"
                                autoComplete="tel"
                                placeholder={placeholder}
                                disabled={field.disabled ?? inputProps.disabled}
                                ref={(el) => {
                                    inputRef.current = el
                                    field.ref(el)
                                }}
                                value={displayValue}
                                onChange={handleChange}
                                onBlur={field.onBlur}
                                onFocus={(e) => {
                                    // Al enfocar un campo vacío se inserta el "+" para guiar al usuario
                                    if (!e.target.value) {
                                        e.target.value = "+"
                                        e.target.setSelectionRange(1, 1)
                                    }
                                    inputProps.onFocus?.(e)
                                }}
                                aria-invalid={fieldState.invalid}
                                className={cn(Icon && "pl-9")}
                            />
                        </div>
                        {description && <FieldDescription>{description}</FieldDescription>}
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )
            }}
        />
    )
}

/** Recoloca el cursor después de que el texto formateado se vuelve a renderizar */
function CaretRestorer({
                           inputRef,
                           pendingCaret,
                           value,
                       }: {
    inputRef: React.RefObject<HTMLInputElement | null>
    pendingCaret: React.RefObject<number | null>
    value: string
}) {
    React.useLayoutEffect(() => {
        const el = inputRef.current
        const caret = pendingCaret.current
        if (el && caret !== null && document.activeElement === el) {
            el.setSelectionRange(caret, caret)
        }
        pendingCaret.current = null
    }, [value, inputRef, pendingCaret])
    return null
}