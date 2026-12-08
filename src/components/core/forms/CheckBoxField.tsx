import {Controller, useFormContext} from "react-hook-form";
import {Field, FieldContent, FieldDescription, FieldError, FieldLabel} from "@/components/core/ui/field.tsx";
import {Checkbox} from "@/components/core/ui/checkbox.tsx";
import type {BaseFieldProps} from "@/components/core/forms/FieldProps";
import React from "react";

export function CheckboxField({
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
                    className={className}
                >
                    <Checkbox
                        id={id}
                        name={field.name}
                        ref={field.ref}
                        checked={!!field.value}
                        onCheckedChange={(v) => field.onChange(v)}
                        onBlur={field.onBlur}
                        disabled={disabled}
                        aria-invalid={fieldState.invalid}
                    />
                    <FieldContent>
                        <FieldLabel htmlFor={id} className="font-normal">
                            {label}
                        </FieldLabel>
                        {description && <FieldDescription>{description}</FieldDescription>}
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </FieldContent>
                </Field>
            )}
        />
    )
}