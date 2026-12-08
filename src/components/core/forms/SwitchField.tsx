import type {BaseFieldProps} from "@/components/core/forms/FieldProps";
import {Controller, useFormContext} from "react-hook-form";
import React from "react";
import {Field, FieldContent, FieldDescription, FieldError, FieldLabel} from "@/components/core/ui/field.tsx";
import {cn} from "cn";
import {Switch} from "@/components/core/ui/switch.tsx";

export function SwitchField({
                                name,
                                label,
                                description,
                                className,
                                disabled,
                            }: BaseFieldProps) {
    const { control } = useFormContext()
    const id = React.useId()

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field
                    orientation="horizontal"
                    data-invalid={fieldState.invalid}
                    className={cn("rounded-lg border p-4", className)}
                >
                    <FieldContent>
                        <FieldLabel htmlFor={id}>{label}</FieldLabel>
                        {description && <FieldDescription>{description}</FieldDescription>}
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                    <Switch
                        id={id}
                        name={field.name}
                        ref={field.ref}
                        checked={!!field.value}
                        onCheckedChange={field.onChange}
                        onBlur={field.onBlur}
                        disabled={disabled}
                        aria-invalid={fieldState.invalid}
                    />
                </Field>
            )}
        />
    )
}