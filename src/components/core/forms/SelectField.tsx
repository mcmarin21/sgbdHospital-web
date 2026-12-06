import {Controller, useFormContext} from "react-hook-form";
import React from "react";
import {Field, FieldDescription, FieldError, FieldLabel} from "@/components/core/ui/field.tsx";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/core/ui/select.tsx";
import type {BaseFieldProps, Option} from "@/components/core/forms/Fields.tsx";

export interface SelectFieldProps extends BaseFieldProps {
    options: Option[]
    placeholder?: string
}

export function SelectField({
                                name,
                                label,
                                description,
                                className,
                                options,
                                placeholder = "Selecciona una opción",
                                disabled,
                            }: SelectFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className={className}>
                    <FieldLabel htmlFor={id}>{label}</FieldLabel>
                    <Select
                        name={field.name}
                        value={field.value ?? ""}
                        onValueChange={field.onChange}
                        disabled={disabled}
                    >
                        <SelectTrigger
                            id={id}
                            ref={field.ref}
                            onBlur={field.onBlur}
                            aria-invalid={fieldState.invalid}
                            className="w-full"
                        >
                            <SelectValue placeholder={placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            {options.map((o) => (
                                <SelectItem key={o.value} value={o.value}>
                                    {o.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {description && <FieldDescription>{description}</FieldDescription>}
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    )

}